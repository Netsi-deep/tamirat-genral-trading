import os
import re
import shutil
import json
import sqlite3
import hashlib
import secrets
import ssl
import urllib.request
import urllib.parse
import uuid
from pathlib import Path
from datetime import datetime
from typing import Optional
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, Form, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import func, text
import cloudinary
import cloudinary.uploader

import models
from database import engine, get_db


def _load_local_env():
    """በ backend/.env ውስጥ ያሉትን environment variables (shell ላይ ቀድሞ ከሌሉ) ይጭናል።"""
    env_path = Path(__file__).resolve().parent / ".env"
    if not env_path.exists():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except Exception as exc:
        print(f"Failed to load .env: {exc}")


_load_local_env()

CLOUDINARY_URL = os.getenv("CLOUDINARY_URL", "").strip()
if CLOUDINARY_URL:
    cloudinary.config(cloudinary_url=CLOUDINARY_URL, secure=True)

# ⭐️ 1. በመጀመሪያ app (FastAPI instance) መፈጠር አለበት!
app = FastAPI(title="Tamirat General Trading Admin API")

# ዳታቤዝ ሠንጠረዦችን አውቶማቲክ መፍጠር
models.Base.metadata.create_all(bind=engine)

DEDUCT_STATUSES = {"paid", "delivered", "credit"}
RESTORE_STATUSES = {"cancelled", "returned"}

TELEGRAM_BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
TELEGRAM_ADMIN_CHAT_ID = os.getenv("TELEGRAM_ADMIN_CHAT_ID", "").strip()

PAYMENT_UPLOAD_DIR = Path("uploads/payments")
PAYMENT_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def _now_iso() -> str:
    return datetime.utcnow().isoformat()


def _is_postgres() -> bool:
    return engine.dialect.name == "postgresql"


def _get_sqlite_db_path() -> str:
    url = str(engine.url)
    if url.startswith("sqlite:///"):
        return url.replace("sqlite:///", "", 1)
    return "stationery_shop.db"


def _hash_password(password: str, salt: Optional[str] = None) -> str:
    if not salt:
        salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return f"{salt}${digest}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt, expected_digest = stored_hash.split("$", 1)
    except ValueError:
        return False
    actual_digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000).hex()
    return secrets.compare_digest(actual_digest, expected_digest)


def _normalize_name(name: Optional[str]) -> str:
    return re.sub(r"\s+", " ", (name or "").strip()).lower()


def _find_product_by_name(
    db: Session,
    item_name: Optional[str],
    product_type: Optional[str] = None,
    product_id: Optional[int] = None,
) -> Optional[models.Product]:
    if product_id:
        p = db.query(models.Product).filter(models.Product.id == int(product_id)).first()
        if p:
            return p

    cleaned = re.sub(r"\s+", " ", (item_name or "").strip())
    if not cleaned:
        return None
    norm = cleaned.lower()
    norm_type = (product_type or "").strip().lower() or None

    query = db.query(models.Product).filter(func.lower(func.trim(models.Product.name)) == norm)
    if norm_type:
        typed_match = query.filter(func.lower(func.trim(models.Product.product_type)) == norm_type).first()
        if typed_match:
            return typed_match

    product = query.first()
    if product:
        return product

    candidates = db.query(models.Product).all()
    if norm_type:
        for candidate in candidates:
            if (
                _normalize_name(candidate.name) == norm
                and (candidate.product_type or "").strip().lower() == norm_type
            ):
                return candidate
    for candidate in candidates:
        if _normalize_name(candidate.name) == norm:
            return candidate
    return None


def init_admin_auth_table():
    if _is_postgres():
        with engine.begin() as conn:
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS admin_auth (
                    username TEXT PRIMARY KEY,
                    password_hash TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                )
            """))
            existing = conn.execute(
                text("SELECT username FROM admin_auth WHERE username = :username"),
                {"username": "admin"}
            ).fetchone()
            if not existing:
                conn.execute(
                    text("""
                        INSERT INTO admin_auth (username, password_hash, updated_at)
                        VALUES (:username, :password_hash, :updated_at)
                    """),
                    {
                        "username": "admin",
                        "password_hash": _hash_password("1234"),
                        "updated_at": _now_iso(),
                    }
                )
        return

    db_path = _get_sqlite_db_path()
    conn = sqlite3.connect(db_path)
    try:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS admin_auth (
                username TEXT PRIMARY KEY,
                password_hash TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)
        existing = conn.execute("SELECT username FROM admin_auth WHERE username = ?", ("admin",)).fetchone()
        if not existing:
            conn.execute(
                "INSERT INTO admin_auth (username, password_hash, updated_at) VALUES (?, ?, ?)",
                ("admin", _hash_password("1234"), _now_iso())
            )
        conn.commit()
    finally:
        conn.close()


def ensure_timestamp_columns():
    """ቀድሞ ያለ DB ላይ አዲሶቹን የቀንና ሰዓት ኮለምኖች እና credit_records ሠንጠረዥ ዳታ ሳያጠፋ ይጨምራል።"""
    if _is_postgres():
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS created_at TIMESTAMP"))
            conn.execute(text("ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP"))
            conn.execute(text("""
                CREATE TABLE IF NOT EXISTS credit_records (
                    id SERIAL PRIMARY KEY,
                    customer_name TEXT NOT NULL,
                    phone TEXT NOT NULL,
                    items_note TEXT NOT NULL,
                    total_amount DOUBLE PRECISION NOT NULL,
                    paid_amount DOUBLE PRECISION NOT NULL DEFAULT 0.0,
                    payment_history TEXT NOT NULL DEFAULT '[]',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    last_payment_at TEXT,
                    settled_at TEXT
                )
            """))
            conn.execute(text("ALTER TABLE credit_records ADD COLUMN IF NOT EXISTS last_payment_at TEXT"))
            conn.execute(text("ALTER TABLE credit_records ADD COLUMN IF NOT EXISTS settled_at TEXT"))
        return

    db_path = _get_sqlite_db_path()
    conn = sqlite3.connect(db_path)
    try:
        prod_cols = {r[1] for r in conn.execute("PRAGMA table_info(products)").fetchall()}
        if "created_at" not in prod_cols:
            conn.execute("ALTER TABLE products ADD COLUMN created_at TEXT")
        if "updated_at" not in prod_cols:
            conn.execute("ALTER TABLE products ADD COLUMN updated_at TEXT")

        conn.execute("""
            CREATE TABLE IF NOT EXISTS credit_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                items_note TEXT NOT NULL,
                total_amount REAL NOT NULL,
                paid_amount REAL NOT NULL DEFAULT 0.0,
                payment_history TEXT NOT NULL DEFAULT '[]',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                last_payment_at TEXT,
                settled_at TEXT
            )
        """)
        credit_cols = {r[1] for r in conn.execute("PRAGMA table_info(credit_records)").fetchall()}
        if "last_payment_at" not in credit_cols:
            conn.execute("ALTER TABLE credit_records ADD COLUMN last_payment_at TEXT")
        if "settled_at" not in credit_cols:
            conn.execute("ALTER TABLE credit_records ADD COLUMN settled_at TEXT")

        conn.commit()
    finally:
        conn.close()


def init_credit_table():
    ensure_timestamp_columns()


def _add_order_to_credits_if_missing(order_obj):
    init_credit_table()
    note_text = f"{order_obj.items_summary or ''} - {order_obj.address or ''}".strip(" -")
    total_amt = float(order_obj.total_amount or 0.0)
    customer_name = order_obj.customer_name or "ደንበኛ"
    customer_phone = order_obj.customer_phone or "-"

    if _is_postgres():
        with engine.begin() as conn:
            existing = conn.execute(
                text("""
                    SELECT id FROM credit_records
                    WHERE customer_name = :customer_name
                      AND phone = :phone
                      AND ABS(total_amount - :total_amount) < 0.01
                      AND items_note = :items_note
                """),
                {
                    "customer_name": customer_name,
                    "phone": customer_phone,
                    "total_amount": total_amt,
                    "items_note": note_text,
                }
            ).fetchone()
            if not existing:
                conn.execute(
                    text("""
                        INSERT INTO credit_records
                            (customer_name, phone, items_note, total_amount, paid_amount, payment_history, created_at)
                        VALUES
                            (:customer_name, :phone, :items_note, :total_amount, :paid_amount, :payment_history, :created_at)
                    """),
                    {
                        "customer_name": customer_name,
                        "phone": customer_phone,
                        "items_note": note_text or "Credit Order",
                        "total_amount": total_amt,
                        "paid_amount": 0.0,
                        "payment_history": "[]",
                        "created_at": datetime.utcnow(),
                    }
                )
        return

    db_path = _get_sqlite_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        existing = conn.execute(
            """
            SELECT id FROM credit_records
            WHERE customer_name = ? AND phone = ? AND ABS(total_amount - ?) < 0.01 AND items_note = ?
            """,
            (customer_name, customer_phone, total_amt, note_text)
        ).fetchone()
        if not existing:
            conn.execute(
                """
                INSERT INTO credit_records (customer_name, phone, items_note, total_amount, paid_amount, payment_history, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    customer_name,
                    customer_phone,
                    note_text or "Credit Order",
                    total_amt,
                    0.0,
                    "[]",
                    _now_iso()
                )
            )
            conn.commit()
    finally:
        conn.close()


def _parse_items_summary(items_summary: str):
    """
    'Pen [retail] (x2), Notebook [wholesale] (x3)' -> [('Pen', 2, 'retail'), ('Notebook', 3, 'wholesale')]
    """
    parsed = []
    if not items_summary:
        return parsed
    for part in items_summary.split(","):
        text_part = part.strip()
        if not text_part:
            continue
        match = re.match(r"^(.*?)\s*(?:\[(retail|wholesale)\])?\s*\(x(\d+)\)\s*$", text_part, re.IGNORECASE)
        if match:
            name = re.sub(r"\s+", " ", match.group(1).strip())
            p_type = match.group(2).lower() if match.group(2) else None
            qty = int(match.group(3))
            if name and qty > 0:
                parsed.append((name, qty, p_type))
        else:
            parsed.append((re.sub(r"\s+", " ", text_part), 1, None))
    return parsed


def _build_multipart_body(fields: dict, file_field_name: str, filename: str, content_type: str, file_bytes: bytes):
    boundary = f"----TGTBoundary{uuid.uuid4().hex}"
    chunks = []

    for k, v in fields.items():
        chunks.append(f"--{boundary}\r\n".encode("utf-8"))
        chunks.append(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8"))
        chunks.append(str(v).encode("utf-8"))
        chunks.append(b"\r\n")

    chunks.append(f"--{boundary}\r\n".encode("utf-8"))
    chunks.append(
        f'Content-Disposition: form-data; name="{file_field_name}"; filename="{filename}"\r\n'.encode("utf-8")
    )
    chunks.append(f"Content-Type: {content_type}\r\n\r\n".encode("utf-8"))
    chunks.append(file_bytes)
    chunks.append(b"\r\n")
    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))

    return b"".join(chunks), boundary


def _send_telegram_order_alert(order_id: int, order_payload: dict, items_summary: str, proof_path: Optional[str] = None):
    chat_id = TELEGRAM_ADMIN_CHAT_ID.strip().strip("<>")
    if not TELEGRAM_BOT_TOKEN or not chat_id:
        print("Telegram alert skipped: missing TELEGRAM_BOT_TOKEN or TELEGRAM_ADMIN_CHAT_ID")
        return

    items = order_payload.get("items") or []
    lines = []
    for item in items:
        name = item.get("name", "Item")
        qty = item.get("quantity", 1)
        unit = item.get("unit", "pcs")
        price = item.get("price")
        price_part = f" - {float(price):.2f} ETB" if price is not None else ""
        lines.append(f"• {name}: {qty} {unit}{price_part}")

    items_block = "\n".join(lines) if lines else items_summary
    tx_id = order_payload.get("transaction_id")
    ref_part = f" (Ref: {tx_id})" if tx_id else ""

    message = (
        "Tamirat General Trading - አዲስ ትዕዛዝ!\n"
        f"Order ID: #ORD-{order_id}\n"
        f"ደንበኛ: {order_payload.get('customer_name', '')}\n"
        f"ስልክ: {order_payload.get('phone', '')}\n"
        f"አድራሻ: {order_payload.get('address', '')}\n"
        f"ክፍያ: {order_payload.get('payment_method', '')}{ref_part}\n\n"
        "የታዘዙ እቃዎች:\n"
        f"{items_block}\n\n"
        f"ጠቅላላ ዋጋ: {float(order_payload.get('total_amount', 0.0)):.2f} ETB"
    )

    ctx = ssl.create_default_context()

    def _send_text():
        url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/sendMessage"
        payload = urllib.parse.urlencode({
            "chat_id": chat_id,
            "text": message[:4000],
        }).encode("utf-8")
        req = urllib.request.Request(url, data=payload, method="POST")
        with urllib.request.urlopen(req, timeout=25, context=ctx) as resp:
            resp.read()

    try:
        proof_file = Path(proof_path) if proof_path else None
        if proof_file and proof_file.exists():
            ext = proof_file.suffix.lower()
            is_pdf = ext == ".pdf"
            endpoint = "sendDocument" if is_pdf else "sendPhoto"
            field_name = "document" if is_pdf else "photo"
            mime = "application/pdf" if is_pdf else "image/jpeg"
            if ext == ".png":
                mime = "image/png"
            elif ext == ".webp":
                mime = "image/webp"

            body, boundary = _build_multipart_body(
                fields={"chat_id": chat_id, "caption": message[:1024]},
                file_field_name=field_name,
                filename=proof_file.name,
                content_type=mime,
                file_bytes=proof_file.read_bytes(),
            )
            url = f"https://api.telegram.org/bot{TELEGRAM_BOT_TOKEN}/{endpoint}"
            req = urllib.request.Request(
                url,
                data=body,
                headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
                method="POST",
            )
            try:
                with urllib.request.urlopen(req, timeout=25, context=ctx) as resp:
                    resp.read()
            except Exception as media_exc:
                print(f"Telegram media alert failed, falling back to text: {media_exc}")
                _send_text()
        else:
            _send_text()
    except Exception as exc:
        print(f"Telegram alert failed: {exc}")


ensure_timestamp_columns()
init_admin_auth_table()

# Frontend (HTML/JS) ከ Backend ጋር እንዲገናኝ CORS መፍቀድ
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# የተጫኑ ፎቶዎች በዌብሳይቱ ላይ እንዲታዩ ማድረግ
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


# --- Pydantic Schemas ---
class CategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None


class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category_id: Optional[int] = None
    product_type: Optional[str] = None
    price: Optional[float] = None
    stock_quantity: Optional[int] = None
    unit: Optional[str] = None
    extra_details: Optional[dict] = None


class LoginData(BaseModel):
    username: str
    password: str


class ChangePasswordData(BaseModel):
    username: str = "admin"
    current_password: str
    new_password: str


class OrderCreate(BaseModel):
    customer_name: str
    phone: str
    address: str
    payment_method: str
    transaction_id: Optional[str] = None
    items: list
    total_amount: float


class CreditCreate(BaseModel):
    customer_name: str
    phone: str
    items_note: str
    total_amount: float
    paid_amount: Optional[float] = 0.0


class CreditPaymentCreate(BaseModel):
    amount: float
    payment_method: Optional[str] = "Cash"
    note: Optional[str] = ""


# ==========================================
# 0. ADMIN LOGIN & PASSWORD CHANGE API
# ==========================================
@app.post("/api/admin/login")
def admin_login(data: LoginData):
    init_admin_auth_table()
    username = data.username.strip()

    if _is_postgres():
        with engine.connect() as conn:
            row = conn.execute(
                text("SELECT username, password_hash FROM admin_auth WHERE username = :username"),
                {"username": username}
            ).mappings().first()
    else:
        db_path = _get_sqlite_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        try:
            row = conn.execute(
                "SELECT username, password_hash FROM admin_auth WHERE username = ?",
                (username,)
            ).fetchone()
        finally:
            conn.close()

    if not row or not _verify_password(data.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid username or password!")
    return {"success": True, "message": "Welcome!", "username": row["username"]}


@app.post("/api/admin/change-password")
def admin_change_password(data: ChangePasswordData):
    init_admin_auth_table()
    if len(data.new_password or "") < 4:
        raise HTTPException(status_code=400, detail="New password must be at least 4 characters.")

    username = (data.username or "admin").strip()
    new_hash = _hash_password(data.new_password)
    now_str = _now_iso()

    if _is_postgres():
        with engine.begin() as conn:
            row = conn.execute(
                text("SELECT username, password_hash FROM admin_auth WHERE username = :username"),
                {"username": username}
            ).mappings().first()
            if not row or not _verify_password(data.current_password, row["password_hash"]):
                raise HTTPException(status_code=401, detail="Current password is incorrect.")
            conn.execute(
                text("UPDATE admin_auth SET password_hash = :password_hash, updated_at = :updated_at WHERE username = :username"),
                {"password_hash": new_hash, "updated_at": now_str, "username": username}
            )
        return {"success": True, "message": "Password changed successfully."}

    db_path = _get_sqlite_db_path()
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    try:
        row = conn.execute(
            "SELECT username, password_hash FROM admin_auth WHERE username = ?",
            (username,)
        ).fetchone()
        if not row or not _verify_password(data.current_password, row["password_hash"]):
            raise HTTPException(status_code=401, detail="Current password is incorrect.")

        conn.execute(
            "UPDATE admin_auth SET password_hash = ?, updated_at = ? WHERE username = ?",
            (new_hash, now_str, username)
        )
        conn.commit()
        return {"success": True, "message": "Password changed successfully."}
    finally:
        conn.close()


# ==========================================
# 1. DASHBOARD OVERVIEW STATS (አጠቃላይ ሪፖርት)
# ==========================================
@app.get("/api/admin/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_products = db.query(models.Product).count()
    low_stock_products = db.query(models.Product).filter(models.Product.stock_quantity < 5).count()
    total_revenue = db.query(func.sum(models.Order.total_amount)).filter(models.Order.status == "Paid").scalar() or 0.0
    total_orders = db.query(models.Order).count()

    return {
        "total_products": total_products,
        "low_stock_count": low_stock_products,
        "total_revenue": total_revenue,
        "total_orders": total_orders
    }


# ==========================================
# 2. CATEGORIES MANAGEMENT (የምድብ አስተዳደር)
# ==========================================
@app.post("/api/categories")
def create_category(category: CategoryCreate, db: Session = Depends(get_db)):
    clean_name = re.sub(r"\s+", " ", (category.name or "").strip())
    if not clean_name:
        raise HTTPException(status_code=400, detail="የምድብ ስም ያስፈልጋል።")
    existing = (
        db.query(models.Category)
        .filter(func.lower(func.trim(models.Category.name)) == clean_name.lower())
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail="ይህ ምድብ ቀድሞ ተመዝግቧል!")
    new_cat = models.Category(name=clean_name, description=category.description)
    db.add(new_cat)
    db.commit()
    db.refresh(new_cat)
    return new_cat


@app.get("/api/categories")
def get_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()


@app.delete("/api/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    cat = db.query(models.Category).filter(models.Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=404, detail="ምድቡ አልተገኘም")
    db.delete(cat)
    db.commit()
    return {"message": "ምድቡ ተሰርዟል"}


# ==========================================
# 3. FLEXIBLE PRODUCT & STOCK MANAGEMENT
# ==========================================
@app.post("/api/products")
async def create_product(
    name: str = Form(...),
    category_id: int = Form(...),
    product_type: str = Form("retail"),
    price: float = Form(...),
    stock_quantity: int = Form(...),
    unit: str = Form("pcs"),
    extra_details: str = Form("{}"),
    image: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    clean_name = re.sub(r"\s+", " ", (name or "").strip())
    if not clean_name:
        raise HTTPException(status_code=400, detail="የእቃው ስም ያስፈልጋል።")

    image_path = None
    if image and image.filename:
        if CLOUDINARY_URL:
            upload_result = cloudinary.uploader.upload(
                image.file,
                folder="tamirat_trading/products",
                resource_type="image",
            )
            image_path = upload_result.get("secure_url")
        else:
            safe_name = Path(image.filename).name
            file_location = f"uploads/{safe_name}"
            with open(file_location, "wb") as buffer:
                shutil.copyfileobj(image.file, buffer)
            image_path = f"/uploads/{safe_name}"

    try:
        parsed_extra = json.loads(extra_details)
    except json.JSONDecodeError:
        parsed_extra = {"note": extra_details}

    now = datetime.utcnow()
    new_product = models.Product(
        name=clean_name,
        category_id=category_id,
        product_type=(product_type or "retail").strip().lower(),
        price=price,
        stock_quantity=stock_quantity,
        unit=(unit or "pcs").strip(),
        image_url=image_path,
        extra_details=parsed_extra,
        created_at=now,
        updated_at=now
    )
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


@app.get("/api/products")
def get_all_products(category_id: Optional[int] = None, product_type: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Product).options(joinedload(models.Product.category))
    if category_id:
        query = query.filter(models.Product.category_id == category_id)
    if product_type:
        query = query.filter(func.lower(models.Product.product_type) == product_type.strip().lower())

    products = query.all()

    result = []
    for p in products:
        result.append({
            "id": p.id,
            "name": p.name,
            "category_id": p.category_id,
            "category_name": p.category.name if p.category else "Uncategorized",
            "product_type": getattr(p, "product_type", "retail"),
            "price": p.price,
            "stock_quantity": p.stock_quantity,
            "unit": p.unit,
            "image_url": p.image_url,
            "extra_details": p.extra_details,
            "created_at": p.created_at.isoformat() if hasattr(p.created_at, "isoformat") else p.created_at,
            "updated_at": p.updated_at.isoformat() if hasattr(p.updated_at, "isoformat") else p.updated_at
        })
    return result


@app.patch("/api/products/{product_id}")
def update_product(product_id: int, updates: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="እቃው አልተገኘም")

    update_data = updates.dict(exclude_unset=True)
    if "name" in update_data and update_data["name"] is not None:
        update_data["name"] = re.sub(r"\s+", " ", update_data["name"].strip())
    for key, value in update_data.items():
        setattr(product, key, value)
    product.updated_at = datetime.utcnow()

    db.commit()
    db.refresh(product)
    return product


@app.delete("/api/products/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="እቃው አልተገኘም")
    db.delete(product)
    db.commit()
    return {"message": "እቃው በተሳካ ሁኔታ ተሰርዟል"}
# ==========================================
# 4. ORDERS & SALES MANAGEMENT (የሽያጭ ቁጥጥር)
# ==========================================
@app.get("/api/orders")
def get_orders(db: Session = Depends(get_db)):
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()


@app.patch("/api/orders/{order_id}/status")
def update_order_status(order_id: int, status: str, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="ትዕዛዙ አልተገኘም")

    prev_status_norm = (order.status or "").strip().lower()
    new_status_norm = (status or "").strip().lower()
    parsed_items = _parse_items_summary(order.items_summary or "")

    was_deducted = prev_status_norm in DEDUCT_STATUSES
    will_be_deducted = new_status_norm in DEDUCT_STATUSES
    will_be_restored = new_status_norm in RESTORE_STATUSES

    # 1. ወደ Paid / Delivered / Credit ሲቀየር እና ቀድሞ ካልቀነሰ -> በቂ ስቶክ ማረጋገጥ እና መቀነስ
    if will_be_deducted and not was_deducted:
        matched_products = []
        for item_name, qty, p_type in parsed_items:
            product = _find_product_by_name(db, item_name, product_type=p_type)
            if not product:
                raise HTTPException(status_code=404, detail=f"'{item_name}' በምርቶች ዝርዝር ውስጥ አልተገኘም።")
            current_stock = int(product.stock_quantity or 0)
            if current_stock < qty:
                raise HTTPException(
                    status_code=400,
                    detail=f"ለ '{item_name}' በቂ ስቶክ የለም! ያለው ስቶክ: {current_stock} {product.unit or 'pcs'}፣ የተጠየቀው: {qty}።"
                )
            matched_products.append((product, qty))

        for product, qty in matched_products:
            product.stock_quantity = int(product.stock_quantity or 0) - qty
            product.updated_at = datetime.utcnow()

    # 2. ቀድሞ ተቀንሶ የነበረ ትዕዛዝ ወደ Cancelled / Returned ሲቀየር -> ስቶክ መመለስ
    elif will_be_restored and was_deducted:
        for item_name, qty, p_type in parsed_items:
            product = _find_product_by_name(db, item_name, product_type=p_type)
            if product:
                product.stock_quantity = int(product.stock_quantity or 0) + qty
                product.updated_at = datetime.utcnow()

    order.status = status
    db.commit()
    db.refresh(order)

    if new_status_norm == "credit":
        _add_order_to_credits_if_missing(order)

    return order


# ==========================================
# 5. CUSTOMER ORDER CREATION (ደንበኛ ትዕዛዝ ሲልክ + Screenshot/Receipt)
# ==========================================
@app.post("/api/orders")
async def create_order(
    request: Request,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    content_type = (request.headers.get("content-type") or "").lower()
    saved_proof_path: Optional[str] = None
    proof_url: Optional[str] = None

    if "multipart/form-data" in content_type:
        form = await request.form()
        customer_name = str(form.get("customer_name") or "").strip()
        phone = str(form.get("phone") or "").strip()
        address = str(form.get("address") or "").strip()
        payment_method = str(form.get("payment_method") or "").strip()
        transaction_id = str(form.get("transaction_id") or "").strip() or None
        total_amount = float(form.get("total_amount") or 0.0)
        items_raw = form.get("items_json") or "[]"
        try:
            items = json.loads(items_raw) if isinstance(items_raw, str) else list(items_raw)
        except Exception:
            items = []

        proof_upload = form.get("payment_proof")
        if proof_upload is not None and hasattr(proof_upload, "filename") and proof_upload.filename:
            safe_orig = Path(proof_upload.filename).name
            ext = Path(safe_orig).suffix.lower() or ".jpg"
            stored_name = f"{uuid.uuid4().hex}_{safe_orig}"
            dest_path = PAYMENT_UPLOAD_DIR / stored_name
            with open(dest_path, "wb") as buffer:
                shutil.copyfileobj(proof_upload.file, buffer)
            saved_proof_path = str(dest_path)

            if CLOUDINARY_URL:
                try:
                    resource_type = "raw" if ext == ".pdf" else "image"
                    upload_res = cloudinary.uploader.upload(
                        saved_proof_path,
                        folder="tamirat_trading/payments",
                        resource_type=resource_type,
                    )
                    proof_url = upload_res.get("secure_url")
                except Exception as exc:
                    print(f"Cloudinary payment proof upload failed: {exc}")

            if ext == ".pdf" and not transaction_id:
                transaction_id = safe_orig
    else:
        body = await request.json()
        customer_name = str(body.get("customer_name") or "").strip()
        phone = str(body.get("phone") or "").strip()
        address = str(body.get("address") or "").strip()
        payment_method = str(body.get("payment_method") or "").strip()
        transaction_id = body.get("transaction_id")
        total_amount = float(body.get("total_amount") or 0.0)
        items = body.get("items") or []

    is_credit = (payment_method or "").strip().lower() == "credit"

    if is_credit:
        matched_products = []
        for item in items:
            name = re.sub(r"\s+", " ", (item.get("name") or "").strip())
            qty = int(item.get("quantity", 1) or 1)
            p_type = (item.get("product_type") or "").strip().lower() or None
            p_id = item.get("product_id") or item.get("id")
            if not name and not p_id:
                continue
            product = _find_product_by_name(db, name, product_type=p_type, product_id=p_id)
            if not product:
                raise HTTPException(status_code=404, detail=f"'{name}' በምርቶች ዝርዝር ውስጥ አልተገኘም።")
            current_stock = int(product.stock_quantity or 0)
            if current_stock < qty:
                raise HTTPException(
                    status_code=400,
                    detail=f"ለ '{name}' በቂ ስቶክ የለም! ያለው ስቶክ: {current_stock} {product.unit or 'pcs'}፣ የተጠየቀው: {qty}።"
                )
            matched_products.append((product, qty))

        for product, qty in matched_products:
            product.stock_quantity = int(product.stock_quantity or 0) - qty
            product.updated_at = datetime.utcnow()

    summary_parts = []
    for i in items:
        item_name = re.sub(r"\s+", " ", str(i.get("name") or "").strip())
        qty = i.get("quantity", 1)
        p_type = (i.get("product_type") or "").strip().lower()
        if p_type in ("retail", "wholesale"):
            summary_parts.append(f"{item_name} [{p_type}] (x{qty})")
        else:
            summary_parts.append(f"{item_name} (x{qty})")
    items_summary_str = ", ".join(summary_parts)

    new_order = models.Order(
        customer_name=customer_name,
        customer_phone=phone,
        address=address,
        payment_method=payment_method,
        transaction_id=transaction_id,
        items_summary=items_summary_str,
        total_amount=total_amount,
        status="Credit" if is_credit else "Pending",
        created_at=datetime.utcnow()
    )
    db.add(new_order)
    db.commit()
    db.refresh(new_order)

    if is_credit:
        _add_order_to_credits_if_missing(new_order)

    order_payload = {
        "customer_name": customer_name,
        "phone": phone,
        "address": address,
        "payment_method": payment_method,
        "transaction_id": transaction_id,
        "items": items,
        "total_amount": total_amount,
    }
    if proof_url:
        order_payload["transaction_id"] = (
            f"{transaction_id} | Proof: {proof_url}" if transaction_id else f"Proof: {proof_url}"
        )

    background_tasks.add_task(
        _send_telegram_order_alert,
        new_order.id,
        order_payload,
        items_summary_str,
        saved_proof_path,
    )

    return {
        "success": True,
        "message": "ትዕዛዙ በተሳካ ሁኔታ ተመዝግቧል!",
        "order_id": new_order.id,
        "proof_uploaded": bool(saved_proof_path or proof_url),
        "proof_url": proof_url,
    }


# ==========================================
# 6. CREDIT / ዱቤ MANAGEMENT (የዱቤ መዝገብ እና የከፊል ክፍያ)
# ==========================================
@app.get("/api/credits")
def get_credits():
    init_credit_table()
    if _is_postgres():
        with engine.connect() as conn:
            rows = conn.execute(text("SELECT * FROM credit_records ORDER BY id DESC")).mappings().all()
    else:
        db_path = _get_sqlite_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        try:
            rows = conn.execute("SELECT * FROM credit_records ORDER BY id DESC").fetchall()
        finally:
            conn.close()

    credits = []
    for r in rows:
        total_amt = float(r["total_amount"] or 0.0)
        paid_amt = float(r["paid_amount"] or 0.0)
        created_val = r["created_at"].isoformat() if hasattr(r["created_at"], "isoformat") else r["created_at"]
        credits.append({
            "id": r["id"],
            "customer_name": r["customer_name"],
            "phone": r["phone"],
            "items_note": r["items_note"],
            "total_amount": total_amt,
            "paid_amount": paid_amt,
            "remaining_amount": max(0.0, total_amt - paid_amt),
            "created_at": created_val,
            "last_payment_at": r["last_payment_at"],
            "settled_at": r["settled_at"]
        })
    return credits


@app.post("/api/credits")
def create_credit(credit: CreditCreate):
    init_credit_table()
    if credit.total_amount <= 0:
        raise HTTPException(status_code=400, detail="ጠቅላላ የዱቤ መጠን ከ 0 በላይ መሆን አለበት።")

    initial_paid = float(credit.paid_amount or 0.0)
    if initial_paid < 0 or initial_paid > credit.total_amount:
        raise HTTPException(status_code=400, detail="የተከፈለው ገንዘብ ከ 0 እስከ ጠቅላላ የዱቤ ዋጋ መሆን አለበት።")

    now_str = _now_iso()
    history = []
    if initial_paid > 0:
        history.append({
            "amount": initial_paid,
            "method": "Initial Payment",
            "note": "በቅድሚያ የተከፈለ",
            "paid_at": now_str
        })

    is_settled = (float(credit.total_amount) - initial_paid) <= 0
    last_payment_at = now_str if initial_paid > 0 else None
    settled_at = now_str if is_settled else None
    history_json = json.dumps(history)

    if _is_postgres():
        with engine.begin() as conn:
            new_id = conn.execute(
                text("""
                    INSERT INTO credit_records
                        (customer_name, phone, items_note, total_amount, paid_amount, payment_history, created_at, last_payment_at, settled_at)
                    VALUES
                        (:customer_name, :phone, :items_note, :total_amount, :paid_amount, :payment_history, :created_at, :last_payment_at, :settled_at)
                    RETURNING id
                """),
                {
                    "customer_name": credit.customer_name,
                    "phone": credit.phone,
                    "items_note": credit.items_note,
                    "total_amount": float(credit.total_amount),
                    "paid_amount": initial_paid,
                    "payment_history": history_json,
                    "created_at": datetime.utcnow(),
                    "last_payment_at": last_payment_at,
                    "settled_at": settled_at,
                }
            ).scalar_one()
    else:
        db_path = _get_sqlite_db_path()
        conn = sqlite3.connect(db_path)
        try:
            cur = conn.execute(
                """
                INSERT INTO credit_records (customer_name, phone, items_note, total_amount, paid_amount, payment_history, created_at, last_payment_at, settled_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    credit.customer_name,
                    credit.phone,
                    credit.items_note,
                    float(credit.total_amount),
                    initial_paid,
                    history_json,
                    now_str,
                    last_payment_at,
                    settled_at
                )
            )
            conn.commit()
            new_id = cur.lastrowid
        finally:
            conn.close()

    return {
        "id": new_id,
        "customer_name": credit.customer_name,
        "phone": credit.phone,
        "items_note": credit.items_note,
        "total_amount": float(credit.total_amount),
        "paid_amount": initial_paid,
        "remaining_amount": max(0.0, float(credit.total_amount) - initial_paid),
        "created_at": now_str,
        "last_payment_at": last_payment_at,
        "settled_at": settled_at
    }


@app.post("/api/credits/{credit_id}/pay")
def record_credit_payment(credit_id: int, payment: CreditPaymentCreate):
    init_credit_table()
    if payment.amount <= 0:
        raise HTTPException(status_code=400, detail="የክፍያ መጠን ከ 0 በላይ መሆን አለበት።")

    if _is_postgres():
        with engine.begin() as conn:
            row = conn.execute(
                text("SELECT * FROM credit_records WHERE id = :credit_id"),
                {"credit_id": credit_id}
            ).mappings().first()
            if not row:
                raise HTTPException(status_code=404, detail="የዱቤ መዝገቡ አልተገኘም።")

            total_amt = float(row["total_amount"] or 0.0)
            current_paid = float(row["paid_amount"] or 0.0)
            remaining = max(0.0, total_amt - current_paid)

            if payment.amount > remaining + 1e-6:
                raise HTTPException(status_code=400, detail=f"የክፍያ መጠኑ ከቀሪ ዕዳ ({remaining:.2f} ETB) በልጧል።")

            now_str = _now_iso()
            new_paid = min(total_amt, current_paid + float(payment.amount))
            new_remaining = max(0.0, total_amt - new_paid)
            settled_at = now_str if new_remaining <= 0 else row["settled_at"]

            try:
                history = json.loads(row["payment_history"] or "[]")
            except Exception:
                history = []

            history.append({
                "amount": float(payment.amount),
                "method": payment.payment_method or "Cash",
                "note": payment.note or "",
                "paid_at": now_str
            })

            conn.execute(
                text("""
                    UPDATE credit_records
                    SET paid_amount = :paid_amount,
                        payment_history = :payment_history,
                        last_payment_at = :last_payment_at,
                        settled_at = :settled_at
                    WHERE id = :credit_id
                """),
                {
                    "paid_amount": new_paid,
                    "payment_history": json.dumps(history),
                    "last_payment_at": now_str,
                    "settled_at": settled_at,
                    "credit_id": credit_id,
                }
            )
    else:
        db_path = _get_sqlite_db_path()
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        try:
            row = conn.execute("SELECT * FROM credit_records WHERE id = ?", (credit_id,)).fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="የዱቤ መዝገቡ አልተገኘም።")

            total_amt = float(row["total_amount"] or 0.0)
            current_paid = float(row["paid_amount"] or 0.0)
            remaining = max(0.0, total_amt - current_paid)

            if payment.amount > remaining + 1e-6:
                raise HTTPException(status_code=400, detail=f"የክፍያ መጠኑ ከቀሪ ዕዳ ({remaining:.2f} ETB) በልጧል።")

            now_str = _now_iso()
            new_paid = min(total_amt, current_paid + float(payment.amount))
            new_remaining = max(0.0, total_amt - new_paid)
            settled_at = now_str if new_remaining <= 0 else row["settled_at"]

            try:
                history = json.loads(row["payment_history"] or "[]")
            except Exception:
                history = []

            history.append({
                "amount": float(payment.amount),
                "method": payment.payment_method or "Cash",
                "note": payment.note or "",
                "paid_at": now_str
            })

            conn.execute(
                "UPDATE credit_records SET paid_amount = ?, payment_history = ?, last_payment_at = ?, settled_at = ? WHERE id = ?",
                (new_paid, json.dumps(history), now_str, settled_at, credit_id)
            )
            conn.commit()
        finally:
            conn.close()

    return {
        "id": credit_id,
        "total_amount": total_amt,
        "paid_amount": new_paid,
        "remaining_amount": new_remaining,
        "last_payment_at": now_str,
        "settled_at": settled_at
    }
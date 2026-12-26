from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Category(Base):
    __tablename__ = "categories"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, nullable=True)

    products = relationship("Product", back_populates="category", cascade="all, delete")

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=False)

    # ለችርቻሮ እና ለጅምላ እቃዎች መለያ የሚሆነው አምድ
    product_type = Column(String, default="retail", nullable=False)

    price = Column(Float, nullable=False)
    stock_quantity = Column(Integer, default=0)
    unit = Column(String, default="pcs")  # ለምሳሌ: pcs, kg, pack, dozen, meter
    image_url = Column(String, nullable=True)
    # ተጨማሪ ዝርዝር መረጃ የሚያዝበት አምድ
    extra_details = Column(JSON, default={})
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    category = relationship("Category", back_populates="products")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    customer_phone = Column(String, nullable=False)
    address = Column(String, nullable=True)
    items_summary = Column(String, nullable=False)
    total_amount = Column(Float, nullable=False)
    payment_method = Column(String, default="Cash on Delivery")
    transaction_id = Column(String, nullable=True)
    status = Column(String, default="Pending")  # Pending, Paid, Delivered, Returned, Cancelled, Credit
    created_at = Column(DateTime, default=datetime.utcnow)

class CreditRecord(Base):
    __tablename__ = "credit_records"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    items_note = Column(String, nullable=False)
    total_amount = Column(Float, nullable=False)
    paid_amount = Column(Float, default=0.0, nullable=False)
    payment_history = Column(JSON, default=[])
    created_at = Column(DateTime, default=datetime.utcnow)
    last_payment_at = Column(DateTime, nullable=True)
    settled_at = Column(DateTime, nullable=True)
import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Render ላይ DATABASE_URL (Neon PostgreSQL) ካለ እሱን ይጠቀማል፤
# በሎካል ኮምፒውተርሽ ስትሠሪ ግን SQLite ን ይጠቀማል።
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./stationery_shop.db")

# SQLAlchemy 'postgresql://' ይፈልጋል (አንዳንዴ 'postgres://' ተብሎ ከመጣ ያስተካክለዋል)
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

# connect_args የሚያስፈልገው ለ SQLite ብቻ ነው (PostgreSQL ላይ error እንዳያመጣ)
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL, connect_args={"check_same_thread": False}
    )
else:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
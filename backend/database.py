from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, BigInteger
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:password@localhost:5432/contract_system")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# مدل‌های دیتابیس
class Company(Base):
    __tablename__ = "companies"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    code = Column(String(100), unique=True, nullable=False)
    address = Column(Text)
    phone = Column(String(50))
    national_id = Column(String(100))
    created_at = Column(DateTime, default=datetime.now)
    
    contracts = relationship("Contract", back_populates="company")

class Product(Base):
    __tablename__ = "products"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    code = Column(String(100), unique=True, nullable=False)
    description = Column(Text)
    base_price = Column(BigInteger)
    created_at = Column(DateTime, default=datetime.now)

class Contract(Base):
    __tablename__ = "contracts"
    
    id = Column(Integer, primary_key=True, index=True)
    contract_number = Column(String(100), unique=True, nullable=False, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"))
    
    title = Column(String(255))
    description = Column(Text)
    type = Column(String(100))
    
    # تاریخ‌های شمسی (ذخیره به صورت متن)
    start_date = Column(String(10))
    end_date = Column(String(10))
    announcement_date = Column(String(10))
    warranty_start = Column(String(10))
    warranty_end = Column(String(10))
    renewal_start = Column(String(10))
    renewal_end = Column(String(10))
    
    # مالی
    total_amount = Column(BigInteger)
    discount_amount = Column(BigInteger)
    final_amount = Column(BigInteger)
    
    # وضعیت
    status = Column(String(50), default="draft")
    supervisor_unit = Column(String(255))
    
    # افراد
    financial_officer = Column(String(255))
    financial_officer_phone = Column(String(50))
    contract_officer = Column(String(255))
    contract_officer_phone = Column(String(50))
    technical_officer = Column(String(255))
    technical_officer_phone = Column(String(50))
    
    # فرآیند فروش
    sale_status = Column(String(100))
    letter_send_datetime = Column(String(50))
    purchase_confirm_datetime = Column(String(50))
    purchase_send_datetime = Column(String(50))
    contract_announce_datetime = Column(String(50))
    initial_price = Column(BigInteger)
    
    # متادیتا
    created_at = Column(DateTime, default=datetime.now)
    updated_at = Column(DateTime, default=datetime.now, onupdate=datetime.now)
    notes = Column(Text)
    
    company = relationship("Company", back_populates="contracts")

class ContractProduct(Base):
    __tablename__ = "contract_products"
    
    id = Column(Integer, primary_key=True, index=True)
    contract_id = Column(Integer, ForeignKey("contracts.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    quantity = Column(Integer, default=1)
    unit_price = Column(BigInteger)
    
    contract = relationship("Contract")
    product = relationship("Product")

class Invoice(Base):
    __tablename__ = "invoices"
    
    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String(100), unique=True, nullable=False, index=True)
    contract_id = Column(Integer, ForeignKey("contracts.id"))
    contract_product_id = Column(Integer, ForeignKey("contract_products.id"), nullable=True)
    
    title = Column(String(255), nullable=False)
    contract_number = Column(String(100), nullable=False)
    product_number = Column(String(100))
    
    amount_without_vat = Column(BigInteger)
    vat_percentage = Column(Float, default=9.0)
    vat_amount = Column(BigInteger)
    total_amount = Column(BigInteger)
    paid_amount = Column(BigInteger, default=0)
    
    invoice_date = Column(String(10))
    due_date = Column(String(10))
    send_date = Column(String(10))
    
    status = Column(String(50), default="pending")
    payment_method = Column(String(100))
    
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.now)

# ایجاد جداول
Base.metadata.create_all(bind=engine)
from fastapi import FastAPI, Depends, HTTPException, Query, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional
import json
from datetime import datetime

from database import SessionLocal, Contract, Company, Product, ContractProduct, Invoice

app = FastAPI(title="Contract Management System API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ================ HEALTH CHECK ================
@app.get("/")
def root():
    return {"message": "Contract Management System API"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# ================ COMPANIES ================
@app.get("/api/companies", response_model=List[dict])
def get_companies(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 100
):
    query = db.query(Company)
    
    if search:
        query = query.filter(
            or_(
                Company.name.ilike(f"%{search}%"),
                Company.code.ilike(f"%{search}%"),
                Company.national_id.ilike(f"%{search}%")
            )
        )
    
    companies = query.offset(skip).limit(limit).all()
    return [
        {
            "id": c.id,
            "name": c.name,
            "code": c.code,
            "address": c.address,
            "phone": c.phone,
            "national_id": c.national_id,
            "contract_count": len(c.contracts)
        }
        for c in companies
    ]

@app.post("/api/companies")
def create_company(
    company_data: dict = Body(...),
    db: Session = Depends(get_db)
):
    # Check if company code already exists
    existing = db.query(Company).filter(Company.code == company_data.get("code")).first()
    if existing:
        raise HTTPException(status_code=400, detail="Company code already exists")
    
    company = Company(
        name=company_data.get("name"),
        code=company_data.get("code"),
        address=company_data.get("address"),
        phone=company_data.get("phone"),
        national_id=company_data.get("national_id")
    )
    
    db.add(company)
    db.commit()
    db.refresh(company)
    
    return {"message": "شرکت ایجاد شد", "id": company.id}

# ================ CONTRACTS ================
@app.get("/api/contracts", response_model=List[dict])
def get_contracts(
    db: Session = Depends(get_db),
    search: Optional[str] = Query(None),
    company_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None),
    skip: int = 0,
    limit: int = 50
):
    query = db.query(Contract).join(Company)
    
    # فیلترهای پیشرفته
    filters = []
    
    if search:
        filters.append(
            or_(
                Contract.contract_number.ilike(f"%{search}%"),
                Contract.title.ilike(f"%{search}%"),
                Company.name.ilike(f"%{search}%")
            )
        )
    
    if company_id:
        filters.append(Contract.company_id == company_id)
    
    if status:
        filters.append(Contract.status == status)
    
    if start_date:
        filters.append(Contract.start_date >= start_date)
    
    if end_date:
        filters.append(Contract.end_date <= end_date)
    
    if filters:
        query = query.filter(and_(*filters))
    
    contracts = query.offset(skip).limit(limit).all()
    
    return [
        {
            "id": c.id,
            "contract_number": c.contract_number,
            "title": c.title,
            "company": c.company.name if c.company else None,
            "company_code": c.company.code if c.company else None,
            "start_date": c.start_date,
            "end_date": c.end_date,
            "total_amount": c.total_amount,
            "final_amount": c.final_amount,
            "status": c.status,
            "created_at": c.created_at.isoformat() if c.created_at else None
        }
        for c in contracts
    ]

@app.get("/api/contracts/{contract_id}")
def get_contract(contract_id: int, db: Session = Depends(get_db)):
    contract = db.query(Contract).filter(Contract.id == contract_id).first()
    if not contract:
        raise HTTPException(status_code=404, detail="قرارداد یافت نشد")
    
    return {
        "id": contract.id,
        "contract_number": contract.contract_number,
        "title": contract.title,
        "description": contract.description,
        "type": contract.type,
        "company": {
            "id": contract.company.id if contract.company else None,
            "name": contract.company.name if contract.company else None,
            "code": contract.company.code if contract.company else None
        },
        "dates": {
            "start_date": contract.start_date,
            "end_date": contract.end_date,
            "announcement_date": contract.announcement_date,
            "warranty_start": contract.warranty_start,
            "warranty_end": contract.warranty_end,
            "renewal_start": contract.renewal_start,
            "renewal_end": contract.renewal_end
        },
        "financial": {
            "total_amount": contract.total_amount,
            "discount_amount": contract.discount_amount,
            "final_amount": contract.final_amount,
            "initial_price": contract.initial_price
        },
        "officers": {
            "financial_officer": contract.financial_officer,
            "financial_officer_phone": contract.financial_officer_phone,
            "contract_officer": contract.contract_officer,
            "contract_officer_phone": contract.contract_officer_phone,
            "technical_officer": contract.technical_officer,
            "technical_officer_phone": contract.technical_officer_phone
        },
        "sale_info": {
            "sale_status": contract.sale_status,
            "supervisor_unit": contract.supervisor_unit,
            "letter_send_datetime": contract.letter_send_datetime,
            "purchase_confirm_datetime": contract.purchase_confirm_datetime,
            "purchase_send_datetime": contract.purchase_send_datetime,
            "contract_announce_datetime": contract.contract_announce_datetime
        },
        "status": contract.status,
        "notes": contract.notes,
        "created_at": contract.created_at.isoformat() if contract.created_at else None,
        "updated_at": contract.updated_at.isoformat() if contract.updated_at else None
    }

@app.post("/api/contracts")
def create_contract(
    contract_data: dict = Body(...),
    db: Session = Depends(get_db)
):
    # بررسی تکراری نبودن شماره قرارداد
    existing = db.query(Contract).filter(
        Contract.contract_number == contract_data.get("contract_number")
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="شماره قرارداد تکراری است")
    
    # محاسبات مالی
    total_amount = contract_data.get("total_amount", 0)
    discount_amount = contract_data.get("discount_amount", 0)
    final_amount = total_amount - discount_amount
    
    contract = Contract(
        contract_number=contract_data.get("contract_number"),
        company_id=contract_data.get("company_id"),
        title=contract_data.get("title"),
        description=contract_data.get("description"),
        type=contract_data.get("type"),
        
        # تاریخ‌ها
        start_date=contract_data.get("start_date"),
        end_date=contract_data.get("end_date"),
        announcement_date=contract_data.get("announcement_date"),
        warranty_start=contract_data.get("warranty_start"),
        warranty_end=contract_data.get("warranty_end"),
        renewal_start=contract_data.get("renewal_start"),
        renewal_end=contract_data.get("renewal_end"),
        
        # مالی
        total_amount=total_amount,
        discount_amount=discount_amount,
        final_amount=final_amount,
        initial_price=contract_data.get("initial_price"),
        
        # افراد
        financial_officer=contract_data.get("financial_officer"),
        financial_officer_phone=contract_data.get("financial_officer_phone"),
        contract_officer=contract_data.get("contract_officer"),
        contract_officer_phone=contract_data.get("contract_officer_phone"),
        technical_officer=contract_data.get("technical_officer"),
        technical_officer_phone=contract_data.get("technical_officer_phone"),
        
        # وضعیت
        status=contract_data.get("status", "draft"),
        supervisor_unit=contract_data.get("supervisor_unit"),
        sale_status=contract_data.get("sale_status"),
        
        # فرآیند فروش
        letter_send_datetime=contract_data.get("letter_send_datetime"),
        purchase_confirm_datetime=contract_data.get("purchase_confirm_datetime"),
        purchase_send_datetime=contract_data.get("purchase_send_datetime"),
        contract_announce_datetime=contract_data.get("contract_announce_datetime"),
        
        notes=contract_data.get("notes")
    )
    
    db.add(contract)
    db.commit()
    db.refresh(contract)
    
    return {"message": "قرارداد ایجاد شد", "id": contract.id}

@app.put("/api/contracts/{contract_id}")
def update_contract(
    contract_id: int,
    contract_data: dict = Body(...),
    db: Session = Depends(get_db)
):
    contract = db.query(Contract).filter(Contract.id == contract_id).first()
    if not contract:
        raise HTTPException(status_code=404, detail="قرارداد یافت نشد")
    
    # آپدیت فیلدها
    for key, value in contract_data.items():
        if hasattr(contract, key):
            setattr(contract, key, value)
    
    # محاسبه مجدد مبالغ
    if 'total_amount' in contract_data or 'discount_amount' in contract_data:
        contract.final_amount = contract.total_amount - contract.discount_amount
    
    contract.updated_at = datetime.now()
    
    db.commit()
    db.refresh(contract)
    
    return {"message": "قرارداد به‌روزرسانی شد"}

@app.delete("/api/contracts/{contract_id}")
def delete_contract(contract_id: int, db: Session = Depends(get_db)):
    contract = db.query(Contract).filter(Contract.id == contract_id).first()
    if not contract:
        raise HTTPException(status_code=404, detail="قرارداد یافت نشد")
    
    db.delete(contract)
    db.commit()
    
    return {"message": "قرارداد حذف شد"}

# ================ INVOICES ================
@app.get("/api/invoices", response_model=List[dict])
def get_invoices(
    db: Session = Depends(get_db),
    contract_id: Optional[int] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None)
):
    query = db.query(Invoice)
    
    if contract_id:
        query = query.filter(Invoice.contract_id == contract_id)
    
    if status:
        query = query.filter(Invoice.status == status)
    
    if search:
        query = query.filter(
            or_(
                Invoice.invoice_number.ilike(f"%{search}%"),
                Invoice.title.ilike(f"%{search}%"),
                Invoice.contract_number.ilike(f"%{search}%")
            )
        )
    
    invoices = query.all()
    
    return [
        {
            "id": i.id,
            "invoice_number": i.invoice_number,
            "title": i.title,
            "contract_number": i.contract_number,
            "total_amount": i.total_amount,
            "paid_amount": i.paid_amount,
            "remaining_amount": i.total_amount - i.paid_amount,
            "invoice_date": i.invoice_date,
            "due_date": i.due_date,
            "status": i.status,
            "created_at": i.created_at.isoformat() if i.created_at else None
        }
        for i in invoices
    ]

@app.post("/api/invoices")
def create_invoice(
    invoice_data: dict = Body(...),
    db: Session = Depends(get_db)
):
    # بررسی تکراری نبودن شماره فاکتور
    existing = db.query(Invoice).filter(
        Invoice.invoice_number == invoice_data.get("invoice_number")
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="شماره فاکتور تکراری است")
    
    # محاسبه VAT
    amount_without_vat = invoice_data.get("amount_without_vat", 0)
    vat_percentage = invoice_data.get("vat_percentage", 9.0)
    vat_amount = int(amount_without_vat * vat_percentage / 100)
    total_amount = amount_without_vat + vat_amount
    
    invoice = Invoice(
        invoice_number=invoice_data.get("invoice_number"),
        contract_id=invoice_data.get("contract_id"),
        contract_product_id=invoice_data.get("contract_product_id"),
        title=invoice_data.get("title"),
        contract_number=invoice_data.get("contract_number"),
        product_number=invoice_data.get("product_number"),
        amount_without_vat=amount_without_vat,
        vat_percentage=vat_percentage,
        vat_amount=vat_amount,
        total_amount=total_amount,
        paid_amount=invoice_data.get("paid_amount", 0),
        invoice_date=invoice_data.get("invoice_date"),
        due_date=invoice_data.get("due_date"),
        send_date=invoice_data.get("send_date"),
        status=invoice_data.get("status", "pending"),
        payment_method=invoice_data.get("payment_method"),
        notes=invoice_data.get("notes")
    )
    
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    
    return {"message": "فاکتور ایجاد شد", "id": invoice.id}

# ================ STATS ================
# ================ STATS ================
@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    from sqlalchemy import func  # این خط رو اضافه کن
    
    total_contracts = db.query(Contract).count()
    total_companies = db.query(Company).count()
    total_invoices = db.query(Invoice).count()
    
    # مجموع مبالغ
    total_contracts_amount = db.query(func.sum(Contract.final_amount)).scalar() or 0
    total_invoices_amount = db.query(func.sum(Invoice.total_amount)).scalar() or 0
    total_paid_amount = db.query(func.sum(Invoice.paid_amount)).scalar() or 0
    
    # قراردادها بر اساس وضعیت
    contracts_by_status = db.query(
        Contract.status, 
        func.count(Contract.id)
    ).group_by(Contract.status).all()
    
    return {
        "totals": {
            "contracts": total_contracts,
            "companies": total_companies,
            "invoices": total_invoices,
            "contracts_amount": total_contracts_amount,
            "invoices_amount": total_invoices_amount,
            "paid_amount": total_paid_amount,
            "unpaid_amount": total_invoices_amount - total_paid_amount
        },
        "contracts_by_status": [
            {"status": status, "count": count} 
            for status, count in contracts_by_status
        ]
    }

# ================ ADVANCED SEARCH ================
@app.get("/api/contracts/advanced-search")
def advanced_search_contracts(
    db: Session = Depends(get_db),
    # جستجوی متن
    search_text: Optional[str] = Query(None),
    # فیلترهای عددی
    min_amount: Optional[int] = Query(None),
    max_amount: Optional[int] = Query(None),
    # فیلترهای تاریخ (شمسی)
    start_date_from: Optional[str] = Query(None),
    start_date_to: Optional[str] = Query(None),
    end_date_from: Optional[str] = Query(None),
    end_date_to: Optional[str] = Query(None),
    # فیلترهای دیگر
    company_id: Optional[int] = Query(None),
    contract_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    supervisor_unit: Optional[str] = Query(None),
    # صفحه‌بندی
    skip: int = 0,
    limit: int = 100
):
    query = db.query(Contract).join(Company)
    
    filters = []
    
    # جستجوی متن در چند فیلد
    if search_text:
        filters.append(
            or_(
                Contract.contract_number.ilike(f"%{search_text}%"),
                Contract.title.ilike(f"%{search_text}%"),
                Contract.description.ilike(f"%{search_text}%"),
                Company.name.ilike(f"%{search_text}%"),
                Contract.financial_officer.ilike(f"%{search_text}%"),
                Contract.contract_officer.ilike(f"%{search_text}%"),
                Contract.technical_officer.ilike(f"%{search_text}%"),
                Contract.supervisor_unit.ilike(f"%{search_text}%"),
                Contract.notes.ilike(f"%{search_text}%")
            )
        )
    
    # فیلتر مبلغ
    if min_amount is not None:
        filters.append(Contract.final_amount >= min_amount)
    if max_amount is not None:
        filters.append(Contract.final_amount <= max_amount)
    
    # فیلتر تاریخ شروع
    if start_date_from:
        filters.append(Contract.start_date >= start_date_from)
    if start_date_to:
        filters.append(Contract.start_date <= start_date_to)
    
    # فیلتر تاریخ پایان
    if end_date_from:
        filters.append(Contract.end_date >= end_date_from)
    if end_date_to:
        filters.append(Contract.end_date <= end_date_to)
    
    # فیلترهای دیگر
    if company_id:
        filters.append(Contract.company_id == company_id)
    if contract_type:
        filters.append(Contract.type == contract_type)
    if status:
        filters.append(Contract.status == status)
    if supervisor_unit:
        filters.append(Contract.supervisor_unit.ilike(f"%{supervisor_unit}%"))
    
    if filters:
        query = query.filter(and_(*filters))
    
    contracts = query.offset(skip).limit(limit).all()
    
    return [
        {
            "id": c.id,
            "contract_number": c.contract_number,
            "title": c.title,
            "company": c.company.name if c.company else None,
            "start_date": c.start_date,
            "end_date": c.end_date,
            "total_amount": c.total_amount,
            "final_amount": c.final_amount,
            "status": c.status,
            "type": c.type,
            "supervisor_unit": c.supervisor_unit,
            "created_at": c.created_at.isoformat() if c.created_at else None
        }
        for c in contracts
    ]

# ================ BULK ACTIONS ================
@app.post("/api/contracts/bulk-delete")
def bulk_delete_contracts(
    contract_ids: List[int] = Body(...),
    db: Session = Depends(get_db)
):
    deleted_count = db.query(Contract).filter(Contract.id.in_(contract_ids)).delete()
    db.commit()
    
    return {"message": f"{deleted_count} قرارداد حذف شد"}

@app.post("/api/contracts/bulk-update-status")
def bulk_update_status(
    contract_ids: List[int] = Body(...),
    new_status: str = Body(...),
    db: Session = Depends(get_db)
):
    updated_count = db.query(Contract).filter(Contract.id.in_(contract_ids)).update(
        {"status": new_status},
        synchronize_session=False
    )
    db.commit()
    
    return {"message": f"وضعیت {updated_count} قرارداد به {new_status} تغییر یافت"}

# ================ SEARCH ================
@app.get("/api/search")
def global_search(
    q: str = Query(..., min_length=2),
    db: Session = Depends(get_db)
):
    results = {
        "contracts": [],
        "companies": [],
        "invoices": []
    }
    
    # جستجو در قراردادها
    contracts = db.query(Contract).join(Company).filter(
        or_(
            Contract.contract_number.ilike(f"%{q}%"),
            Contract.title.ilike(f"%{q}%"),
            Company.name.ilike(f"%{q}%")
        )
    ).limit(10).all()
    
    results["contracts"] = [
        {
            "id": c.id,
            "contract_number": c.contract_number,
            "title": c.title,
            "company": c.company.name if c.company else None,
            "status": c.status
        }
        for c in contracts
    ]
    
    # جستجو در شرکت‌ها
    companies = db.query(Company).filter(
        or_(
            Company.name.ilike(f"%{q}%"),
            Company.code.ilike(f"%{q}%"),
            Company.national_id.ilike(f"%{q}%")
        )
    ).limit(10).all()
    
    results["companies"] = [
        {
            "id": c.id,
            "name": c.name,
            "code": c.code,
            "phone": c.phone
        }
        for c in companies
    ]
    
    # جستجو در فاکتورها
    invoices = db.query(Invoice).filter(
        or_(
            Invoice.invoice_number.ilike(f"%{q}%"),
            Invoice.title.ilike(f"%{q}%"),
            Invoice.contract_number.ilike(f"%{q}%")
        )
    ).limit(10).all()
    
    results["invoices"] = [
        {
            "id": i.id,
            "invoice_number": i.invoice_number,
            "title": i.title,
            "contract_number": i.contract_number,
            "total_amount": i.total_amount
        }
        for i in invoices
    ]
    
    return results
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import List, Optional
from datetime import datetime, timedelta

from app.database import get_db
from app import models, schemas

router = APIRouter()

@router.post("/", response_model=schemas.Contact)
def create_contact(contact: schemas.ContactCreate, db: Session = Depends(get_db)):
    # Check if email already exists
    db_contact = db.query(models.Contact).filter(models.Contact.email == contact.email).first()
    if db_contact:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_contact = models.Contact(**contact.dict())
    db.add(db_contact)
    db.commit()
    db.refresh(db_contact)
    return db_contact

@router.get("/", response_model=List[schemas.Contact])
def read_contacts(
    skip: int = 0,
    limit: int = 100,
    status: Optional[models.ContactStatus] = None,
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Contact)
    
    # Apply filters
    if status:
        query = query.filter(models.Contact.status == status)
    
    if category_id:
        query = query.filter(models.Contact.category_id == category_id)
    
    if search:
        search_filter = or_(
            models.Contact.name.contains(search),
            models.Contact.email.contains(search),
            models.Contact.company.contains(search),
            models.Contact.project_name.contains(search)
        )
        query = query.filter(search_filter)
    
    return query.offset(skip).limit(limit).all()

@router.get("/summary", response_model=List[schemas.ContactSummary])
def read_contacts_summary(
    skip: int = 0,
    limit: int = 100,
    status: Optional[models.ContactStatus] = None,
    category_id: Optional[int] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Contact)
    
    # Apply filters
    if status:
        query = query.filter(models.Contact.status == status)
    
    if category_id:
        query = query.filter(models.Contact.category_id == category_id)
    
    if search:
        search_filter = or_(
            models.Contact.name.contains(search),
            models.Contact.email.contains(search),
            models.Contact.company.contains(search),
            models.Contact.project_name.contains(search)
        )
        query = query.filter(search_filter)
    
    contacts = query.offset(skip).limit(limit).all()
    
    # Calculate todo counts for each contact
    contact_summaries = []
    for contact in contacts:
        pending_todos = db.query(models.Todo).filter(
            and_(models.Todo.contact_id == contact.id, models.Todo.completed == False)
        ).count()
        
        overdue_todos = db.query(models.Todo).filter(
            and_(
                models.Todo.contact_id == contact.id,
                models.Todo.completed == False,
                models.Todo.due_date < datetime.now()
            )
        ).count()
        
        contact_summary = schemas.ContactSummary(
            id=contact.id,
            name=contact.name,
            email=contact.email,
            company=contact.company,
            status=contact.status,
            category=contact.category,
            project_name=contact.project_name,
            last_contact_date=contact.last_contact_date,
            pending_todos=pending_todos,
            overdue_todos=overdue_todos
        )
        contact_summaries.append(contact_summary)
    
    return contact_summaries

@router.get("/{contact_id}", response_model=schemas.Contact)
def read_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if contact is None:
        raise HTTPException(status_code=404, detail="Contact not found")
    return contact

@router.put("/{contact_id}", response_model=schemas.Contact)
def update_contact(
    contact_id: int,
    contact_update: schemas.ContactUpdate,
    db: Session = Depends(get_db)
):
    contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if contact is None:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    # Check if email already exists (if being updated)
    if contact_update.email and contact_update.email != contact.email:
        existing_contact = db.query(models.Contact).filter(
            models.Contact.email == contact_update.email
        ).first()
        if existing_contact:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    update_data = contact_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(contact, field, value)
    
    db.commit()
    db.refresh(contact)
    return contact

@router.delete("/{contact_id}")
def delete_contact(contact_id: int, db: Session = Depends(get_db)):
    contact = db.query(models.Contact).filter(models.Contact.id == contact_id).first()
    if contact is None:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted successfully"}

@router.get("/dashboard/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_contacts = db.query(models.Contact).count()
    active_projects = db.query(models.Contact).filter(
        models.Contact.status == models.ContactStatus.ACTIVE
    ).count()
    
    pending_todos = db.query(models.Todo).filter(
        models.Todo.completed == False
    ).count()
    
    overdue_todos = db.query(models.Todo).filter(
        and_(
            models.Todo.completed == False,
            models.Todo.due_date < datetime.now()
        )
    ).count()
    
    # Recent contacts (last 7 days)
    week_ago = datetime.now() - timedelta(days=7)
    recent_contacts_query = db.query(models.Contact).filter(
        models.Contact.created_at >= week_ago
    ).order_by(models.Contact.created_at.desc()).limit(5)
    
    recent_contacts = []
    for contact in recent_contacts_query.all():
        pending_todos_count = db.query(models.Todo).filter(
            and_(models.Todo.contact_id == contact.id, models.Todo.completed == False)
        ).count()
        
        overdue_todos_count = db.query(models.Todo).filter(
            and_(
                models.Todo.contact_id == contact.id,
                models.Todo.completed == False,
                models.Todo.due_date < datetime.now()
            )
        ).count()
        
        contact_summary = schemas.ContactSummary(
            id=contact.id,
            name=contact.name,
            email=contact.email,
            company=contact.company,
            status=contact.status,
            category=contact.category,
            project_name=contact.project_name,
            last_contact_date=contact.last_contact_date,
            pending_todos=pending_todos_count,
            overdue_todos=overdue_todos_count
        )
        recent_contacts.append(contact_summary)
    
    # Upcoming reminders (next 7 days)
    next_week = datetime.now() + timedelta(days=7)
    upcoming_reminders_query = db.query(models.Todo).join(models.Contact).filter(
        and_(
            models.Todo.completed == False,
            models.Todo.reminder_date.between(datetime.now(), next_week)
        )
    ).order_by(models.Todo.reminder_date.asc()).limit(10).all()
    
    upcoming_reminders = []
    for todo in upcoming_reminders_query:
        reminder = schemas.ReminderWithContact(
            id=todo.id,
            title=todo.title,
            description=todo.description,
            priority=todo.priority,
            due_date=todo.due_date,
            reminder_date=todo.reminder_date,
            contact_id=todo.contact_id,
            contact_name=todo.contact.name,
            contact_email=todo.contact.email,
            created_at=todo.created_at
        )
        upcoming_reminders.append(reminder)
    
    return schemas.DashboardStats(
        total_contacts=total_contacts,
        active_projects=active_projects,
        pending_todos=pending_todos,
        overdue_todos=overdue_todos,
        recent_contacts=recent_contacts,
        upcoming_reminders=upcoming_reminders
    )

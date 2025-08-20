from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from app.models import ContactStatus, TodoPriority

# Category schemas
class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    color: str = "#3B82F6"

class CategoryCreate(CategoryBase):
    pass

class CategoryUpdate(CategoryBase):
    name: Optional[str] = None
    color: Optional[str] = None

class Category(CategoryBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Todo schemas
class TodoBase(BaseModel):
    title: str
    description: Optional[str] = None
    priority: TodoPriority = TodoPriority.MEDIUM
    due_date: Optional[datetime] = None
    reminder_date: Optional[datetime] = None

class TodoCreate(TodoBase):
    contact_id: int

class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[TodoPriority] = None
    due_date: Optional[datetime] = None
    reminder_date: Optional[datetime] = None

class Todo(TodoBase):
    id: int
    completed: bool
    contact_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Contact schemas
class ContactBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    company: Optional[str] = None
    position: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
    project_name: Optional[str] = None
    project_description: Optional[str] = None
    status: ContactStatus = ContactStatus.PROSPECT
    hourly_rate: Optional[str] = None
    estimated_hours: Optional[int] = None
    category_id: Optional[int] = None

class ContactCreate(ContactBase):
    pass

class ContactUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    company: Optional[str] = None
    position: Optional[str] = None
    website: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    postal_code: Optional[str] = None
    project_name: Optional[str] = None
    project_description: Optional[str] = None
    status: Optional[ContactStatus] = None
    hourly_rate: Optional[str] = None
    estimated_hours: Optional[int] = None
    category_id: Optional[int] = None
    last_contact_date: Optional[datetime] = None

class Contact(ContactBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    last_contact_date: Optional[datetime] = None
    category: Optional[Category] = None
    todos: List[Todo] = []

    class Config:
        from_attributes = True

class ContactSummary(BaseModel):
    id: int
    name: str
    email: str
    company: Optional[str] = None
    status: ContactStatus
    category: Optional[Category] = None
    project_name: Optional[str] = None
    last_contact_date: Optional[datetime] = None
    pending_todos: int = 0
    overdue_todos: int = 0

    class Config:
        from_attributes = True

# Reminder with contact info
class ReminderWithContact(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    priority: TodoPriority
    due_date: Optional[datetime] = None
    reminder_date: Optional[datetime] = None
    contact_id: int
    contact_name: str
    contact_email: str
    created_at: datetime

    class Config:
        from_attributes = True

# Dashboard schemas
class DashboardStats(BaseModel):
    total_contacts: int
    active_projects: int
    pending_todos: int
    overdue_todos: int
    recent_contacts: List[ContactSummary]
    upcoming_reminders: List[ReminderWithContact]

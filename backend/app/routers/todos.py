from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from typing import List, Optional
from datetime import datetime

from app.database import get_db
from app import models, schemas

router = APIRouter()

@router.post("/", response_model=schemas.Todo)
def create_todo(todo: schemas.TodoCreate, db: Session = Depends(get_db)):
    # Check if contact exists
    contact = db.query(models.Contact).filter(models.Contact.id == todo.contact_id).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    
    db_todo = models.Todo(**todo.dict())
    db.add(db_todo)
    db.commit()
    db.refresh(db_todo)
    return db_todo

@router.get("/", response_model=List[schemas.Todo])
def read_todos(
    skip: int = 0,
    limit: int = 100,
    contact_id: Optional[int] = None,
    completed: Optional[bool] = None,
    priority: Optional[models.TodoPriority] = None,
    overdue: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Todo)
    
    # Apply filters
    if contact_id:
        query = query.filter(models.Todo.contact_id == contact_id)
    
    if completed is not None:
        query = query.filter(models.Todo.completed == completed)
    
    if priority:
        query = query.filter(models.Todo.priority == priority)
    
    if overdue is not None and overdue:
        query = query.filter(
            and_(
                models.Todo.completed == False,
                models.Todo.due_date < datetime.now()
            )
        )
    
    return query.order_by(models.Todo.due_date.asc()).offset(skip).limit(limit).all()

@router.get("/{todo_id}", response_model=schemas.Todo)
def read_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")
    return todo

@router.put("/{todo_id}", response_model=schemas.Todo)
def update_todo(
    todo_id: int,
    todo_update: schemas.TodoUpdate,
    db: Session = Depends(get_db)
):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    update_data = todo_update.dict(exclude_unset=True)
    
    # Set completed_at timestamp if marking as completed
    if "completed" in update_data and update_data["completed"] and not todo.completed:
        update_data["completed_at"] = datetime.now()
    elif "completed" in update_data and not update_data["completed"]:
        update_data["completed_at"] = None
    
    for field, value in update_data.items():
        setattr(todo, field, value)
    
    db.commit()
    db.refresh(todo)
    return todo

@router.delete("/{todo_id}")
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    db.delete(todo)
    db.commit()
    return {"message": "Todo deleted successfully"}

@router.put("/{todo_id}/toggle", response_model=schemas.Todo)
def toggle_todo(todo_id: int, db: Session = Depends(get_db)):
    todo = db.query(models.Todo).filter(models.Todo.id == todo_id).first()
    if todo is None:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    todo.completed = not todo.completed
    if todo.completed:
        todo.completed_at = datetime.now()
    else:
        todo.completed_at = None
    
    db.commit()
    db.refresh(todo)
    return todo

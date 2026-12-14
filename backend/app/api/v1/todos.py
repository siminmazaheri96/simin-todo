from datetime import date

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.schemas.common import Page
from app.schemas.todo import TodoCreate, TodoRead, TodoUpdate
from app.services.todo_service import TodoService

router = APIRouter(prefix="/todos", tags=["todos"])


@router.get("", response_model=Page[TodoRead])
def list_todos(
    page: int = Query(default=1, ge=1),
    size: int = Query(default=20, ge=1, le=100),
    search: str | None = None,
    is_completed: bool | None = Query(default=None, alias="isCompleted"),
    priority: str | None = None,
    category_id: int | None = Query(default=None, alias="categoryId"),
    due_before: date | None = Query(default=None, alias="dueBefore"),
    sort: str = "-createdAt",
    db: Session = Depends(get_db),
):
    todos, total = TodoService(db).list(
        page, size, search, is_completed, priority, category_id, due_before, sort
    )
    return Page(items=todos, total=total, page=page, size=size)


@router.get("/{todo_id}", response_model=TodoRead)
def get_todo(todo_id: int, db: Session = Depends(get_db)):
    return TodoService(db).get(todo_id)


@router.post("", response_model=TodoRead, status_code=status.HTTP_201_CREATED)
def create_todo(data: TodoCreate, db: Session = Depends(get_db)):
    return TodoService(db).create(data)


@router.put("/{todo_id}", response_model=TodoRead)
def replace_todo(todo_id: int, data: TodoCreate, db: Session = Depends(get_db)):
    return TodoService(db).replace(todo_id, data)


@router.patch("/{todo_id}", response_model=TodoRead)
def update_todo(todo_id: int, data: TodoUpdate, db: Session = Depends(get_db)):
    return TodoService(db).update(todo_id, data)


@router.patch("/{todo_id}/toggle", response_model=TodoRead)
def toggle_todo(todo_id: int, db: Session = Depends(get_db)):
    return TodoService(db).toggle(todo_id)


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    TodoService(db).delete(todo_id)

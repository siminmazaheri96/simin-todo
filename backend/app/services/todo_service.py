from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.exceptions import NotFoundError, ValidationError
from app.models.category import Category
from app.models.todo import Todo
from app.repositories.todo_repository import TodoRepository
from app.schemas.todo import TodoCreate, TodoUpdate


class TodoService:
    def __init__(self, session: Session) -> None:
        self.session = session
        self.repository = TodoRepository(session)

    def list(
        self,
        page: int,
        size: int,
        search: str | None,
        is_completed: bool | None,
        priority: str | None,
        category_id: int | None,
        due_before,
        sort: str,
    ):
        return self.repository.list(
            page, size, search, is_completed, priority, category_id, due_before, sort
        )

    def get(self, todo_id: int) -> Todo:
        todo = self.repository.get(todo_id)
        if todo is None:
            raise NotFoundError(f"Todo {todo_id} not found")
        return todo

    def create(self, data: TodoCreate) -> Todo:
        values = data.model_dump(exclude_unset=True)
        self._validate_category(values.get("category_id"))
        todo = Todo(**values)
        self._apply_completion(todo, data.is_completed)
        self.repository.add(todo)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def replace(self, todo_id: int, data: TodoCreate) -> Todo:
        todo = self.get(todo_id)
        values = data.model_dump(exclude_unset=True)
        self._validate_category(values.get("category_id"))
        for field in ("title", "description", "priority", "is_completed", "due_date", "category_id"):
            setattr(todo, field, values.get(field, getattr(todo, field)))
        self._apply_completion(todo, bool(values.get("is_completed", False)))
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def update(self, todo_id: int, data: TodoUpdate) -> Todo:
        todo = self.get(todo_id)
        values = data.model_dump(exclude_unset=True)
        if "category_id" in values:
            self._validate_category(values["category_id"])
        for field, value in values.items():
            setattr(todo, field, value)
        if "is_completed" in values:
            self._apply_completion(todo, bool(values["is_completed"]))
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def toggle(self, todo_id: int) -> Todo:
        todo = self.get(todo_id)
        todo.is_completed = not todo.is_completed
        self._apply_completion(todo, todo.is_completed)
        self.session.commit()
        self.session.refresh(todo)
        return todo

    def delete(self, todo_id: int) -> None:
        todo = self.get(todo_id)
        self.repository.delete(todo)
        self.session.commit()

    def _validate_category(self, category_id: int | None) -> None:
        if category_id is not None and self.session.get(Category, category_id) is None:
            raise ValidationError(f"Category {category_id} does not exist")

    @staticmethod
    def _apply_completion(todo: Todo, is_completed: bool) -> None:
        todo.is_completed = is_completed
        if is_completed:
            todo.completed_at = datetime.now(timezone.utc).replace(tzinfo=None)
        else:
            todo.completed_at = None

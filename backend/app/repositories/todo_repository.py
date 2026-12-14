from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.todo import Todo


class TodoRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def list(
        self,
        page: int,
        size: int,
        search: str | None,
        is_completed: bool | None,
        priority: str | None,
        category_id: int | None,
        due_before: date | None,
        sort: str,
    ) -> tuple[list[Todo], int]:
        statement = select(Todo)
        if search:
            pattern = f"%{search}%"
            statement = statement.where(Todo.title.ilike(pattern) | Todo.description.ilike(pattern))
        if is_completed is not None:
            statement = statement.where(Todo.is_completed == is_completed)
        if priority:
            statement = statement.where(Todo.priority == priority)
        if category_id is not None:
            statement = statement.where(Todo.category_id == category_id)
        if due_before:
            statement = statement.where(Todo.due_date <= due_before)

        count_statement = statement.with_only_columns(Todo.id, maintain_column_froms=True)
        total = len(self.session.execute(count_statement).all())

        descending = sort.startswith("-")
        sort_name = sort.lstrip("-")
        sort_columns = {
            "createdAt": Todo.created_at,
            "dueDate": Todo.due_date,
            "priority": Todo.priority,
            "title": Todo.title,
        }
        sort_column = sort_columns.get(sort_name, Todo.created_at)
        statement = statement.order_by(sort_column.desc() if descending else sort_column.asc())
        statement = statement.offset((page - 1) * size).limit(size).options(selectinload(Todo.category))
        return list(self.session.scalars(statement).all()), total

    def get(self, todo_id: int) -> Todo | None:
        return self.session.get(Todo, todo_id)

    def add(self, todo: Todo) -> Todo:
        self.session.add(todo)
        self.session.flush()
        return todo

    def delete(self, todo: Todo) -> None:
        self.session.delete(todo)
        self.session.flush()

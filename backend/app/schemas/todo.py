from datetime import date, datetime
from typing import Annotated, Literal

from pydantic import Field, StringConstraints

from app.schemas.category import CategoryRead
from app.schemas.common import CamelModel

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
Priority = Literal["low", "medium", "high"]


class TodoCreate(CamelModel):
    title: Title
    description: str | None = None
    priority: Priority = "medium"
    is_completed: bool = Field(default=False, alias="completed")
    due_date: date | None = None
    category_id: int | None = None


class TodoUpdate(CamelModel):
    title: Title | None = None
    description: str | None = None
    priority: Priority | None = None
    is_completed: bool | None = Field(default=None, alias="completed")
    due_date: date | None = None
    category_id: int | None = None


class TodoRead(CamelModel):
    id: int
    title: str
    description: str | None
    priority: Priority
    is_completed: bool = Field(alias="completed")
    due_date: date | None
    completed_at: datetime | None
    category_id: int | None
    created_at: datetime
    updated_at: datetime
    category: CategoryRead | None = None

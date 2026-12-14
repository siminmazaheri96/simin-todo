from datetime import datetime
from typing import Annotated

from pydantic import StringConstraints

from app.schemas.common import CamelModel

Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]


class CategoryCreate(CamelModel):
    name: Name
    color: str = "#6c757d"


class CategoryUpdate(CamelModel):
    name: Name | None = None
    color: str | None = None


class CategoryRead(CamelModel):
    id: int
    name: str
    color: str
    created_at: datetime
    updated_at: datetime


class CategoryReadWithCount(CategoryRead):
    todo_count: int

import re

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError, NotFoundError, ValidationError
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository
from app.schemas.category import CategoryCreate, CategoryUpdate


class CategoryService:
    def __init__(self, session: Session) -> None:
        self.session = session
        self.repository = CategoryRepository(session)

    def list(self) -> list[tuple[Category, int]]:
        return self.repository.list()

    def get(self, category_id: int) -> Category:
        category = self.repository.get(category_id)
        if category is None:
            raise NotFoundError(f"Category {category_id} not found")
        return category

    def create(self, data: CategoryCreate) -> Category:
        self._validate(data.name, data.color)
        if self.repository.get_by_name(data.name) is not None:
            raise ConflictError(f"Category name '{data.name}' already exists")
        category = Category(name=data.name, color=data.color)
        self.repository.add(category)
        self.session.commit()
        self.session.refresh(category)
        return category

    def update(self, category_id: int, data: CategoryUpdate) -> Category:
        category = self.get(category_id)
        values = data.model_dump(exclude_unset=True)
        name = values.get("name", category.name)
        color = values.get("color", category.color)
        self._validate(name, color)
        existing = self.repository.get_by_name(name)
        if existing is not None and existing.id != category.id:
            raise ConflictError(f"Category name '{name}' already exists")
        for field, value in values.items():
            setattr(category, field, value)
        self.repository.add(category)
        self.session.commit()
        self.session.refresh(category)
        return category

    def delete(self, category_id: int) -> None:
        category = self.get(category_id)
        self.repository.delete(category)
        self.session.commit()

    @staticmethod
    def _validate(name: str, color: str) -> None:
        if not 1 <= len(name.strip()) <= 50:
            raise ValidationError("Category name must be between 1 and 50 characters")
        if re.fullmatch(r"^#[0-9A-Fa-f]{6}$", color) is None:
            raise ValidationError("Category color must match ^#[0-9A-Fa-f]{6}$")

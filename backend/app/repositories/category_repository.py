from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.category import Category
from app.models.todo import Todo


class CategoryRepository:
    def __init__(self, session: Session) -> None:
        self.session = session

    def list(self) -> list[tuple[Category, int]]:
        statement = (
            select(Category, func.count(Todo.id))
            .outerjoin(Todo, Todo.category_id == Category.id)
            .group_by(Category.id)
            .order_by(Category.name)
        )
        return [(row[0], row[1]) for row in self.session.execute(statement).all()]

    def get(self, category_id: int) -> Category | None:
        return self.session.get(Category, category_id)

    def get_by_name(self, name: str) -> Category | None:
        return self.session.scalar(select(Category).where(Category.name == name))

    def add(self, category: Category) -> Category:
        self.session.add(category)
        self.session.flush()
        return category

    def delete(self, category: Category) -> None:
        self.session.delete(category)
        self.session.flush()

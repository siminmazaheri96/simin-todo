from datetime import date, datetime

from sqlalchemy import ForeignKey, String, Text, TIMESTAMP, text
from sqlalchemy.dialects.mysql import ENUM, INTEGER, TINYINT
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class Todo(Base):
    __tablename__ = "todos"

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    priority: Mapped[str] = mapped_column(
        ENUM("low", "medium", "high", name="priority"),
        nullable=False,
        default="medium",
        server_default="medium",
    )
    is_completed: Mapped[bool] = mapped_column(TINYINT(1), nullable=False, default=False, server_default=text("0"))
    due_date: Mapped[date | None] = mapped_column(nullable=True)
    completed_at: Mapped[datetime | None] = mapped_column(TIMESTAMP, nullable=True)
    category_id: Mapped[int | None] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("categories.id", ondelete="SET NULL", onupdate="CASCADE", name="fk_todos_category"),
        nullable=True,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(TIMESTAMP, nullable=False, server_default=text("CURRENT_TIMESTAMP"))
    updated_at: Mapped[datetime] = mapped_column(
        TIMESTAMP,
        nullable=False,
        server_default=text("CURRENT_TIMESTAMP"),
        server_onupdate=text("CURRENT_TIMESTAMP"),
    )

    category: Mapped["Category | None"] = relationship(back_populates="todos")

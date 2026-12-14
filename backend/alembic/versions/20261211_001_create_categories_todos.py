"""Create categories and todos tables.

Revision ID: 20261211_001
Revises:
Create Date: 2026-12-11
"""

from alembic import op
import sqlalchemy as sa


revision = "20261211_001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "categories",
        sa.Column("id", sa.dialects.mysql.INTEGER(unsigned=True), nullable=False, autoincrement=True),
        sa.Column("name", sa.String(length=50), nullable=False),
        sa.Column("color", sa.String(length=7), nullable=False, server_default=sa.text("'#6c757d'")),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        ),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("name", name="uq_categories_name"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_unicode_ci",
    )

    op.create_table(
        "todos",
        sa.Column("id", sa.dialects.mysql.INTEGER(unsigned=True), nullable=False, autoincrement=True),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column(
            "priority",
            sa.Enum("low", "medium", "high", name="priority"),
            nullable=False,
            server_default="medium",
        ),
        sa.Column("is_completed", sa.dialects.mysql.TINYINT(1), nullable=False, server_default=sa.text("0")),
        sa.Column("due_date", sa.Date(), nullable=True),
        sa.Column("completed_at", sa.DateTime(), nullable=True),
        sa.Column("category_id", sa.dialects.mysql.INTEGER(unsigned=True), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False, server_default=sa.text("CURRENT_TIMESTAMP")),
        sa.Column(
            "updated_at",
            sa.DateTime(),
            nullable=False,
            server_default=sa.text("CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"),
        ),
        sa.ForeignKeyConstraint(
            ["category_id"],
            ["categories.id"],
            name="fk_todos_category",
            ondelete="SET NULL",
            onupdate="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id"),
        mysql_engine="InnoDB",
        mysql_charset="utf8mb4",
        mysql_collate="utf8mb4_unicode_ci",
    )
    op.create_index("ix_todos_category_id", "todos", ["category_id"], unique=False)
    op.create_index("ix_todos_is_completed_due_date", "todos", ["is_completed", "due_date"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_todos_is_completed_due_date", table_name="todos")
    op.drop_index("ix_todos_category_id", table_name="todos")
    op.drop_table("todos")
    op.drop_table("categories")

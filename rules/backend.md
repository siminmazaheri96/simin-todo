---
paths:
  - "backend/**"
---

# Backend — Python 3.11.9 + FastAPI

## Stack e versioni

Fissa le versioni in `backend/requirements.txt`:

```
fastapi==0.111.*
uvicorn[standard]==0.30.*
sqlalchemy==2.0.*
alembic==1.13.*
pymysql==1.1.*
cryptography>=42          # richiesto da PyMySQL per caching_sha2_password (MySQL 8)
pydantic==2.7.*
pydantic-settings==2.3.*
python-dotenv==1.0.*
```

`backend/requirements-dev.txt`:

```
pytest==8.*
pytest-cov==5.*
httpx==0.27.*
ruff==0.5.*
mypy==1.10.*
```

- Python: **3.11.9** (indicato in `backend/.python-version`). Non usare sintassi 3.12+.
- Accesso DB **sincrono** (SQLAlchemy 2.0 stile `select()` + `Session`). Driver: `mysql+pymysql://`.

## Struttura delle cartelle

```
backend/
├── app/
│   ├── main.py                 # crea FastAPI, CORS, include i router, exception handler
│   ├── core/
│   │   ├── config.py           # Settings (pydantic-settings) letti da .env
│   │   └── exceptions.py       # NotFoundError, ConflictError + handler
│   ├── db/
│   │   ├── base.py             # class Base(DeclarativeBase) + TimestampMixin
│   │   └── session.py          # engine, SessionLocal, get_db()
│   ├── models/                 # Modelli ORM (specchio delle tabelle)
│   │   ├── __init__.py         # importa tutti i modelli (serve ad Alembic)
│   │   ├── category.py
│   │   └── todo.py
│   ├── schemas/                # Schemi Pydantic (Create / Update / Read)
│   │   ├── common.py           # CamelModel, Page[T]
│   │   ├── category.py
│   │   └── todo.py
│   ├── repositories/           # Accesso dati: solo query, nessuna logica di business
│   │   ├── category_repository.py
│   │   └── todo_repository.py
│   ├── services/               # Logica di business, transazioni
│   │   ├── category_service.py
│   │   └── todo_service.py
│   └── api/
│       ├── deps.py             # dipendenze comuni (get_db, paginazione)
│       └── v1/
│           ├── router.py       # aggrega i router con prefisso /api/v1
│           ├── categories.py
│           └── todos.py
├── alembic/
│   ├── env.py                  # target_metadata = Base.metadata, URL da Settings
│   └── versions/
├── tests/
│   ├── conftest.py             # DB di test, TestClient, fixture factory
│   ├── test_categories.py
│   └── test_todos.py
├── alembic.ini
├── pyproject.toml              # config ruff, mypy, pytest
├── requirements.txt
└── requirements-dev.txt
```

**Flusso a strati:** `api` → `services` → `repositories` → `models`. I router non toccano mai la `Session` direttamente se non per passarla al service.

## Modelli ORM (devono rispecchiare `database.md`)

```python
# app/db/base.py
from datetime import datetime
from sqlalchemy import DateTime, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, nullable=False, server_default=func.now(), onupdate=func.now()
    )
```

```python
# app/models/category.py
from __future__ import annotations
from typing import TYPE_CHECKING
from sqlalchemy import CHAR, String
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.todo import Todo


class Category(TimestampMixin, Base):
    __tablename__ = "categories"

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(50), nullable=False, unique=True)
    color: Mapped[str] = mapped_column(CHAR(7), nullable=False, server_default="#6c757d")

    todos: Mapped[list[Todo]] = relationship(back_populates="category", passive_deletes=True)
```

```python
# app/models/todo.py
from __future__ import annotations
import enum
from datetime import date, datetime
from typing import TYPE_CHECKING, Optional
from sqlalchemy import Boolean, Date, DateTime, Enum, ForeignKey, Index, String, Text
from sqlalchemy.dialects.mysql import INTEGER
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.category import Category


class Priority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


class Todo(TimestampMixin, Base):
    __tablename__ = "todos"
    __table_args__ = (Index("ix_todos_is_completed_due_date", "is_completed", "due_date"),)

    id: Mapped[int] = mapped_column(INTEGER(unsigned=True), primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[Optional[str]] = mapped_column(Text)
    priority: Mapped[Priority] = mapped_column(
        Enum(Priority, values_callable=lambda e: [m.value for m in e], name="priority"),
        nullable=False,
        server_default=Priority.MEDIUM.value,
    )
    is_completed: Mapped[bool] = mapped_column(Boolean, nullable=False, server_default="0")
    due_date: Mapped[Optional[date]] = mapped_column(Date)
    completed_at: Mapped[Optional[datetime]] = mapped_column(DateTime)
    category_id: Mapped[Optional[int]] = mapped_column(
        INTEGER(unsigned=True),
        ForeignKey("categories.id", ondelete="SET NULL", onupdate="CASCADE"),
        index=True,
    )

    category: Mapped[Optional[Category]] = relationship(back_populates="todos")
```

## Schemi Pydantic

Base comune con alias camelCase per il JSON e lettura da oggetti ORM:

```python
# app/schemas/common.py
from typing import Generic, TypeVar
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

T = TypeVar("T")


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


class Page(CamelModel, Generic[T]):
    items: list[T]
    total: int
    page: int
    size: int
```

Per ogni entità tre schemi:

| Schema        | Uso                         | Regole                                                         |
|---------------|-----------------------------|----------------------------------------------------------------|
| `TodoCreate`  | body di `POST`              | campi obbligatori come da DB; niente `id`, timestamp, `completed_at` |
| `TodoUpdate`  | body di `PATCH`             | **tutti i campi opzionali**; applicare con `model_dump(exclude_unset=True)` |
| `TodoRead`    | risposta                    | tutti i campi + `id`, `createdAt`, `updatedAt`, `category` annidata (`CategoryRead \| None`) |

Validazioni: `title` 1–200 caratteri (strip degli spazi), `color` regex `^#[0-9A-Fa-f]{6}$`, `name` categoria 1–50 caratteri.

## API REST (prefisso `/api/v1`)

### Todos

| Metodo  | Path                      | Descrizione                         | Risposta          |
|---------|---------------------------|-------------------------------------|-------------------|
| GET     | `/todos`                  | Lista paginata e filtrabile          | 200 `Page[TodoRead]` |
| GET     | `/todos/{id}`             | Dettaglio                            | 200 / 404          |
| POST    | `/todos`                  | Creazione                            | 201 `TodoRead`     |
| PUT     | `/todos/{id}`             | Sostituzione completa (`TodoCreate`) | 200 / 404          |
| PATCH   | `/todos/{id}`             | Aggiornamento parziale (`TodoUpdate`)| 200 / 404          |
| PATCH   | `/todos/{id}/toggle`      | Inverte `isCompleted`                | 200 / 404          |
| DELETE  | `/todos/{id}`             | Eliminazione                         | 204 / 404          |

Query param di `GET /todos`: `page` (default 1), `size` (default 20, max 100), `search` (su titolo/descrizione), `isCompleted`, `priority`, `categoryId`, `dueBefore`, `sort` (`createdAt`, `dueDate`, `priority`, `title`; prefisso `-` per discendente, default `-createdAt`).

### Categories

| Metodo  | Path                 | Descrizione                    | Risposta         |
|---------|----------------------|--------------------------------|------------------|
| GET     | `/categories`        | Lista completa (con `todoCount`)| 200              |
| GET     | `/categories/{id}`   | Dettaglio                       | 200 / 404        |
| POST    | `/categories`        | Creazione                       | 201 / 409 se nome duplicato |
| PUT     | `/categories/{id}`   | Aggiornamento                   | 200 / 404 / 409  |
| DELETE  | `/categories/{id}`   | Eliminazione (i todo restano, `categoryId = null`) | 204 / 404 |

### Altro

- `GET /health` → `{"status": "ok"}` (verifica anche la connessione al DB).
- Documentazione automatica: `/docs` (Swagger) e `/redoc`.

## Regole di business (nei service)

- Quando `is_completed` passa a `True` → imposta `completed_at = datetime.now(timezone.utc)` (salvato senza tzinfo, in UTC); quando torna `False` → `completed_at = None`.
- `category_id` inesistente in create/update → **422** con messaggio chiaro.
- Nome categoria duplicato → **409**.
- Commit della transazione nel service; rollback automatico in caso di eccezione.

## Gestione errori

Formato uniforme per tutte le risposte di errore:

```json
{ "detail": "Todo 42 not found", "code": "NOT_FOUND" }
```

Eccezioni applicative in `core/exceptions.py` (`NotFoundError`, `ConflictError`, `ValidationError`) mappate da exception handler globali in `main.py`. Non sollevare `HTTPException` dai service o dai repository.

## Configurazione

```python
# app/core/config.py
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    mysql_host: str = "localhost"
    mysql_port: int = 3306
    mysql_database: str = "todoapp"
    mysql_user: str
    mysql_password: str
    cors_origins: list[str] = ["http://localhost:4200"]

    @property
    def database_url(self) -> str:
        return (
            f"mysql+pymysql://{self.mysql_user}:{self.mysql_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_database}?charset=utf8mb4"
        )
```

Engine con `pool_pre_ping=True` e `pool_recycle=3600` (MySQL chiude le connessioni inattive).

## Test

- `pytest` con DB MySQL dedicato `todoapp_test` (stesso motore della produzione, niente SQLite: ENUM e collation si comportano diversamente).
- In `conftest.py`: `Base.metadata.create_all` a inizio sessione, ogni test in una transazione con rollback finale; override di `get_db` su `app.dependency_overrides`.
- Copertura minima per ogni endpoint: caso positivo, 404, validazione 422, e per le categorie il 409.
- Obiettivo coverage ≥ 80% su `services/` e `api/`.

## Qualità del codice

- `ruff check .` e `ruff format .` (line-length 100, target `py311`).
- `mypy app` in modalità `strict = true` sui package `app.*`.
- Type hint ovunque; niente `Any` se evitabile.
- Docstring brevi sulle funzioni pubbliche dei service.

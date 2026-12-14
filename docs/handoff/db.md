# Database Handoff - Phase 1

## Stato

Fase 1 completata. Il repository non conteneva una struttura TodoApp o migrazioni esistenti, quindi sono stati creati i modelli, la prima revisione Alembic e il DDL init.

## Tabelle create

### `categories`

| Colonna | MySQL | NULL | Default |
|---|---|---|---|
| `id` | INT UNSIGNED AUTO_INCREMENT | NOT NULL | - |
| `name` | VARCHAR(50) | NOT NULL | - |
| `color` | CHAR(7) | NOT NULL | `'#6c757d'` |
| `created_at` | DATETIME | NOT NULL | CURRENT_TIMESTAMP |
| `updated_at` | DATETIME | NOT NULL | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

Vincolo: `uq_categories_name` su `name`.

### `todos`

| Colonna | MySQL | NULL | Default |
|---|---|---|---|
| `id` | INT UNSIGNED AUTO_INCREMENT | NOT NULL | - |
| `title` | VARCHAR(200) | NOT NULL | - |
| `description` | TEXT | NULL | - |
| `priority` | ENUM('low','medium','high') | NOT NULL | `'medium'` |
| `is_completed` | TINYINT(1) | NOT NULL | `0` |
| `due_date` | DATE | NULL | - |
| `completed_at` | DATETIME | NULL | - |
| `category_id` | INT UNSIGNED | NULL | - |
| `created_at` | DATETIME | NOT NULL | CURRENT_TIMESTAMP |
| `updated_at` | DATETIME | NOT NULL | CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

Vincolo: `fk_todos_category` da `category_id` verso `categories.id`, `ON DELETE SET NULL`, `ON UPDATE CASCADE`.

Indici: `ix_todos_category_id`; `ix_todos_is_completed_due_date` su (`is_completed`, `due_date`).

## Alembic

- Revision ID: `20261211_001`
- Revisione precedente: nessuna
- File: `backend/alembic/versions/20261211_001_create_categories_todos.py`

## File modificati

- `.claude/rules/database.md`
- `backend/app/db/base.py`
- `backend/app/db/__init__.py`
- `backend/app/models/category.py`
- `backend/app/models/todo.py`
- `backend/app/models/__init__.py`
- `backend/alembic/alembic.ini`
- `backend/alembic/env.py`
- `backend/alembic/versions/20261211_001_create_categories_todos.py`
- `database/init/01_schema.sql`
- `docs/handoff/db.md`

## Cosa deve fare backend-dev

- Aggiungere gli schemi Pydantic `Create`, `Update` e `Read` per `Category` e `Todo`.
- Per i JSON usare `camelCase`: in particolare mantenere il mapping tra il campo DB `is_completed` e il contratto API richiesto `completed`, con eventuale alias Pydantic.
- Implementare e validare `completed_at`: impostarlo quando `is_completed` passa a true e azzerarlo quando torna false, se richiesto dalla semantica CRUD.
- Gestire il vincolo univoco di `name`, i limiti lunghezza, il tipo ENUM di `priority` e la categoria opzionale.
- Nei servizi/API usare `ON DELETE SET NULL` come comportamento previsto quando si elimina una categoria.
- Aggiornare i test per tabelle, relazione, eliminazione categoria e valori di default.

## Verifica

La compilazione Python dei file DB è passata. La verifica Alembic completa non è stata eseguita perché il workspace non conteneva MySQL, `alembic` o un ambiente virtuale già configurato al momento della fase.

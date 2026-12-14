---
name: crud-entity
description: Crea una nuova entità CRUD end-to-end nella TodoApp (tabella MySQL, migrazione Alembic, modello SQLAlchemy, schemi Pydantic, repository, service, router FastAPI, test, modello/servizio/componenti Angular 14). Usala quando l'utente chiede di aggiungere una nuova entità, risorsa o tabella.
---

# Nuova entità CRUD end-to-end

Segui i passi **in ordine**. Riferimenti: `.claude/rules/database.md`, `.claude/rules/backend.md`, `.claude/rules/frontend.md`.

## 0. Raccogli i requisiti

Prima di scrivere codice, definisci (chiedi all'utente se non è chiaro):
- nome dell'entità (singolare, PascalCase) e nome della tabella (plurale, snake_case);
- campi: nome, tipo, nullabilità, default, lunghezza, unicità;
- relazioni con entità esistenti e comportamento `ON DELETE`;
- filtri e ordinamenti necessari nella lista.

Scrivi una tabella riassuntiva dei campi e usala come unica fonte per tutti i passi successivi.

## 1. Database

1. Aggiungi la tabella a `.claude/rules/database.md` (sezione Schema + DDL di riferimento).
2. Rispetta: `INT UNSIGNED` per PK/FK, `utf8mb4`, `created_at`/`updated_at`.

## 2. Backend

1. `app/models/<entity>.py` — modello ORM che eredita `TimestampMixin, Base`; registra l'import in `app/models/__init__.py`.
2. Genera la migrazione con la skill `db-migration`.
3. `app/schemas/<entity>.py` — `<Entity>Create`, `<Entity>Update` (tutti opzionali), `<Entity>Read` (da `CamelModel`).
4. `app/repositories/<entity>_repository.py` — `get`, `list` (con filtri/paginazione), `create`, `update`, `delete`.
5. `app/services/<entity>_service.py` — regole di business, solleva `NotFoundError`/`ConflictError`, gestisce il commit.
6. `app/api/v1/<entities>.py` — router con GET lista, GET dettaglio, POST (201), PUT, PATCH, DELETE (204); registralo in `app/api/v1/router.py`.
7. `tests/test_<entities>.py` — per ogni endpoint: successo, 404, 422 (e 409 se ci sono vincoli unique).

## 3. Frontend

1. `core/models/<entity>.model.ts` — interfacce `<Entity>`, `<Entity>Create`, `<Entity>Update` in camelCase, identiche agli schemi Pydantic.
2. `core/services/<entity>.service.ts` — un metodo per ogni endpoint + spec con `HttpClientTestingModule`.
3. `features/<entities>/` — modulo lazy-loaded con routing, pagina lista, form create/edit (Typed Reactive Forms), dialog di conferma per il delete.
4. Aggiungi la rotta in `app-routing.module.ts` e la voce nel menu di navigazione.

## 4. Verifica allineamento

Controlla campo per campo che coincidano: colonna SQL ↔ `Mapped[...]` ↔ campo Pydantic (alias camelCase) ↔ proprietà TypeScript. Tipi di riferimento:

| MySQL            | SQLAlchemy              | Pydantic        | TypeScript        |
|------------------|-------------------------|-----------------|-------------------|
| INT UNSIGNED     | `INTEGER(unsigned=True)`| `int`           | `number`          |
| VARCHAR(n)/TEXT  | `String(n)` / `Text`    | `str`           | `string`          |
| TINYINT(1)       | `Boolean`               | `bool`          | `boolean`         |
| DATE             | `Date`                  | `date`          | `string` (`YYYY-MM-DD`) |
| DATETIME         | `DateTime`              | `datetime`      | `string` (ISO)    |
| ENUM(...)        | `Enum(PyEnum)`          | `PyEnum`        | union di stringhe |
| colonna NULL     | `Optional[...]`         | `X \| None`     | `X \| null`       |

## 5. Chiusura

Esegui `pytest`, `ruff check .`, `npm run lint`, `npm test`. Riporta all'utente i file creati e l'esito dei test.

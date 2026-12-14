# TodoApp — Istruzioni di progetto

Applicativo **Todo** full-stack con funzionalità CRUD complete.

| Livello   | Tecnologia                                   | Versione        |
|-----------|----------------------------------------------|-----------------|
| Backend   | Python + FastAPI + SQLAlchemy 2.0 + Alembic  | Python **3.11.9** |
| Frontend  | Angular (NgModule, non standalone)           | Angular **14.x**  |
| Database  | MySQL                                        | **8.0**           |

Le linee guida dettagliate sono in `.claude/rules/` e Claude Code le carica da solo:

- `rules/database.md` → sempre caricato (è il contratto dello schema, serve a tutti);
- `rules/backend.md` → caricato quando si lavora su file in `backend/`;
- `rules/frontend.md` → caricato quando si lavora su file in `frontend/`.

## Struttura del repository

```
todoapp/
├── .claude/
│   ├── CLAUDE.md         # questo file
│   ├── rules/            # regole per area (database, backend, frontend)
│   ├── skills/           # procedure riutilizzabili (crud-entity, db-migration, run-checks)
│   └── agents/           # sottoagenti (db-architect, backend-dev, frontend-dev, code-reviewer)
├── backend/              # API FastAPI
├── frontend/             # SPA Angular 14
├── database/             # script SQL di init e seed
├── docs/
│   ├── handoff/          # riepiloghi che gli agenti si passano tra una fase e l'altra
│   ├── api-contract.md   # contratto API scritto da backend-dev, letto da frontend-dev
│   └── review.md         # ultimo report del code-reviewer
├── docker-compose.yml    # MySQL + backend + frontend
└── README.md
```

## Team di sottoagenti e flusso di lavoro

| Agente          | Si occupa di                                    | Modello |
|-----------------|-------------------------------------------------|---------|
| `db-architect`  | schema MySQL, migrazioni Alembic, modelli ORM   | opus    |
| `backend-dev`   | schemi Pydantic, servizi, API REST, test pytest | sonnet  |
| `frontend-dev`  | modelli TS, servizi HTTP, componenti Angular    | sonnet  |
| `code-reviewer` | revisione e test, **non modifica il codice**    | opus    |

Ordine delle fasi: **db-architect → backend-dev → frontend-dev → code-reviewer**.
Gli agenti non si parlano direttamente: il Claude principale fa da coordinatore e passa a ogni agente il riepilogo della fase precedente. I passaggi di consegne restano scritti in `docs/handoff/` e `docs/api-contract.md`.
Dopo ogni fase fermati, mostra il riepilogo all'utente e aspetta il suo OK.

## Dominio

L'app gestisce due entità:

- **Category** — raggruppa i todo (es. "Lavoro", "Casa").
- **Todo** — attività con titolo, descrizione, priorità, scadenza, stato di completamento e categoria opzionale.

Relazione: una `Category` ha molti `Todo`; un `Todo` appartiene ad al massimo una `Category` (`ON DELETE SET NULL`).

## Regola d'oro: allineamento modelli ↔ database

Ogni entità esiste in **quattro forme** che devono restare sempre allineate:

1. Tabella MySQL (`rules/database.md`, migrazione Alembic)
2. Modello ORM SQLAlchemy (`backend/app/models/`)
3. Schemi Pydantic (`backend/app/schemas/`) — `Create`, `Update`, `Read`
4. Interfacce/modelli TypeScript (`frontend/src/app/core/models/`)

Quando modifichi un campo in una di queste forme, **aggiorna tutte le altre nello stesso intervento** e genera una migrazione Alembic. Usa la skill `crud-entity` per nuove entità e `db-migration` per modifiche di schema.

## Convenzioni di naming

| Contesto              | Convenzione   | Esempio            |
|-----------------------|---------------|--------------------|
| Tabelle / colonne SQL | snake_case, tabelle al plurale | `todos.due_date` |
| Python (variabili, campi) | snake_case | `due_date`        |
| Classi Python         | PascalCase, singolare | `Todo`, `TodoCreate` |
| JSON delle API        | camelCase (alias Pydantic) | `dueDate`  |
| TypeScript            | camelCase per campi, PascalCase per tipi | `dueDate`, `Todo` |
| File Angular          | kebab-case    | `todo-list.component.ts` |

## Comandi principali

```bash
# Database
docker compose up -d mysql

# Backend
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
pytest

# Frontend
cd frontend
npm ci
npm start            # ng serve su http://localhost:4200 con proxy verso :8000
npm test
npm run lint
```

## Regole generali per Claude

- Rispetta **esattamente** le versioni indicate: niente sintassi Python 3.12+ (es. `type X = ...`), niente API Angular 15+ (es. `inject()` nei functional guard, standalone di default, control flow `@if`/`@for`, signals).
- Non introdurre nuove dipendenze senza motivarlo; se servono, aggiornale in `requirements.txt` o `package.json` con versione fissata.
- Ogni nuova funzionalità CRUD deve avere test backend (pytest) e almeno un test di servizio frontend.
- Non committare segreti: la configurazione passa da `.env` (c'è un `.env.example` versionato).
- Messaggi di commit in stile Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).
- Prima di dichiarare finito un task: backend `pytest` verde, frontend `npm run lint` e `npm test` verdi.

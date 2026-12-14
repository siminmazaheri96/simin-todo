---
name: db-migration
description: Crea, verifica e applica una migrazione Alembic sul database MySQL della TodoApp, mantenendo allineati modelli SQLAlchemy, schemi Pydantic, modelli TypeScript e database.md. Usala per ogni modifica di schema (nuova tabella, colonna, indice, vincolo).
---

# Migrazione database (Alembic + MySQL 8)

## Prerequisiti

- MySQL attivo (`docker compose up -d mysql`) e `.env` configurato.
- Virtualenv del backend attivo, da dentro `backend/`.
- Database allineato all'ultima revisione: `alembic current` deve coincidere con `alembic heads`. Se non coincide, esegui prima `alembic upgrade head`.

## Passi

1. **Modifica il modello ORM** in `app/models/` (mai il database a mano).
2. **Genera la revisione**:
   ```bash
   alembic revision --autogenerate -m "<verbo>_<oggetto>"   # es. add_due_time_to_todos
   ```
3. **Rivedi il file generato** in `alembic/versions/` — l'autogenerate non è affidabile su:
   - modifiche ai valori di un `ENUM` (va scritto a mano con `op.alter_column(..., type_=...)`);
   - rinomina di colonne (viene vista come drop + add: sostituisci con `op.alter_column(..., new_column_name=...)` per non perdere dati);
   - `server_default` e `onupdate` di MySQL;
   - nomi di indici e vincoli: usa quelli definiti in `database.md`.
4. **Verifica `downgrade()`**: deve annullare esattamente `upgrade()`.
5. **Colonne NOT NULL su tabelle con dati**: aggiungi prima la colonna nullable o con `server_default`, popola i dati, poi rendila NOT NULL.
6. **Applica e testa il ciclo completo**:
   ```bash
   alembic upgrade head
   alembic downgrade -1
   alembic upgrade head
   ```
7. **Allinea il resto del codice** nello stesso intervento:
   - schemi Pydantic in `app/schemas/`;
   - interfacce TypeScript in `frontend/src/app/core/models/`;
   - form e validatori Angular se il campo è modificabile dall'utente;
   - `.claude/rules/database.md` (tabella colonne + DDL).
8. **Esegui i test** (`pytest`) e riporta all'utente l'ID della revisione creata.

## Regole

- Una migrazione = una modifica logica. Non accorpare cambiamenti non correlati.
- Mai modificare una migrazione già applicata su un ambiente condiviso: crea una nuova revisione.
- Mai cancellare dati in una migrazione senza conferma esplicita dell'utente.

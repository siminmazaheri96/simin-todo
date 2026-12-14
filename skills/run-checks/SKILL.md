---
name: run-checks
description: Esegue tutti i controlli di qualità della TodoApp (lint, type check e test di backend Python e frontend Angular) e riassume l'esito. Usala prima di un commit, dopo una modifica importante o quando l'utente chiede di verificare che tutto funzioni.
---

# Controlli di qualità completi

Esegui i comandi nell'ordine indicato. Se uno fallisce, continua comunque con gli altri e raccogli tutti gli errori prima di proporre correzioni.

## Backend (da `backend/`, virtualenv attivo)

```bash
python --version            # deve essere 3.11.9
ruff check .
ruff format --check .
mypy app
pytest --cov=app --cov-report=term-missing
```

Il DB di test `todoapp_test` deve essere raggiungibile: se `pytest` fallisce per errori di connessione, avvia MySQL con `docker compose up -d mysql` e riprova.

## Frontend (da `frontend/`)

```bash
node --version              # 16.x
npm run lint
npm test -- --watch=false --browsers=ChromeHeadless
npm run build
```

## Coerenza modelli

Controllo rapido manuale: per ogni entità confronta i campi in
`backend/app/models/`, `backend/app/schemas/` e `frontend/src/app/core/models/`
e segnala eventuali disallineamenti (campo mancante, tipo diverso, nullabilità diversa).

## Report

Restituisci all'utente una tabella sintetica:

| Controllo          | Esito | Note |
|--------------------|-------|------|
| ruff               | ✅/❌ |      |
| mypy               | ✅/❌ |      |
| pytest (+coverage) | ✅/❌ | % coverage |
| ng lint            | ✅/❌ |      |
| ng test            | ✅/❌ |      |
| ng build           | ✅/❌ |      |
| Coerenza modelli   | ✅/❌ |      |

Poi elenca gli errori trovati con file e riga, e proponi le correzioni senza applicarle finché l'utente non conferma.

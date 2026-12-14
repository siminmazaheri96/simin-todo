# Database — MySQL 8.0

## Configurazione

- Engine: **InnoDB**
- Charset: **utf8mb4**, collation **utf8mb4_unicode_ci**
- Fuso orario: tutte le date/ore salvate in **UTC**
- Nome database: `todoapp` (test: `todoapp_test`)
- Utente applicativo: `todoapp_user` con privilegi solo sul proprio schema

Variabili d'ambiente (in `.env`, vedi `.env.example`):

```
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=todoapp
MYSQL_USER=todoapp_user
MYSQL_PASSWORD=change_me
MYSQL_ROOT_PASSWORD=change_me_root
```

## Schema

### Tabella `categories`

| Colonna      | Tipo            | Vincoli                                   |
|--------------|-----------------|-------------------------------------------|
| `id`         | INT UNSIGNED    | PK, AUTO_INCREMENT                         |
| `name`       | VARCHAR(50)     | NOT NULL, UNIQUE                           |
| `color`      | CHAR(7)         | NOT NULL, DEFAULT `'#6c757d'` (hex `#RRGGBB`) |
| `created_at` | DATETIME        | NOT NULL, DEFAULT CURRENT_TIMESTAMP        |
| `updated_at` | DATETIME        | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

### Tabella `todos`

| Colonna        | Tipo                              | Vincoli                                  |
|----------------|-----------------------------------|------------------------------------------|
| `id`           | INT UNSIGNED                      | PK, AUTO_INCREMENT                        |
| `title`        | VARCHAR(200)                      | NOT NULL                                  |
| `description`  | TEXT                              | NULL                                      |
| `priority`     | ENUM('low','medium','high')       | NOT NULL, DEFAULT `'medium'`              |
| `is_completed` | TINYINT(1)                        | NOT NULL, DEFAULT 0                       |
| `due_date`     | DATE                              | NULL                                      |
| `completed_at` | DATETIME                          | NULL — valorizzato quando `is_completed` passa a 1 |
| `category_id`  | INT UNSIGNED                      | NULL, FK → `categories.id` ON DELETE SET NULL |
| `created_at`   | DATETIME                          | NOT NULL, DEFAULT CURRENT_TIMESTAMP       |
| `updated_at`   | DATETIME                          | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP |

Indici:
- `ix_todos_category_id` su `category_id`
- `ix_todos_is_completed_due_date` su (`is_completed`, `due_date`) — per i filtri più comuni

## DDL di riferimento

Lo schema ufficiale è gestito da **Alembic** (`backend/alembic/versions/`). Questo DDL è solo documentazione e base per `database/init/01_schema.sql` (usato da Docker al primo avvio):

```sql
CREATE DATABASE IF NOT EXISTS todoapp
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE todoapp;

CREATE TABLE categories (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name        VARCHAR(50)  NOT NULL,
  color       CHAR(7)      NOT NULL DEFAULT '#6c757d',
  created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE todos (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title         VARCHAR(200) NOT NULL,
  description   TEXT NULL,
  priority      ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
  is_completed  TINYINT(1)   NOT NULL DEFAULT 0,
  due_date      DATE NULL,
  completed_at  DATETIME NULL,
  category_id   INT UNSIGNED NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY ix_todos_category_id (category_id),
  KEY ix_todos_is_completed_due_date (is_completed, due_date),
  CONSTRAINT fk_todos_category FOREIGN KEY (category_id)
    REFERENCES categories (id) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## Seed

`database/init/02_seed.sql` inserisce dati di esempio (3 categorie, ~10 todo) **solo** per l'ambiente di sviluppo. Mai eseguirlo in produzione.

## Docker Compose (servizio MySQL)

```yaml
mysql:
  image: mysql:8.0
  environment:
    MYSQL_DATABASE: ${MYSQL_DATABASE}
    MYSQL_USER: ${MYSQL_USER}
    MYSQL_PASSWORD: ${MYSQL_PASSWORD}
    MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
  command: --character-set-server=utf8mb4 --collation-server=utf8mb4_unicode_ci --default-time-zone=+00:00
  ports: ["3306:3306"]
  volumes:
    - mysql_data:/var/lib/mysql
    - ./database/init:/docker-entrypoint-initdb.d:ro
  healthcheck:
    test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
    interval: 10s
    retries: 5
```

## Regole

- Ogni modifica di schema passa da una **migrazione Alembic** (skill `db-migration`), mai da `ALTER TABLE` manuali.
- Dopo una migrazione, aggiorna questo file (tabelle + DDL) nello stesso commit.
- Niente cancellazioni a cascata sui todo: l'eliminazione di una categoria **scollega** i todo (`SET NULL`), non li elimina.
- Query sempre parametrizzate tramite SQLAlchemy: mai concatenare stringhe SQL.

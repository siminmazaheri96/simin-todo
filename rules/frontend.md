---
paths:
  - "frontend/**"
---

# Frontend — Angular 14

## Stack e versioni

| Pacchetto            | Versione   |
|----------------------|------------|
| Node.js              | 16.x LTS (≥ 16.10) |
| @angular/* e CLI     | `~14.2.0`  |
| TypeScript           | `~4.8.0`   |
| RxJS                 | `~7.5.0`   |
| zone.js              | `~0.11.4`  |
| Angular Material     | `~14.2.0`  |
| ESLint               | `@angular-eslint` `~14.x` |

Vincoli dovuti alla versione 14 — **non usare**:
- standalone components come default (in v14 sono solo developer preview): l'app usa **NgModule**;
- `inject()` dentro functional guard/resolver, `provideHttpClient()`, `provideRouter()`;
- signals, control flow `@if` / `@for` / `@defer`, `DestroyRef`, `takeUntilDestroyed`.

Da usare (disponibili in v14): **Typed Reactive Forms** (`FormGroup<...>`, `NonNullableFormBuilder`), `title` nelle route.

## Struttura delle cartelle

```
frontend/src/app/
├── core/                          # singleton, importato una sola volta in AppModule
│   ├── core.module.ts
│   ├── models/                    # interfacce che rispecchiano i DTO del backend
│   │   ├── category.model.ts
│   │   ├── todo.model.ts
│   │   └── page.model.ts
│   ├── services/
│   │   ├── category.service.ts
│   │   ├── todo.service.ts
│   │   └── notification.service.ts   # wrapper MatSnackBar
│   └── interceptors/
│       └── http-error.interceptor.ts
├── shared/                        # componenti/pipe riutilizzabili
│   ├── shared.module.ts
│   ├── components/confirm-dialog/
│   └── pipes/priority-label.pipe.ts
├── features/
│   ├── todos/                     # lazy-loaded
│   │   ├── todos.module.ts
│   │   ├── todos-routing.module.ts
│   │   ├── pages/todo-list/
│   │   ├── pages/todo-detail/
│   │   └── components/
│   │       ├── todo-form/         # usato sia per create che per edit
│   │       ├── todo-item/
│   │       └── todo-filters/
│   └── categories/                # lazy-loaded
│       ├── categories.module.ts
│       ├── categories-routing.module.ts
│       ├── pages/category-list/
│       └── components/category-form/
├── app-routing.module.ts
├── app.component.ts
└── app.module.ts
environments/
├── environment.ts                 # apiUrl: '/api/v1'
└── environment.prod.ts
```

## Modelli TypeScript (devono rispecchiare gli schemi `Read`/`Create`/`Update` del backend)

```ts
// core/models/category.model.ts
export interface Category {
  id: number;
  name: string;
  color: string;          // '#RRGGBB'
  todoCount?: number;
  createdAt: string;      // ISO 8601 (UTC)
  updatedAt: string;
}

export type CategoryCreate = Pick<Category, 'name' | 'color'>;
export type CategoryUpdate = CategoryCreate;
```

```ts
// core/models/todo.model.ts
import { Category } from './category.model';

export type Priority = 'low' | 'medium' | 'high';

export interface Todo {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  isCompleted: boolean;
  dueDate: string | null;      // 'YYYY-MM-DD'
  completedAt: string | null;
  categoryId: number | null;
  category: Category | null;
  createdAt: string;
  updatedAt: string;
}

export interface TodoCreate {
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: string | null;
  categoryId?: number | null;
}

export type TodoUpdate = Partial<TodoCreate & { isCompleted: boolean }>;

export interface TodoFilters {
  page?: number;
  size?: number;
  search?: string;
  isCompleted?: boolean;
  priority?: Priority;
  categoryId?: number;
  dueBefore?: string;
  sort?: string;
}
```

```ts
// core/models/page.model.ts
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}
```

## Servizi HTTP

Un servizio per entità, con un metodo per ogni endpoint del backend. Esempio:

```ts
@Injectable({ providedIn: 'root' })
export class TodoService {
  private readonly baseUrl = `${environment.apiUrl}/todos`;

  constructor(private http: HttpClient) {}

  getAll(filters: TodoFilters = {}): Observable<Page<Todo>> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    });
    return this.http.get<Page<Todo>>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Todo> { return this.http.get<Todo>(`${this.baseUrl}/${id}`); }
  create(dto: TodoCreate): Observable<Todo> { return this.http.post<Todo>(this.baseUrl, dto); }
  update(id: number, dto: TodoUpdate): Observable<Todo> { return this.http.patch<Todo>(`${this.baseUrl}/${id}`, dto); }
  toggle(id: number): Observable<Todo> { return this.http.patch<Todo>(`${this.baseUrl}/${id}/toggle`, {}); }
  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/${id}`); }
}
```

## Routing

```ts
const routes: Routes = [
  { path: '', redirectTo: 'todos', pathMatch: 'full' },
  { path: 'todos', loadChildren: () => import('./features/todos/todos.module').then(m => m.TodosModule), title: 'Todo' },
  { path: 'categories', loadChildren: () => import('./features/categories/categories.module').then(m => m.CategoriesModule), title: 'Categorie' },
  { path: '**', redirectTo: 'todos' },
];
```

Rotte della feature todos: `''` (lista), `new` (form creazione), `:id` (dettaglio), `:id/edit` (form modifica).

## Funzionalità UI richieste

- **Lista todo**: tabella o card con paginazione (`MatPaginator`), filtri (ricerca con `debounceTime(300)`, stato, priorità, categoria), ordinamento, checkbox per il toggle rapido.
- **Form todo** (create/edit, stesso componente): Typed Reactive Form, validatori allineati al backend (`title` required, maxLength 200), select categoria, datepicker per la scadenza.
- **Eliminazione**: sempre con `ConfirmDialogComponent`.
- **Categorie**: lista con conteggio todo, form inline con color picker, eliminazione con avviso che i todo verranno scollegati.
- Feedback: `MatSnackBar` per successi/errori, spinner durante il caricamento, stato vuoto quando non ci sono elementi.

## Convenzioni

- Componenti di pagina ("smart") gestiscono dati e servizi; componenti in `components/` sono "presentational" con `@Input()`/`@Output()` e `ChangeDetectionStrategy.OnPush`.
- Preferisci la pipe `async` alle sottoscrizioni manuali. Se serve `subscribe`, chiudi con `takeUntil(this.destroy$)` + `ngOnDestroy`.
- Nessuna chiamata HTTP nei componenti: solo tramite servizi in `core/services`.
- Errori HTTP gestiti centralmente da `HttpErrorInterceptor` (mostra `detail` del backend in uno snackbar); i componenti gestiscono solo i casi specifici.
- `strict: true` in `tsconfig.json`, niente `any`.
- Stili in SCSS; un tema Angular Material personalizzato in `styles.scss`.

## Proxy di sviluppo

`proxy.conf.json` (referenziato in `angular.json` → `serve.options.proxyConfig`):

```json
{
  "/api": { "target": "http://localhost:8000", "secure": false, "changeOrigin": true }
}
```

## Test e lint

- Unit test con **Karma + Jasmine** (default Angular 14).
- Per ogni servizio: test con `HttpClientTestingModule` che verifica URL, metodo e parametri di ogni chiamata.
- Per i form: test dei validatori e dell'emissione dei valori corretti.
- `npm run lint` (`ng lint` con `@angular-eslint`) deve passare senza errori.

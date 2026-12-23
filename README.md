# Clean Architecture Node Todo

[![CI](https://github.com/gabrielmdss/clean-architecture-node-todo/actions/workflows/ci.yml/badge.svg)](https://github.com/gabrielmdss/clean-architecture-node-todo/actions/workflows/ci.yml)

A small to-do REST API built with **Node.js, TypeScript, Fastify and MongoDB**. It follows **Clean Architecture**.

> **Honest disclaimer:** this architecture is overkill for a CRUD this size. A to-do API could live in a single file with a few route handlers. I built it this way on purpose, to show how I organize code, isolate business rules and keep dependencies pointing inward. That matters once a project grows past a handful of endpoints.

---

## Layers

```mermaid
flowchart TB
    subgraph main["main (composition root)"]
        server["server.ts<br/>bootstrap"]
        app["app.ts<br/>Fastify setup"]
        container["container.ts<br/>manual DI"]
        env["config/env.ts<br/>zod-validated env"]
    end

    subgraph infra["infra (adapters)"]
        http["http<br/>TaskController · routes · errorHandler"]
        mongo["database/mongo<br/>MongoTaskRepository · connection"]
    end

    subgraph application["application"]
        usecases["use-cases<br/>CreateTask · ListTasks · CompleteTask · DeleteTask"]
        mapper["mappers<br/>TaskMapper → TaskDTO"]
    end

    subgraph domain["domain (no dependencies)"]
        entity["entities<br/>Task"]
        repo["repositories<br/>TaskRepository (interface)"]
        errors["errors<br/>DomainError · TaskNotFoundError"]
    end

    main --> infra
    main --> application
    http --> usecases
    mongo -. implements .-> repo
    usecases --> entity
    usecases --> repo
    usecases --> errors
    mapper --> entity
```

**The dependency rule:** arrows only point inward. `domain` imports nothing from the other layers. `application` depends only on `domain`. `infra` adapts the outside world (HTTP, MongoDB) to the inner layers. `main` is the only place that knows about every layer, and it wires them together.

```
src/
├── domain/         # Entities, repository contracts, domain errors
├── application/    # Use cases and DTO mappers
├── infra/          # Fastify controllers/routes, Mongo repository
└── main/           # Env config, DI container, app and server bootstrap
tests/
├── doubles/        # InMemoryTaskRepository
└── unit/           # Entity and use-case tests
```

---

## Running it

**Requirements:** Node.js 20.6+ (for `--env-file`), Docker (or a running MongoDB instance).

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env

# 3. Start MongoDB
docker compose up -d

# 4. Run in development mode (watch)
npm run dev
```

The API listens on `http://localhost:3333` by default.

| Variable    | Description               | Default |
| ----------- | ------------------------- | ------- |
| `MONGO_URL` | MongoDB connection string | none    |
| `MONGO_DB`  | Database name             | none    |
| `PORT`      | HTTP port                 | `3333`  |

Other scripts:

```bash
npm test        # unit tests (Vitest)
npm run build   # compile to dist/
npm start       # run the compiled build
```

### Endpoints

| Method   | Route                 | Body                  | Success          |
| -------- | --------------------- | --------------------- | ---------------- |
| `POST`   | `/tasks`              | `{ "title": string }` | `201` + task     |
| `GET`    | `/tasks`              | none                  | `200` + task[]   |
| `PATCH`  | `/tasks/:id/complete` | none                  | `200` + task     |
| `DELETE` | `/tasks/:id`          | none                  | `204`            |

```bash
curl -X POST http://localhost:3333/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Write the README"}'
```

Error responses:

| Status | When                                                                  |
| ------ | --------------------------------------------------------------------- |
| `400`  | Invalid input (zod validation: missing title, non-UUID id…)          |
| `404`  | `TaskNotFoundError`                                                   |
| `422`  | Any other business rule violation (`DomainError`), e.g. task already completed |
| `500`  | Unexpected errors (logged, generic message returned)                  |

### API docs

Interactive Swagger UI at `http://localhost:3333/docs` (OpenAPI spec at `/docs/json`), generated from the same Zod schemas that validate requests.

---

## Technical decisions

- **Rich domain entity.** `Task` has a private constructor and two factories. `create()` validates input and generates the id. `restore()` rebuilds a task from persistence without validating it again. State only changes through methods such as `complete()` and `rename()`, so an invalid `Task` can't exist.
- **The domain owns the repository contract.** `TaskRepository` is an interface in `domain/` and `MongoTaskRepository` implements it in `infra/`. This is dependency inversion: use cases never import `mongodb`.
- **One class per use case.** Each use case has a single `execute()` method and receives its dependencies through the constructor. That keeps the use cases small, explicit and easy to test.
- **DTOs at the application boundary.** Use cases return a `TaskDTO` built by `TaskMapper`, never the entity itself. HTTP clients can't depend on the entity's internals.
- **An error hierarchy instead of status codes in the domain.** The domain throws `DomainError` subclasses. A single Fastify `errorHandler` in `infra/http` maps them to HTTP status codes. The domain knows nothing about HTTP.
- **Two kinds of validation.** Zod checks the shape of the input at the edge (the route schemas). Business rules, such as a title needing at least 3 characters, live in the entity. They answer different questions and change for different reasons.
- **Manual dependency injection.** `container.ts` wires everything by hand. With this few classes, a DI framework (tsyringe, InversifyJS) would add decorators and magic without any real benefit.
- **Env validated at startup.** `config/env.ts` parses `process.env` with zod, so a bad configuration makes the app fail at boot instead of at the first request.
- **The app is built separately from the server.** `buildApp(db)` returns a configured Fastify instance and doesn't listen on a port. That makes it ready for HTTP tests with `app.inject()`.
- **Upsert-based `save()`.** A single `save()` covers both create and update. This keeps the repository interface minimal.
- **App-generated UUIDs.** Ids come from `crypto.randomUUID()` in the domain, not from MongoDB's `ObjectId`. The entity has its identity before it is persisted, and the domain stays database-agnostic.

---

## Trade-offs

| Decision | Benefit | Cost |
| --- | --- | --- |
| Clean Architecture for a CRUD | Testable, swappable infrastructure; it shows the pattern | **Overkill here.** It means about 20 files for 4 endpoints, plus extra indirection and boilerplate. A simple Fastify + Mongo app would do the same job in a fraction of the code. |
| Repository interface + in-memory double | Use cases are unit-tested with no database, and the tests run fast | The double can drift from the real Mongo behavior. Integration tests against Mongo are still needed to catch that. |
| Entity ↔ document ↔ DTO mapping | Each layer has its own model, so persistence or the API can change on its own | The same four fields are written three times. |
| `DeleteTask` calls `findById` before deleting | Returns a clear `404` | Costs two database round-trips instead of one. `deleteOne` with `deletedCount` would do it in a single call. |
| Upsert `save()` | Simple interface | It can't tell "create" from "update", so it can't enforce, for example, that a create never overwrites an existing task. |
| Manual DI | No magic, and the wiring is easy to read | It has to be updated by hand as the number of use cases grows. |
| `restore()` skips validation | Old data stays loadable even if the rules get stricter later | Corrupt data in the database can enter the domain without being noticed. |

### What I would add next

- Integration tests for `MongoTaskRepository` (Testcontainers) and HTTP tests through `buildApp().inject()`
- Graceful shutdown that closes the Mongo client when the process gets `SIGTERM`
- Pagination for `GET /tasks`
- A `Dockerfile` for the API itself
- CI that runs lint, tests and the build

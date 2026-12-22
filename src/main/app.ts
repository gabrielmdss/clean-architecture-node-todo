import Fastify from "fastify";
import { Db } from "mongodb";
import { makeTaskController } from "./container";
import { taskRoutes } from "../infra/http/routes/task.routes";
import { errorHandler } from "../infra/http/errorHandler";

export function buildApp(db: Db) {
    const app = Fastify({ logger: true });
    app.setErrorHandler(errorHandler);
    app.register(taskRoutes(makeTaskController(db)));
    return app
}
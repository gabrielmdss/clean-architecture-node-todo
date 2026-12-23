import Fastify from "fastify";
import { Db } from "mongodb";
import { makeTaskController } from "./container";
import { taskRoutes } from "../infra/http/routes/task.routes";
import { errorHandler } from "../infra/http/errorHandler";

export function buildApp(db: Db, options: { logger?: boolean } = {}) {
    const app = Fastify({ logger: options.logger });
    app.setErrorHandler(errorHandler);
    app.register(taskRoutes(makeTaskController(db)));
    return app
}
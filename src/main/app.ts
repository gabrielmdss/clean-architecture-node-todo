import Fastify from "fastify";
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { Db } from "mongodb";
import { makeTaskController } from "./container";
import { taskRoutes } from "../infra/http/routes/task.routes";
import { errorHandler } from "../infra/http/errorHandler";
import { jsonSchemaTransform, jsonSchemaTransformObject, serializerCompiler, validatorCompiler } from "fastify-type-provider-zod";

export function buildApp(db: Db, options: { logger?: boolean } = {}) {
    const app = Fastify({ logger: options.logger ?? true });
    app.setValidatorCompiler(validatorCompiler);
    app.setSerializerCompiler(serializerCompiler);
    app.setErrorHandler(errorHandler);

    app.register(swagger, {
        openapi: {
            info: {
                title: 'Clean Architecture Node Todo',
                description: 'To-do REST API built with Clean Architecture',
                version: '1.0.0'
            },
        },
        transform: jsonSchemaTransform,
        transformObject: jsonSchemaTransformObject
    });

    app.register(swaggerUi, { routePrefix: '/docs'})

    app.register(taskRoutes(makeTaskController(db)));
    return app
}
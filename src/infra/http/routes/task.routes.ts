import { FastifyInstance } from "fastify";
import { TaskController } from "../controllers/TaskController";

export function taskRoutes(controller: TaskController) {
    return async (app: FastifyInstance) => {
        app.post('/tasks', controller.create)
        app.get('/tasks', controller.list)
        app.patch('/tasks/:id/complete', controller.complete)
        app.delete('/tasks/:id', controller.delete)
    };
};
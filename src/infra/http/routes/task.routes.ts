import { FastifyInstance } from "fastify";
import { TaskController } from "../controllers/TaskController";
import { createTaskBodySchema, errorSchema, taskIdParamsSchema, taskSchema } from "../schemas/task.schemas";
import z from "zod";

export function taskRoutes(controller: TaskController) {
    return async (app: FastifyInstance) => {
        app.post('/tasks', {
            schema: {
                tags: ['Tasks'],
                summary: 'Create a task',
                body: createTaskBodySchema,
                response: { 201: taskSchema, 400: errorSchema, 422: errorSchema },
            },
        }, controller.create)
        app.get('/tasks', {
            schema: {
                tags: ['Tasks'],
                summary: 'List all tasks, newest first',
                response: { 200: z.array(taskSchema) },
            },
        }, controller.list)
        app.patch('/tasks/:id/complete', {
            schema: {
                tags: ['Tasks'],
                summary: 'Mark a task as completed',
                params: taskIdParamsSchema,
                response: { 200: taskSchema, 400: errorSchema, 404: errorSchema, 422: errorSchema }
            }
        }, controller.complete)
        app.delete('/tasks/:id', {
            schema: {
                tags: ['Tasks'],
                summary: 'Delete a task',
                params: taskIdParamsSchema,
                response: { 204: z.null().describe('Task deleted'), 400: errorSchema, 404: errorSchema },
            }
        }, controller.delete)
    };
};
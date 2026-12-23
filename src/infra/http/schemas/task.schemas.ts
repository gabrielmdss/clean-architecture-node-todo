import { title } from 'node:process';
import { z } from 'zod'

export const taskSchema = z.object({
    id: z.uuid(),
    title: z.string(),
    completed: z.boolean(),
    createdAt: z.date(),
}).meta({ id: 'Task' });

export const createTaskBodySchema = z.object({
    title: z.string().min(1).max(100).describe('Task title (min 3 chars after trim)'),
});

export const taskIdParamsSchema = z.object({
    id: z.uuid().describe('Task id (UUID)'),
});

export const errorSchema = z.object({
    message: z.string(),
    issues: z.array(z.unknown()).optional(),
})
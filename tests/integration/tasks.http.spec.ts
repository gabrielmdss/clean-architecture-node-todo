import { describe, it, expect, beforeAll, beforeEach, afterAll } from "vitest";
import { FastifyInstance } from "fastify";
import { Db, MongoClient } from "mongodb";
import { buildApp } from '../../src/main/app';

const MONGO_URL = process.env.MONGO_URL ?? 'mongodb://localhost:27017'

describe('Tasks HTTP (integration)', () => {
    let client: MongoClient
    let db: Db
    let app: FastifyInstance

    beforeAll(async () => {
        client = new MongoClient(MONGO_URL)
        await client.connect()
        db = client.db('todo_test')
        app = buildApp(db, { logger: false })
        await app.ready()
    });

    beforeEach(async () => {
        await db.collection('tasks').deleteMany({})
    });

    afterAll(async () => {
        await app.close()
        await client.close()
    });

    async function createTask(title = 'Integration task') {
        const res = await app.inject({ method: 'POST', url: '/tasks', payload: { title } })
        return res.json()
    };

    describe('POST /tasks', () => {
        it('creates a task and returns 201', async () => {
            const res = await app.inject({ method: 'POST', url: '/tasks', payload: { title: '  Buy coffee  ' } })

            expect(res.statusCode).toBe(201);
            const body = res.json();
            expect(body).toMatchObject({ title: 'Buy coffee', completed: false });
            expect(body.id).toEqual(expect.any(String));
            expect(body).not.toHaveProperty('_title');

            const saved = await db.collection('tasks').findOne({ _id: body.id } as any);
            expect(saved?.title).toBe('Buy coffee');
        });

        it('returns 400 when title is missing', async () => {
            const res = await app.inject({ method: 'POST', url: '/tasks', payload: {} })
            expect(res.statusCode).toBe(400);
        });

        it('returns 422 when title breaks the business rule', async () => {
            const res = await app.inject({ method: 'POST', url: '/tasks', payload: { title: 'ab' } });
            expect(res.statusCode).toBe(422);
            expect(res.json().message).toBe('Title must have at least 3 characters');
        });
    });

    describe('GET /tasks', () => {
        it('returns an empty list', async () => {
            const res = await app.inject({ method: 'GET', url: '/tasks' })
            expect(res.statusCode).toBe(200);
            expect(res.json()).toEqual([]);
        });

        it('returns saved tasks, newest first', async () => {
            await createTask('First task')
            await createTask('Second task')

            const res = await app.inject({ method: 'GET', url: '/tasks' })

            expect(res.statusCode).toBe(200);
            expect(res.json().map((t: { title: string }) => t.title)).toEqual(['Second task', 'First task'])

        })
    })

    describe('PATCH /tasks/:id/complete', () => {
        it('completes a task', async () => {
            const task = await createTask();
            const res = await app.inject({ method: 'PATCH', url: `/tasks/${task.id}/complete` });

            expect(res.statusCode).toBe(200);
            expect(res.json().completed).toBe(true)
        });

        it('returns 422 when the task is already completed', async () => {
            const task = await createTask()
            await app.inject({ method: 'PATCH', url: `/tasks/${task.id}/complete` })

            const res = await app.inject({ method: 'PATCH', url: `/tasks/${task.id}/complete` })
            expect(res.statusCode).toBe(422);
        });

        it('returns 404 for an unknown id', async () => {
            const rest = await app.inject({ method: 'PATCH', url: `/tasks/${crypto.randomUUID()}/complete` });
            expect(rest.statusCode).toBe(404);
        });

        it('returns 400 for an invalid id', async () => {
            const res = await app.inject({ method: 'PATCH', url: '/tasks/123/complete' });
            expect(res.statusCode).toBe(400)
        });
    });

    describe('DELETE /tasks/:id', () => {
        it('deletes a task and returns 204', async () => {
            const task = await createTask();
            const res = await app.inject({ method: 'DELETE', url: `/tasks/${task.id}` });

            expect(res.statusCode).toBe(204);
            expect(await db.collection('tasks').countDocuments()).toBe(0);
        });

        it('returns 404 for an unknown id', async () => {
            const res = await app.inject({ method: 'DELETE', url: `/tasks/${crypto.randomUUID()}` });
            expect(res.statusCode).toBe(404)
        })
    })
})
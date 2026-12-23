import { describe, it, expect, beforeAll,beforeEach, afterAll } from "vitest";
import { Db, MongoClient } from 'mongodb';
import { MongoTaskRepository } from "../../src/infra/database/mongo/MongoTaskRepository";
import { Task } from '../../src/domain/entities/Task';

const MONGO_URL = process.env.MONGO_URL ?? 'mongodb://localhost:27017';

describe('MongoTaskRepository (integration)', () => {
    let client: MongoClient;
    let db: Db;
    let sut: MongoTaskRepository;

    beforeAll(async () => {
        client = new MongoClient(MONGO_URL);
        await client.connect();
        db = client.db('todo_test_repository')
        sut = new MongoTaskRepository(db);
    });

    beforeEach(async () => {
        await db.collection('tasks').deleteMany({})
    })

    afterAll(async () => {
        await client.close()
    })

    it('saves and finds a task by id, restoring a domain entity', async () => {
        const task = Task.create('Persist me')
        await sut.save(task)

        const found = await sut.findById(task.id)

        expect(found).toBeInstanceOf(Task)
        expect(found?.id).toBe(task.id)
        expect(found?.title).toBe('Persist me')
        expect(found?.completed).toBe(false)
        expect(found?.createdAt).toEqual(task.createdAt)
    })

    it('returns null when the task does not exist', async () => {
        expect(await sut.findById(crypto.randomUUID())).toBeNull()
    })

    it('updates an existing task instead of duplicating it (upsert)', async () => {
        const task = Task.create('Original title')
        await sut.save(task)

        task.rename('Renamed title')
        task.complete()
        await sut.save(task)

        expect(await db.collection('tasks').countDocuments()).toBe(1)
        const found = await sut.findById(task.id)
        expect(found?.title).toBe('Renamed title')
        expect(found?.completed).toBe(true)
    })

    it('lists tasks newest first', async () => {
        const older = Task.restore({ id: crypto.randomUUID(), title: 'Older', completed: false, createdAt: new Date('2026-01-01') })
        const newer = Task.restore({ id: crypto.randomUUID(), title: 'Newer', completed: false, createdAt: new Date('2026-02-01') })
        await sut.save(older)
        await sut.save(newer)

        const tasks = await sut.findAll()

        expect(tasks.map(t => t.title)).toEqual(['Newer', 'Older'])
    })

    it('deletes only the given task', async () => {
        const keep = Task.create('Keep me')
        const remove = Task.create('Remove me')
        await sut.save(keep)
        await sut.save(remove)

        await sut.delete(remove.id)

        const tasks = await sut.findAll()
        expect(tasks).toHaveLength(1)
        expect(tasks[0].id).toBe(keep.id)
    })

    it('stores the domain id as the document _id', async () => {
        const task = Task.create('Check document shape')
        await sut.save(task)

        const doc = await db.collection('tasks').findOne({ _id: task.id } as any)
        expect(doc).not.toBeNull()
        expect(doc).not.toHaveProperty('id')
    })
})
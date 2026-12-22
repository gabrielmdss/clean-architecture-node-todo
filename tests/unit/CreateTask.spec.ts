import { describe, it, expect, beforeEach } from 'vitest'
import { CreateTask } from '../../src/application/use-cases/CreateTask';
import { InMemoryTaskRepository } from '../doubles/InMemoryTaskRepository';

describe('CreateTask', () => {
    let repository: InMemoryTaskRepository;
    let sut: CreateTask

    beforeEach(() => {
        repository = new InMemoryTaskRepository();
        sut = new CreateTask(repository);
    });

    it('creates a pending task and persists it', async () => {
        const output = await sut.execute({ title: 'Study Clean Architecture' });

        expect(output.id).toBeDefined();
        expect(output.completed).toBe(false);
        expect(repository.items).toHaveLength(1);
    });

    it('trims the title', async () => {
        const output = await sut.execute({ title: '   Buy Coffee    ' });
        expect(output.title).toBe('Buy Coffee')
    });

    it('rejects a title shorter than 3 characters', async () => {
        await expect(sut.execute({ title: 'ab' })).rejects.toThrow();
        expect(repository.items).toHaveLength(0);
    })
})
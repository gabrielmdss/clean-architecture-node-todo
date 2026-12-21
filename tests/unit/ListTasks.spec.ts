import { describe, it, expect, beforeEach } from 'vitest'
import { InMemoryTaskRepository } from '../doubles/InMemoryTaskRepository';
import { ListTasks } from '../../src/application/use-cases/ListTasks';
import { Task } from '../../src/domain/entities/Task';

describe('ListTasks', () => {
    let repository: InMemoryTaskRepository;
    let sut: ListTasks;

    beforeEach(() => {
        repository = new InMemoryTaskRepository();
        sut = new ListTasks(repository);
    });

    it('returns an empty list when there are no tasks', async () => {
        const output = await sut.execute()
        expect(output).toEqual([])
    })

    it('returns all saved tasks as DTOs', async () => {
        const taskOne = Task.create('Task one')
        const taskTwo = Task.create('Task two')
        await repository.save(taskOne)
        await repository.save(taskTwo)

        const output = await sut.execute()

        expect(output).toHaveLength(2)
        expect(output[0]).toEqual({
            id: taskOne.id,
            title: 'Task one',
            completed: false,
            createdAt: taskOne.createdAt,
        })
    })
})
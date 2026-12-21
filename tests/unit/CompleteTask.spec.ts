import { describe, it, expect, beforeEach } from 'vitest'
import { InMemoryTaskRepository } from '../doubles/InMemoryTaskRepository'
import { Task } from '../../src/domain/entities/Task'
import { TaskNotFoundError } from '../../src/domain/errors/TaskNotFoundError'
import { CompleteTask } from '../../src/application/use-cases/CompleteTask'

describe('CompleteTask', () => {
    let repository: InMemoryTaskRepository
    let sut: CompleteTask

    beforeEach(() => {
        repository = new InMemoryTaskRepository()
        sut = new CompleteTask(repository)
    })

    it('throws TaskNotFoundError when the task does not exist', async () => {
        await expect(sut.execute({ id: 'unknown-id' })).rejects.toBeInstanceOf(TaskNotFoundError)
    })

    it('completes an existing task and persists it', async () => {
        const task = Task.create('Complete this task')
        await repository.save(task)

        const output = await sut.execute({ id: task.id })

        expect(output.completed).toBe(true)
        const saved = await repository.findById(task.id)
        expect(saved?.completed).toBe(true)
    })

    it('throws when the task is already completed', async () => {
        const task = Task.create('Already done')
        task.complete()
        await repository.save(task)

        await expect(sut.execute({ id: task.id })).rejects.toThrow('Task already completed')
    })
})
import { describe, it, expect, beforeEach } from 'vitest'
import { InMemoryTaskRepository } from '../doubles/InMemoryTaskRepository'
import { DeleteTask } from '../../src/application/use-cases/DeleteTask'
import { Task } from '../../src/domain/entities/Task'
import { TaskNotFoundError } from '../../src/domain/errors/TaskNotFoundError'

describe('DeleteTask', () => {
  let repository: InMemoryTaskRepository
  let sut: DeleteTask

  beforeEach(() => {
    repository = new InMemoryTaskRepository()
    sut = new DeleteTask(repository)
  })

  it('throws TaskNotFoundError when the task does not exist', async () => {
    await expect(sut.execute({ id: 'unknown-id' })).rejects.toBeInstanceOf(TaskNotFoundError)
  })

  it('deletes an existing task', async () => {
    const task = Task.create('Save this task')
    await repository.save(task)

    await sut.execute({ id: task.id })

    expect(await repository.findAll()).toHaveLength(0)
  })

  it('deletes only the given task', async () => {
    const keep = Task.create('Keep this task')
    const remove = Task.create('Remove this task')
    await repository.save(keep)
    await repository.save(remove)

    await sut.execute({ id: remove.id })

    const remaining = await repository.findAll()
    expect(remaining).toHaveLength(1)
    expect(remaining[0].id).toBe(keep.id)
  })
})
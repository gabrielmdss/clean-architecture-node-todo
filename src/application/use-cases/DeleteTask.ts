import { TaskRepository } from '../../domain/repositories/TaskRepository'
import { TaskNotFoundError } from '../../domain/errors/TaskNotFoundError'

export type DeleteTaskInput = { id: string }

export class DeleteTask {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: DeleteTaskInput): Promise<void> {
    const task = await this.taskRepository.findById(input.id)
    if (!task) throw new TaskNotFoundError(input.id)

    await this.taskRepository.delete(input.id)
  }
}
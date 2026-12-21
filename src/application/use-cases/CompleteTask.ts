import { TaskNotFoundError } from '../../domain/errors/TaskNotFoundError'
import { TaskRepository } from '../../domain/repositories/TaskRepository'
import { TaskDTO, TaskMapper } from '../mappers/TaskMapper'

export type CompleteTaskInput = { id: string }

export class CompleteTask {
    constructor(private readonly taskRepository: TaskRepository) { }

    async execute(input: CompleteTaskInput): Promise<TaskDTO> {
        const task = await this.taskRepository.findById(input.id);
        if (!task) throw new TaskNotFoundError(input.id);

        task.complete();
        await this.taskRepository.save(task);

        return TaskMapper.toDTO(task);
    }
}
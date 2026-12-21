import { TaskRepository } from '../../domain/repositories/TaskRepository'
import { TaskDTO, TaskMapper } from '../mappers/TaskMapper'

export class ListTasks {
    constructor(private readonly taskRepository: TaskRepository) { }

    async execute(): Promise<TaskDTO[]> {
        const tasks = await this.taskRepository.findAll()
        return tasks.map(TaskMapper.toDTO)
    }
}
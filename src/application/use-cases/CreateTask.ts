import { Task } from "../../domain/entities/Task";
import { TaskRepository } from "../../domain/repositories/TaskRepository";
import { TaskDTO, TaskMapper } from "../mappers/TaskMapper";

export type CreateTaskInput = { title: string };

export class CreateTask {
    constructor(private readonly taskRepository: TaskRepository) { };

    async execute(input: CreateTaskInput): Promise<TaskDTO> {
        const task = Task.create(input.title);
        await this.taskRepository.save(task);
        return TaskMapper.toDTO(task)
    };
}
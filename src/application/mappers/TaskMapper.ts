import { Task } from "../../domain/entities/Task";

export type TaskDTO = {
    id: string;
    title: string;
    completed: boolean;
    createdAt: Date;
};

export const TaskMapper = {
    toDTO(task: Task): TaskDTO {
        return {
            id: task.id,
            title: task.title,
            completed: task.completed,
            createdAt: task.createdAt,
        }
    }
}
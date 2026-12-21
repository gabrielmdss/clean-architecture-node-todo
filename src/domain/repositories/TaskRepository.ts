import { Task } from "../entities/Task";

export interface TaskRepository {
    save(task: Task): Promise<void>;
    findById(id: string): Promise<Task>;
    findAll(): Promise<Task[]>;
    delete(id: string): Promise<void>;
}
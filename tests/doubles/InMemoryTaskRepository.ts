import { Task } from "../../src/domain/entities/Task";
import { TaskRepository } from "../../src/domain/repositories/TaskRepository";

export class InMemoryTaskRepository implements TaskRepository {
    public items: Task[] = [];

    async save(task: Task) {
        const index = this.items.findIndex(t => t.id === task.id)
        if (index >= 0) this.items[index] = task
        else this.items.push(task)
    }

    async findById(id: string): Promise<Task | null> {
        return this.items.find(t => t.id === id) ?? null
    }

    async findAll(): Promise<Task[]> {
        return [...this.items]
    }
    async delete(id: string): Promise<void> {
        this.items = this.items.filter(t => t.id !== id)
    }
}
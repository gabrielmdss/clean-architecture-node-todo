import { Collection, Db } from "mongodb";
import { Task } from "../../../domain/entities/Task";
import { TaskRepository } from "../../../domain/repositories/TaskRepository";

type TaskDocument = {
    _id: string
    title: string
    completed: boolean
    createdAt: Date
}

export class MongoTaskRepository implements TaskRepository {
    private readonly collection: Collection<TaskDocument>

    constructor(db: Db) {
        this.collection = db.collection<TaskDocument>('tasks')
    };


    async save(task: Task): Promise<void> {
        await this.collection.updateOne(
            { _id: task.id },
            { $set: { title: task.title, completed: task.completed, createdAt: task.createdAt } },
            { upsert: true }
        )
    }

    async findById(id: string): Promise<Task | null> {
        const doc = await this.collection.findOne({ _id: id });
        return doc ? this.toDomain(doc) : null
    }

    async findAll(): Promise<Task[]> {
        const docs = await this.collection.find().sort({ createdAt: -1 }).toArray();
        return docs.map(doc => this.toDomain(doc));
    }

    async delete(id: string): Promise<void> {
        await this.collection.deleteOne({ _id: id})
    }

    private toDomain(doc: TaskDocument): Task {
        return Task.restore({
            id: doc._id,
            title: doc.title,
            completed: doc.completed,
            createdAt: doc.createdAt
        })
    }
}
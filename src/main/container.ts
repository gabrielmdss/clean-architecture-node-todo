import { Db } from "mongodb";
import { MongoTaskRepository } from "../infra/database/mongo/MongoTaskRepository";
import { CreateTask } from "../application/use-cases/CreateTask";
import { ListTasks } from "../application/use-cases/ListTasks";
import { CompleteTask } from "../application/use-cases/CompleteTask";
import { DeleteTask } from "../application/use-cases/DeleteTask";
import { TaskController } from "../infra/http/controllers/TaskController";

export function makeTaskController(db: Db) {
    const repository = new MongoTaskRepository(db)
    return new TaskController(
        new CreateTask(repository),
        new ListTasks(repository),
        new CompleteTask(repository),
        new DeleteTask(repository)
    )
}
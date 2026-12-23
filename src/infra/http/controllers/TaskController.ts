import { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { CreateTask } from "../../../application/use-cases/CreateTask";
import { ListTasks } from "../../../application/use-cases/ListTasks";
import { CompleteTask } from "../../../application/use-cases/CompleteTask";
import { DeleteTask } from "../../../application/use-cases/DeleteTask";
import { createTaskBodySchema, taskIdParamsSchema } from "../schemas/task.schemas";

type CreateTaskRequest = FastifyRequest<{ Body: z.infer<typeof createTaskBodySchema> }>;
type TaskIdRequest = FastifyRequest<{ Params: z.infer<typeof taskIdParamsSchema> }>;

export class TaskController {
    constructor(
        private readonly createTask: CreateTask,
        private readonly listTasks: ListTasks,
        private readonly completeTask: CompleteTask,
        private readonly deleteTask: DeleteTask
    ) { };

    create = async (req: CreateTaskRequest, reply: FastifyReply) => {
        const task = await this.createTask.execute(req.body)
        return reply.status(201).send(task)
    };

    list = async (req: FastifyRequest, reply: FastifyReply) => {
        const tasks = await this.listTasks.execute()
        return reply.send(tasks)
    };

    complete = async (req: TaskIdRequest, reply: FastifyReply) => {
        const { id } = req.params
        const task = await this.completeTask.execute({ id })
        return reply.send(task)
    };

    delete = async (req: TaskIdRequest, reply: FastifyReply) => {
        const { id } = req.params
        await this.deleteTask.execute({ id })
        return reply.status(204).send()
    };
};
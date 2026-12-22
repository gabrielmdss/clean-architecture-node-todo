import { FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import { CreateTask } from "../../../application/use-cases/CreateTask";
import { ListTasks } from "../../../application/use-cases/ListTasks";
import { CompleteTask } from "../../../application/use-cases/CompleteTask";
import { DeleteTask } from "../../../application/use-cases/DeleteTask";

const createTaskBody = z.object({ title: z.string().min(1).max(100) });
const taskIdParams = z.object({ id: z.uuid() });

export class TaskController {
    constructor(
        private readonly createTask: CreateTask,
        private readonly listTasks: ListTasks,
        private readonly completeTask: CompleteTask,
        private readonly deleteTask: DeleteTask
    ) { };

    create = async (req: FastifyRequest, reply: FastifyReply) => {
        const body = createTaskBody.parse(req.body)
        const task = await this.createTask.execute(body)
        return reply.status(201).send(task)
    };

    list = async (req: FastifyRequest, reply: FastifyReply) => {
        const tasks = await this.listTasks.execute()
        return reply.send(tasks)
    };

    complete = async (req: FastifyRequest, reply: FastifyReply) => {
        const { id } = taskIdParams.parse(req.params)
        const task = await this.completeTask.execute({ id })
        return reply.send(task)
    };

    delete = async (req: FastifyRequest, reply: FastifyReply) => {
        const { id } = taskIdParams.parse(req.params)
        await this.deleteTask.execute({ id })
        return reply.status(204).send()
    };
};
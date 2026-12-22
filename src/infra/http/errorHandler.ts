import { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";
import { DomainError } from "../../domain/errors/DomainError";
import { TaskNotFoundError } from "../../domain/errors/TaskNotFoundError";

export function errorHandler(error: FastifyError, req: FastifyRequest, reply: FastifyReply) {
    if (error instanceof ZodError) {
        return reply.status(400).send({ message: 'Validation error', issues: error.issues })
    };

    if (error instanceof TaskNotFoundError) {
        return reply.status(404).send({ message: error.message })
    };

    if (error instanceof DomainError) {
        return reply.status(422).send({ message: error.message })
    };

    req.log.error(error)
    return reply.status(500).send({ message: 'Internal server error' })
}
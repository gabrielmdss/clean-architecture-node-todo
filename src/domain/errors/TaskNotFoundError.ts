import { DomainError } from "./DomainError";

export class TaskNotFoundError extends DomainError {
    constructor(id: string) {
        super(`Task ${id} not found`);
        this.name = 'TaskNotFoundError'
    }
}
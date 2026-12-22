import { DomainError } from "../errors/DomainError";

export class Task {
    private constructor(
        public readonly id: string,
        private _title: string,
        private _completed: boolean,
        public readonly createdAt: Date
    ) { };


    static create(title: string) {
        Task.validateTitle(title);
        return new Task(crypto.randomUUID(), title.trim(), false, new Date());
    };

    static restore(props: { id: string, title: string, completed: boolean, createdAt: Date }) {
        return new Task(props.id, props.title, props.completed, props.createdAt)
    };

    get title() { return this._title };
    get completed() { return this._completed };

    rename(title: string) {
        Task.validateTitle(title);
        this._title = title.trim();
    }

    complete() {
        if (this._completed) throw new DomainError('Task already completed');
        this._completed = true;
    };

    private static validateTitle(title: string) {
        if (title.trim().length < 3)  throw new DomainError('Title must have at least 3 characters')
    }

}
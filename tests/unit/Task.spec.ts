import { describe, it, expect } from 'vitest';
import { Task } from '../../src/domain/entities/Task';
import { DomainError } from '../../src/domain/errors/DomainError';

describe('Task', () => {
    it('completes a pending task', () => {
        const task = Task.create('Write test');
        task.complete();
        expect(task.completed).toBe(true);
    });

    it('does not complete a task twice', () => {
        const task = Task.create('Write tests');
        task.complete();
        expect(() => task.complete()).toThrow(DomainError);
        expect(() => task.complete()).toThrow('Task already completed');
    });

    it('rejects creating a task with a short title', () => {
        expect(() => Task.create('  ab  ')).toThrow(DomainError);
        expect(() => Task.create('  ab  ')).toThrow('Title must have at least 3 characters');
    });

    it('renames a task and trims the title', () => {
        const task = Task.create('Write tests');
        task.rename('  Write more tests  ');
        expect(task.title).toBe('Write more tests');
    });

    it('rejects renaming a task with a short title', () => {
        const task = Task.create('Write tests');
        expect(() => task.rename(' ab ')).toThrow(DomainError);
        expect(task.title).toBe('Write tests');
    });
})

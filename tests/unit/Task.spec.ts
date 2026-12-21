import { describe, it, expect } from 'vitest';
import { Task } from '../../src/domain/entities/Task';

describe('Task', () => {
    it('completes a pending task', () => {
        const task = Task.create('Write test');
        task.complete();
        expect(task.completed).toBe(true);
    });

    it('does not complete a task twice', () => {
        const task = Task.create('Write tests');
        task.complete();
        expect(() => task.complete()).toThrow('Task already completed')
    });
})
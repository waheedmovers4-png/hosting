
import { EventEmitter } from 'events';

export const errorEmitter = new EventEmitter();

export type ErrorEvents = {
  'permission-error': (error: Error) => void;
};

declare interface ErrorEmitter extends EventEmitter {
  on<U extends keyof ErrorEvents>(event: U, listener: ErrorEvents[U]): this;
  emit<U extends keyof ErrorEvents>(event: U, ...args: Parameters<ErrorEvents[U]>): boolean;
}

const emitter = errorEmitter as ErrorEmitter;
export default emitter;

/**
 * A simple async semaphore to control concurrent tasks.
 *
 * Example:
 * ```ts
 * await semaphore.use(async () => {
 *   await fetchSomething();
 * });
 * ```
 */
export class Semaphore {
  private current = 0;
  private readonly max: number;
  private readonly queue: Array<() => void> = [];

  constructor(max: number) {
    if (max <= 0) throw new Error("Semaphore max must be greater than 0");
    this.max = max;
  }

  /** Acquire a slot. Resolves when allowed to proceed. */
  async acquire(): Promise<void> {
    if (this.current < this.max) {
      this.current++;
      return;
    }

    await new Promise<void>((resolve) => this.queue.push(resolve));
    this.current++;
  }

  /** Release a previously acquired slot. */
  release(): void {
    if (this.current === 0) {
      console.warn("Semaphore release() called with no active locks");
      return;
    }

    this.current--;
    const next = this.queue.shift();
    if (next) next();
  }

  /** Run an async function while holding a lock. */
  async use<T>(fn: () => Promise<T>): Promise<T> {
    await this.acquire();
    try {
      return await fn();
    } finally {
      this.release();
    }
  }

  /** Number of currently active tasks */
  get inUse(): number {
    return this.current;
  }

  /** Number of queued tasks waiting for a slot */
  get waiting(): number {
    return this.queue.length;
  }

  /** Whether the semaphore is currently full */
  isFull(): boolean {
    return this.current >= this.max;
  }

  /** Whether there are any tasks in queue */
  hasQueue(): boolean {
    return this.queue.length > 0;
  }

  /** Returns a summary snapshot for debugging or monitoring */
  getStats() {
    return {
      inUse: this.current,
      waiting: this.queue.length,
      max: this.max,
      isFull: this.isFull(),
    };
  }
}

/** A tracked task. */
export interface Task {
  id: number;
  description: string;
  tags: string;
  created_at: string;
  completed_at: string | null;
}

/** A time tracking entry linked to a task. */
export interface TimeEntry {
  id: number;
  task_id: number;
  started_at: string;
  stopped_at: string | null;
}

/** A row in the time report, representing total time for one task. */
export interface ReportRow {
  task_id: number;
  description: string;
  total_seconds: number;
}

/** Public interface for all database operations. */
export interface TempoDb {
  /** Add a new task and return it. */
  addTask(description: string, tags?: string[]): Task;
  /** List all tasks. */
  listTasks(): Task[];
  /** Mark a task as completed. */
  completeTask(id: number): void;
  /** Start a timer for a task. */
  startTimer(taskId: number): TimeEntry;
  /** Stop the running timer for a task. */
  stopTimer(taskId: number): void;
  /** Get a time report with total seconds per task. Excludes running timers. */
  getReport(): ReportRow[];
  /** Close the database connection. */
  close(): void;
}

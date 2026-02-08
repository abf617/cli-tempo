/** Valid recurrence rules for a task. */
export type RecurrenceRule = "daily" | "weekly" | "monthly";

/** A tracked task. */
export interface Task {
  id: number;
  description: string;
  tags: string;
  recurrence_rule: RecurrenceRule | null;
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

/** A row in the CSV export, combining task info with total tracked time. */
export interface ExportRow {
  task_id: number;
  description: string;
  tags: string;
  recurrence_rule: string | null;
  created_at: string;
  completed_at: string | null;
  total_seconds: number;
}

/** Public interface for all database operations. */
export interface TempoDb {
  /** Add a new task and return it. */
  addTask(description: string, tags?: string[], recurrence?: RecurrenceRule): Task;
  /** List all tasks. */
  listTasks(): Task[];
  /** Mark a task as completed. If the task has a recurrence rule, a new task is created. */
  completeTask(id: number): Task | null;
  /** Start a timer for a task. */
  startTimer(taskId: number): TimeEntry;
  /** Stop the running timer for a task. */
  stopTimer(taskId: number): void;
  /** Get a time report with total seconds per task. Excludes running timers. */
  getReport(): ReportRow[];
  /** Export all tasks with their total tracked time as structured rows. */
  getExportRows(): ExportRow[];
  /** Close the database connection. */
  close(): void;
}

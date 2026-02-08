import Database from "better-sqlite3";
import path from "node:path";
import os from "node:os";
import fs from "node:fs";
import { migrate } from "./migrate.js";
import type { Task, TimeEntry, ReportRow, ExportRow, TempoDb, RecurrenceRule } from "./types.js";

const DEFAULT_DB_PATH = path.join(os.homedir(), ".tempo", "tempo.db");

/**
 * Opens (or creates) the SQLite database and returns the Tempo DB interface.
 */
export function getDb(dbPath: string = DEFAULT_DB_PATH): TempoDb {
  const dir = path.dirname(dbPath);
  if (dbPath !== ":memory:") {
    fs.mkdirSync(dir, { recursive: true });
  }

  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  migrate(sqlite);

  /** Helper to insert a task row. */
  function addTask(description: string, tags: string[] = [], recurrence?: RecurrenceRule): Task {
    const tagsStr = tags.join(",");
    const stmt = sqlite.prepare(
      "INSERT INTO tasks (description, tags, recurrence_rule) VALUES (?, ?, ?)"
    );
    const info = stmt.run(description, tagsStr, recurrence ?? null);
    return {
      id: Number(info.lastInsertRowid),
      description,
      tags: tagsStr,
      recurrence_rule: recurrence ?? null,
      created_at: new Date().toISOString(),
      completed_at: null,
    };
  }

  return {
    /** Add a new task and return it. */
    addTask,

    /** List all tasks. */
    listTasks(): Task[] {
      return sqlite.prepare("SELECT * FROM tasks ORDER BY id").all() as Task[];
    },

    /** Mark a task as completed. If the task has a recurrence rule, a new task is created and returned. */
    completeTask(id: number): Task | null {
      const completeAndRecur = sqlite.transaction(() => {
        const task = sqlite
          .prepare("SELECT * FROM tasks WHERE id = ?")
          .get(id) as Task | undefined;

        if (!task) {
          throw new Error(`Task with id ${id} not found`);
        }

        sqlite
          .prepare("UPDATE tasks SET completed_at = datetime('now') WHERE id = ?")
          .run(id);

        if (task.recurrence_rule) {
          const tags = task.tags.length > 0 ? task.tags.split(",") : [];
          return addTask(task.description, tags, task.recurrence_rule);
        }
        return null;
      });

      return completeAndRecur();
    },

    /** Start a timer for a task. */
    startTimer(taskId: number): TimeEntry {
      const stmt = sqlite.prepare(
        "INSERT INTO time_entries (task_id, started_at) VALUES (?, datetime('now'))"
      );
      const info = stmt.run(taskId);
      return {
        id: Number(info.lastInsertRowid),
        task_id: taskId,
        started_at: new Date().toISOString(),
        stopped_at: null,
      };
    },

    /** Stop the running timer for a task. */
    stopTimer(taskId: number): void {
      sqlite
        .prepare(
          "UPDATE time_entries SET stopped_at = datetime('now') WHERE task_id = ? AND stopped_at IS NULL"
        )
        .run(taskId);
    },

    /** Get a time report with total seconds per task. Excludes running timers. */
    getReport(): ReportRow[] {
      return sqlite
        .prepare(
          `SELECT t.id AS task_id, t.description,
                  CAST(SUM(strftime('%s', te.stopped_at) - strftime('%s', te.started_at)) AS INTEGER) AS total_seconds
           FROM time_entries te
           JOIN tasks t ON t.id = te.task_id
           WHERE te.stopped_at IS NOT NULL
           GROUP BY te.task_id
           ORDER BY total_seconds DESC`
        )
        .all() as ReportRow[];
    },

    /** Export all tasks with their total tracked time as structured rows. */
    getExportRows(): ExportRow[] {
      return sqlite
        .prepare(
          `SELECT t.id AS task_id, t.description, t.tags, t.recurrence_rule,
                  t.created_at, t.completed_at,
                  COALESCE(CAST(SUM(
                    CASE WHEN te.stopped_at IS NOT NULL
                      THEN strftime('%s', te.stopped_at) - strftime('%s', te.started_at)
                      ELSE 0
                    END
                  ) AS INTEGER), 0) AS total_seconds
           FROM tasks t
           LEFT JOIN time_entries te ON te.task_id = t.id
           GROUP BY t.id
           ORDER BY t.id`
        )
        .all() as ExportRow[];
    },

    /** Close the database connection. */
    close(): void {
      sqlite.close();
    },
  };
}

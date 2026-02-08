import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { writeToString } from "fast-csv";
import { getDb } from "../src/db/index.js";
import type { TempoDb } from "../src/db/types.js";

describe("CSV Export", () => {
  let db: TempoDb;

  beforeEach(() => {
    db = getDb(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  describe("getExportRows", () => {
    it("should return empty array when no tasks exist", () => {
      const rows = db.getExportRows();
      expect(rows).toEqual([]);
    });

    it("should return tasks with zero total_seconds when no time entries", () => {
      db.addTask("Task A");
      db.addTask("Task B", ["work"]);

      const rows = db.getExportRows();
      expect(rows).toHaveLength(2);
      expect(rows[0]).toEqual({
        task_id: 1,
        description: "Task A",
        tags: "",
        recurrence_rule: null,
        created_at: expect.any(String),
        completed_at: null,
        total_seconds: 0,
      });
      expect(rows[1]?.tags).toBe("work");
    });

    it("should include total_seconds from completed time entries", () => {
      db.addTask("Timed task");
      db.startTimer(1);
      db.stopTimer(1);

      const rows = db.getExportRows();
      expect(rows).toHaveLength(1);
      expect(rows[0]?.total_seconds).toBeGreaterThanOrEqual(0);
    });

    it("should exclude running timers from total_seconds", () => {
      db.addTask("Running timer");
      db.startTimer(1);
      // Don't stop — should count as 0

      const rows = db.getExportRows();
      expect(rows).toHaveLength(1);
      expect(rows[0]?.total_seconds).toBe(0);
    });

    it("should include completed tasks", () => {
      db.addTask("Done task");
      db.completeTask(1);

      const rows = db.getExportRows();
      expect(rows).toHaveLength(1);
      expect(rows[0]?.completed_at).not.toBeNull();
    });

    it("should include recurrence_rule in export", () => {
      db.addTask("Daily task", [], "daily");

      const rows = db.getExportRows();
      expect(rows[0]?.recurrence_rule).toBe("daily");
    });

    it("should order by task id", () => {
      db.addTask("Third");
      db.addTask("First");
      db.addTask("Second");

      const rows = db.getExportRows();
      expect(rows.map((r) => r.task_id)).toEqual([1, 2, 3]);
    });

    it("should aggregate multiple time entries for one task", () => {
      db.addTask("Multi-timer");
      db.startTimer(1);
      db.stopTimer(1);
      db.startTimer(1);
      db.stopTimer(1);

      const rows = db.getExportRows();
      expect(rows).toHaveLength(1);
      expect(rows[0]?.total_seconds).toBeGreaterThanOrEqual(0);
    });
  });

  describe("CSV formatting with fast-csv", () => {
    it("should produce valid CSV with headers from export rows", async () => {
      db.addTask("Write docs", ["docs"]);
      db.addTask("Fix bug", ["code", "urgent"], "weekly");

      const rows = db.getExportRows();
      const csv = await writeToString(rows, { headers: true });

      const lines = csv.split("\n");
      expect(lines[0]).toBe(
        "task_id,description,tags,recurrence_rule,created_at,completed_at,total_seconds"
      );
      expect(lines).toHaveLength(3); // header + 2 data rows
    });

    it("should handle descriptions with commas by quoting", async () => {
      db.addTask("Buy milk, eggs, bread");

      const rows = db.getExportRows();
      const csv = await writeToString(rows, { headers: true });

      // fast-csv should quote the field containing commas
      expect(csv).toContain('"Buy milk, eggs, bread"');
    });

    it("should produce empty CSV when no rows", async () => {
      const rows = db.getExportRows();
      const csv = await writeToString(rows, { headers: true });
      expect(csv).toBe("");
    });

    it("should handle descriptions with quotes", async () => {
      db.addTask('Say "hello"');

      const rows = db.getExportRows();
      const csv = await writeToString(rows, { headers: true });

      // Quotes should be escaped as double-quotes per RFC 4180
      expect(csv).toContain('"Say ""hello"""');
    });
  });
});

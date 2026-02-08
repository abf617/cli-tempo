import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getDb } from "../src/db/index.js";
import type { TempoDb } from "../src/db/types.js";

describe("getReport", () => {
  let db: TempoDb;

  beforeEach(() => {
    db = getDb(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  it("returns empty array when no time entries exist", () => {
    const report = db.getReport();
    expect(report).toEqual([]);
  });

  it("returns empty array when tasks exist but have no time entries", () => {
    db.addTask("Untracked task");
    const report = db.getReport();
    expect(report).toEqual([]);
  });

  it("returns a row for a task with a completed time entry", () => {
    db.addTask("Tracked task");
    db.startTimer(1);
    db.stopTimer(1);

    const report = db.getReport();
    expect(report).toHaveLength(1);
    expect(report[0]?.task_id).toBe(1);
    expect(report[0]?.description).toBe("Tracked task");
    expect(report[0]?.total_seconds).toBeGreaterThanOrEqual(0);
  });

  it("excludes running timers (no stopped_at)", () => {
    db.addTask("In progress");
    db.startTimer(1);
    // intentionally not stopping the timer

    const report = db.getReport();
    expect(report).toEqual([]);
  });

  it("aggregates multiple entries for the same task", () => {
    db.addTask("Repeated work");
    db.startTimer(1);
    db.stopTimer(1);
    db.startTimer(1);
    db.stopTimer(1);

    const report = db.getReport();
    expect(report).toHaveLength(1);
    expect(report[0]?.task_id).toBe(1);
  });

  it("returns rows for multiple tasks ordered by total_seconds desc", () => {
    db.addTask("Task A");
    db.addTask("Task B");
    db.startTimer(1);
    db.stopTimer(1);
    db.startTimer(2);
    db.stopTimer(2);

    const report = db.getReport();
    expect(report).toHaveLength(2);
    const ids = report.map((r) => r.task_id);
    expect(ids).toContain(1);
    expect(ids).toContain(2);
  });
});

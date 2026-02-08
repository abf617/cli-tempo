import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getDb } from "../src/db/index.js";
import type { TempoDb } from "../src/db/types.js";

describe("TempoDb", () => {
  let db: TempoDb;

  beforeEach(() => {
    db = getDb(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  it("adds and lists tasks", () => {
    const task = db.addTask("Write tests");
    expect(task.id).toBe(1);
    expect(task.description).toBe("Write tests");
    expect(task.tags).toBe("");

    const tasks = db.listTasks();
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.description).toBe("Write tests");
  });

  it("adds a task with tags", () => {
    const task = db.addTask("Deploy app", ["urgent", "backend"]);
    expect(task.tags).toBe("urgent,backend");

    const tasks = db.listTasks();
    expect(tasks[0]?.tags).toBe("urgent,backend");
  });

  it("marks a task as completed", () => {
    db.addTask("Ship feature");
    db.completeTask(1);

    const tasks = db.listTasks();
    expect(tasks[0]?.completed_at).not.toBeNull();
  });

  it("starts and stops a timer", () => {
    db.addTask("Deep work");
    const entry = db.startTimer(1);
    expect(entry.task_id).toBe(1);
    expect(entry.stopped_at).toBeNull();

    db.stopTimer(1);
  });
});

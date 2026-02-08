import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getDb } from "../src/db/index.js";
import type { TempoDb } from "../src/db/types.js";

describe("Recurring Tasks", () => {
  let db: TempoDb;

  beforeEach(() => {
    db = getDb(":memory:");
  });

  afterEach(() => {
    db.close();
  });

  describe("addTask with recurrence", () => {
    it("should add a task without recurrence by default", () => {
      const task = db.addTask("Regular task");
      expect(task.recurrence_rule).toBeNull();

      const tasks = db.listTasks();
      expect(tasks[0]?.recurrence_rule).toBeNull();
    });

    it("should add a task with daily recurrence", () => {
      const task = db.addTask("Daily standup", [], "daily");
      expect(task.recurrence_rule).toBe("daily");
      expect(task.description).toBe("Daily standup");

      const tasks = db.listTasks();
      expect(tasks[0]?.recurrence_rule).toBe("daily");
    });

    it("should add a task with weekly recurrence", () => {
      const task = db.addTask("Weekly review", [], "weekly");
      expect(task.recurrence_rule).toBe("weekly");

      const tasks = db.listTasks();
      expect(tasks[0]?.recurrence_rule).toBe("weekly");
    });

    it("should add a task with monthly recurrence", () => {
      const task = db.addTask("Monthly report", [], "monthly");
      expect(task.recurrence_rule).toBe("monthly");

      const tasks = db.listTasks();
      expect(tasks[0]?.recurrence_rule).toBe("monthly");
    });

    it("should add a task with tags and recurrence", () => {
      const task = db.addTask("Team meeting", ["work", "urgent"], "weekly");
      expect(task.recurrence_rule).toBe("weekly");
      expect(task.tags).toBe("work,urgent");

      const tasks = db.listTasks();
      expect(tasks[0]?.recurrence_rule).toBe("weekly");
      expect(tasks[0]?.tags).toBe("work,urgent");
    });
  });

  describe("completeTask with non-recurring tasks", () => {
    it("should return null when completing a non-recurring task", () => {
      db.addTask("One-time task");
      const result = db.completeTask(1);

      expect(result).toBeNull();
    });

    it("should mark the task as completed", () => {
      db.addTask("Simple task");
      db.completeTask(1);

      const tasks = db.listTasks();
      expect(tasks[0]?.completed_at).not.toBeNull();
    });

    it("should not create a new task when completing a non-recurring task", () => {
      db.addTask("One-off task");
      db.completeTask(1);

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(1);
    });
  });

  describe("completeTask with recurring tasks", () => {
    it("should return a new task when completing a daily recurring task", () => {
      db.addTask("Daily workout", [], "daily");
      const newTask = db.completeTask(1);

      expect(newTask).not.toBeNull();
      expect(newTask?.description).toBe("Daily workout");
      expect(newTask?.recurrence_rule).toBe("daily");
      expect(newTask?.id).toBe(2);
    });

    it("should return a new task when completing a weekly recurring task", () => {
      db.addTask("Weekly sync", [], "weekly");
      const newTask = db.completeTask(1);

      expect(newTask).not.toBeNull();
      expect(newTask?.recurrence_rule).toBe("weekly");
    });

    it("should return a new task when completing a monthly recurring task", () => {
      db.addTask("Monthly invoice", [], "monthly");
      const newTask = db.completeTask(1);

      expect(newTask).not.toBeNull();
      expect(newTask?.recurrence_rule).toBe("monthly");
    });

    it("should mark the original task as completed", () => {
      db.addTask("Recurring task", [], "daily");
      db.completeTask(1);

      const tasks = db.listTasks();
      const originalTask = tasks.find(t => t.id === 1);
      expect(originalTask?.completed_at).not.toBeNull();
    });

    it("should create a new task that is not completed", () => {
      db.addTask("Daily task", [], "daily");
      const newTask = db.completeTask(1);

      expect(newTask?.completed_at).toBeNull();

      const tasks = db.listTasks();
      const createdTask = tasks.find(t => t.id === 2);
      expect(createdTask?.completed_at).toBeNull();
    });

    it("should preserve tags on the recurring copy", () => {
      db.addTask("Tagged recurring", ["important", "work"], "daily");
      const newTask = db.completeTask(1);

      expect(newTask?.tags).toBe("important,work");

      const tasks = db.listTasks();
      const createdTask = tasks.find(t => t.id === 2);
      expect(createdTask?.tags).toBe("important,work");
    });

    it("should preserve empty tags on the recurring copy", () => {
      db.addTask("No tags recurring", [], "daily");
      const newTask = db.completeTask(1);

      expect(newTask?.tags).toBe("");

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(2);
      expect(tasks[1]?.tags).toBe("");
    });

    it("should create a new task with the same description", () => {
      db.addTask("Exercise for 30min", ["health"], "daily");
      const newTask = db.completeTask(1);

      expect(newTask?.description).toBe("Exercise for 30min");

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(2);
      expect(tasks[0]?.description).toBe("Exercise for 30min");
      expect(tasks[1]?.description).toBe("Exercise for 30min");
    });

    it("should maintain recurrence through multiple completions", () => {
      db.addTask("Daily habit", [], "daily");

      // Complete first time
      const newTask1 = db.completeTask(1);
      expect(newTask1?.id).toBe(2);
      expect(newTask1?.recurrence_rule).toBe("daily");

      // Complete second time
      const newTask2 = db.completeTask(2);
      expect(newTask2?.id).toBe(3);
      expect(newTask2?.recurrence_rule).toBe("daily");

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(3);
      expect(tasks[0]?.completed_at).not.toBeNull(); // First completed
      expect(tasks[1]?.completed_at).not.toBeNull(); // Second completed
      expect(tasks[2]?.completed_at).toBeNull(); // Third is open
    });
  });

  describe("listTasks with recurrence", () => {
    it("should show recurrence_rule correctly for mixed tasks", () => {
      db.addTask("Regular task");
      db.addTask("Daily task", [], "daily");
      db.addTask("Weekly task", ["work"], "weekly");

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(3);
      expect(tasks[0]?.recurrence_rule).toBeNull();
      expect(tasks[1]?.recurrence_rule).toBe("daily");
      expect(tasks[2]?.recurrence_rule).toBe("weekly");
    });

    it("should list both completed and new recurring tasks", () => {
      db.addTask("Recurring", [], "daily");
      db.completeTask(1);

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(2);
      expect(tasks[0]?.id).toBe(1);
      expect(tasks[0]?.completed_at).not.toBeNull();
      expect(tasks[1]?.id).toBe(2);
      expect(tasks[1]?.completed_at).toBeNull();
    });
  });

  describe("edge cases", () => {
    it("should throw when completing a non-existent task", () => {
      expect(() => db.completeTask(999)).toThrow("Task with id 999 not found");
    });

    it("should handle special characters in recurring task descriptions", () => {
      db.addTask("Review PR #123 & merge", ["code"], "daily");
      const newTask = db.completeTask(1);

      expect(newTask?.description).toBe("Review PR #123 & merge");
    });

    it("should handle tasks with many tags", () => {
      const tags = ["tag1", "tag2", "tag3", "tag4", "tag5"];
      db.addTask("Multi-tag task", tags, "weekly");
      const newTask = db.completeTask(1);

      expect(newTask?.tags).toBe("tag1,tag2,tag3,tag4,tag5");
    });

    it("should handle completing recurring task created from another recurring task", () => {
      db.addTask("Chain recurring", ["test"], "daily");
      const task2 = db.completeTask(1);
      const task3 = db.completeTask(task2!.id);

      expect(task3).not.toBeNull();
      expect(task3?.description).toBe("Chain recurring");
      expect(task3?.tags).toBe("test");
      expect(task3?.recurrence_rule).toBe("daily");

      const tasks = db.listTasks();
      expect(tasks).toHaveLength(3);
    });
  });
});

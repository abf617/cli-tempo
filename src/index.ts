#!/usr/bin/env node

import { getDb } from "./db/index.js";

/**
 * Entry point for the Tempo CLI.
 */
function main(): void {
  const args = process.argv.slice(2);
  const command = args[0];

  const db = getDb();

  switch (command) {
    case "add": {
      const description = args.slice(1).join(" ");
      if (!description) {
        console.error("Usage: tempo add <description>");
        process.exit(1);
      }
      const task = db.addTask(description);
      console.log(`Added task #${task.id}: ${task.description}`);
      break;
    }

    case "list": {
      const tasks = db.listTasks();
      if (tasks.length === 0) {
        console.log("No tasks found.");
        return;
      }
      for (const task of tasks) {
        const status = task.completed_at ? "[done]" : "[    ]";
        const tags = task.tags ? `  [${task.tags}]` : "";
        console.log(`  ${status} #${task.id}  ${task.description}${tags}`);
      }
      break;
    }

    case "done": {
      const id = Number(args[1]);
      if (!id) {
        console.error("Usage: tempo done <id>");
        process.exit(1);
      }
      db.completeTask(id);
      console.log(`Marked task #${id} as done.`);
      break;
    }

    case "start": {
      const id = Number(args[1]);
      if (!id) {
        console.error("Usage: tempo start <id>");
        process.exit(1);
      }
      db.startTimer(id);
      console.log(`Timer started for task #${id}.`);
      break;
    }

    case "stop": {
      const id = Number(args[1]);
      if (!id) {
        console.error("Usage: tempo stop <id>");
        process.exit(1);
      }
      db.stopTimer(id);
      console.log(`Timer stopped for task #${id}.`);
      break;
    }

    case "report": {
      const rows = db.getReport();
      if (rows.length === 0) {
        console.log("No completed time entries found.");
        break;
      }
      let grandTotal = 0;
      for (const row of rows) {
        const h = Math.floor(row.total_seconds / 3600);
        const m = Math.floor((row.total_seconds % 3600) / 60);
        const timeStr = h > 0 ? `${h}h ${m}m` : `${m}m`;
        console.log(`  #${row.task_id}  ${row.description}  ${timeStr}`);
        grandTotal += row.total_seconds;
      }
      const gh = Math.floor(grandTotal / 3600);
      const gm = Math.floor((grandTotal % 3600) / 60);
      const totalStr = gh > 0 ? `${gh}h ${gm}m` : `${gm}m`;
      console.log(`\n  Total: ${totalStr}`);
      break;
    }

    default:
      console.log("Tempo — CLI Task & Time Tracker\n");
      console.log("Commands:");
      console.log("  tempo add <description>   Add a new task");
      console.log("  tempo list                List all tasks");
      console.log("  tempo done <id>           Mark a task as complete");
      console.log("  tempo start <id>          Start timing a task");
      console.log("  tempo stop <id>           Stop timing a task");
      console.log("  tempo report              Show time report");
      break;
  }
}

main();

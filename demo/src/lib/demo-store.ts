import { initialTasks, type Task } from "./tasks";

// The demo has no backend: tasks live in this browser's localStorage.
const KEY = "simin-todo-demo-tasks";

export function readTasks(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Task[];
  } catch {
    /* fall back to sample data */
  }
  return initialTasks;
}

export function writeTasks(tasks: Task[]) {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

export function resetDemo() {
  localStorage.removeItem(KEY);
  window.location.reload();
}

export function loadDemoWorkspace() {
  return { tasks: readTasks(), profile: null };
}

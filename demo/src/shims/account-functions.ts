import type { Task } from "../lib/tasks";
import { readTasks, writeTasks } from "../lib/demo-store";

// Stand-in for the server functions: applies changes to localStorage.
export type loadWorkspace = () => Promise<{
  tasks: Task[];
  profile: { display_name?: string; theme?: string; compact?: boolean } | null;
}>;

export async function saveTaskChanges({ data }: { data: { changed: Task[]; deleted: number[] } }) {
  const byId = new Map(readTasks().map((t) => [t.id, t]));
  data.deleted.forEach((id) => byId.delete(id));
  data.changed.forEach((t) => byId.set(t.id, t));
  writeTasks([...byId.values()]);
}

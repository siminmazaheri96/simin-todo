export type TaskCategory = "Work" | "Personal" | "Wellness";
export type TaskPriority = "Low" | "Medium" | "High";

export interface Subtask {
  title: string;
  done: boolean;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  endTime: string; // HH:MM
  priority: TaskPriority;
  completed: boolean;
  subtasks: Subtask[];
}

const today = "2026-12-11";

export const initialTasks: Task[] = [
  {
    id: 1,
    title: "Weekly planning with the team",
    description: "Agree on priorities for next week and split the sprint board.",
    category: "Work",
    date: today,
    time: "09:30",
    endTime: "10:15",
    priority: "High",
    completed: false,
    subtasks: [
      { title: "Review last week's board", done: true },
      { title: "Draft the agenda", done: false },
      { title: "Share notes afterwards", done: false },
    ],
  },
  {
    id: 2,
    title: "Morning walk",
    description: "Twenty minutes outside before opening the laptop.",
    category: "Wellness",
    date: today,
    time: "07:30",
    endTime: "08:00",
    priority: "Low",
    completed: true,
    subtasks: [],
  },
  {
    id: 3,
    title: "Finish the todo API endpoints",
    description: "Wire the toggle endpoint and add pytest coverage.",
    category: "Work",
    date: today,
    time: "11:00",
    endTime: "13:00",
    priority: "Medium",
    completed: false,
    subtasks: [
      { title: "PATCH /todos/{id}/toggle", done: false },
      { title: "Tests for filters", done: false },
    ],
  },
  {
    id: 4,
    title: "Call mum",
    description: "",
    category: "Personal",
    date: today,
    time: "18:30",
    endTime: "19:00",
    priority: "Medium",
    completed: false,
    subtasks: [],
  },
  {
    id: 5,
    title: "Yoga class",
    description: "Bring the mat.",
    category: "Wellness",
    date: "2026-12-12",
    time: "10:00",
    endTime: "11:00",
    priority: "Low",
    completed: false,
    subtasks: [],
  },
  {
    id: 6,
    title: "Book dentist appointment",
    description: "",
    category: "Personal",
    date: "2026-12-14",
    time: "09:00",
    endTime: "09:15",
    priority: "High",
    completed: false,
    subtasks: [],
  },
  {
    id: 7,
    title: "Demo the app to a friend",
    description: "Walk through creating, editing and completing tasks.",
    category: "Work",
    date: "2026-12-15",
    time: "15:00",
    endTime: "15:30",
    priority: "Medium",
    completed: false,
    subtasks: [{ title: "Send the link", done: false }],
  },
];

export function filterTasks(
  tasks: Task[],
  view: string,
  date: string,
  query: string,
  category: string,
): Task[] {
  const q = query.trim().toLowerCase();
  return tasks
    .filter((t) => {
      if (view === "Today" && t.date !== date) return false;
      if (view === "Upcoming" && (t.date <= today || t.completed)) return false;
      if (view === "Completed" && !t.completed) return false;
      if (category !== "All" && t.category !== category) return false;
      if (q && !`${t.title} ${t.description}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return time;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef, type FormEvent, type SetStateAction } from "react";
import {
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  CircleCheck,
  Clock3,
  Flag,
  Flower2,
  ListTodo,
  MoreHorizontal,
  Moon,
  Settings,
  UserRound,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { filterTasks, formatTime, initialTasks, type Task, type TaskCategory } from "@/lib/tasks";

import { useAccount } from '@/components/account-provider';
import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { saveTaskChanges, type loadWorkspace } from '@/lib/account.functions';
import { toast } from 'sonner';
const baseDate = "2026-12-11";
const categories = ["All", "Work", "Personal", "Wellness"];
const navItems = [
  { title: "Today", icon: Sun },
  { title: "Upcoming", icon: CalendarDays },
  { title: "All tasks", icon: ListTodo },
  { title: "Completed", icon: CircleCheck },
];
function PlantArt() {
  return (
    <svg
      className="plant-art"
      viewBox="0 0 160 160"
      fill="none"
      aria-label="A growing plant illustration"
      role="img"
    >
      <path
        d="M79 112C77 75 92 44 104 25M78 103C64 75 46 60 34 51M81 78C100 68 115 57 127 42"
        stroke="currentColor"
        strokeWidth="2.5"
      />
      <path d="M94 48C84 22 111 11 117 14C118 32 111 46 94 48Z" fill="currentColor" opacity=".8" />
      <path
        d="M107 63C108 43 131 31 140 36C136 54 124 65 107 63Z"
        fill="currentColor"
        opacity=".65"
      />
      <path d="M67 90C45 88 33 67 38 58C58 60 70 70 67 90Z" fill="currentColor" opacity=".8" />
      <path d="M78 72C60 68 56 41 64 36C81 43 88 57 78 72Z" fill="currentColor" opacity=".5" />
      <path d="M88 96C90 78 110 69 123 75C116 92 104 99 88 96Z" fill="currentColor" opacity=".5" />
      <path d="M54 113H108L101 151H61L54 113Z" fill="currentColor" opacity=".23" />
      <path d="M51 111H111V119H51Z" fill="currentColor" opacity=".38" />
      <path
        d="M124 112L125 105M121 109H128M27 27V19M23 23H31"
        stroke="currentColor"
        opacity=".4"
        strokeLinecap="round"
      />
      <ellipse cx="80" cy="153" rx="47" ry="3" fill="currentColor" opacity=".08" />
    </svg>
  );
}
export function Dashboard({savedWorkspace}:{savedWorkspace?:Awaited<ReturnType<typeof loadWorkspace>>}) {
  const {user,theme,setTheme}=useAccount();
  const navigate=useNavigate();const queryClient=useQueryClient();const persist=useServerFn(saveTaskChanges);
  const [tasks, updateTasks] = useState<Task[]>(savedWorkspace?.tasks ?? initialTasks);
  const tasksRef=useRef(tasks);const queue=useRef(Promise.resolve());
  const displayName=savedWorkspace?.profile?.display_name || (user?.user_metadata['display_name'] as string|undefined) || 'Simin';
  useEffect(()=>{if(savedWorkspace?.profile)setTheme(savedWorkspace.profile.theme==='dark'?'dark':'light');},[savedWorkspace?.profile]);
  function setTasks(action:SetStateAction<Task[]>) {
    const previous=tasksRef.current;const next=typeof action==='function'?action(previous):action;
    tasksRef.current=next;updateTasks(next);
    if(!savedWorkspace)return;
    const changed=next.filter(t=>JSON.stringify(t)!==JSON.stringify(previous.find(p=>p.id===t.id)));
    const deleted=previous.filter(t=>!next.some(n=>n.id===t.id)).map(t=>t.id);
    queue.current=queue.current.then(async()=>{try{await persist({data:{changed,deleted}});queryClient.removeQueries({queryKey:['workspace'],type:'inactive'});}catch{toast.error('Could not save your changes. Please try again.');tasksRef.current=previous;updateTasks(previous);}});
  }
  async function signOut(){await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/auth',replace:true});}

  const [view, setView] = useState("Today");
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [date, setDate] = useState(baseDate);
  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedId, setSelectedId] = useState<number | null>(1);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [notifications, setNotifications] = useState(false);
  const [subtaskOpen, setSubtaskOpen] = useState(false);
  const [subtaskTitle, setSubtaskTitle] = useState("");
  const selected = tasks.find((t) => t.id === selectedId);
  const visible = filterTasks(tasks, view, date, query, category);
  const pending = visible.filter((t) => !t.completed);
  const completed = visible.filter((t) => t.completed);
  const todayTasks = tasks.filter((t) => t.date === baseDate);
  const done = todayTasks.filter((t) => t.completed).length;
  const percent = todayTasks.length ? Math.round((done / todayTasks.length) * 100) : 0;
  const weekStart = new Date("2026-12-07T12:00:00");
  weekStart.setDate(weekStart.getDate() + weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return {
      name: d.toLocaleDateString("en", { weekday: "short" }),
      number: d.getDate(),
      date: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
    };
  });
  function toggleTask(id: number) {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }
  function openForm(task: Task | null = null) {
    setEditing(task);
    setFormOpen(true);
  }
  function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "").trim();
    if (!title) return;
    const task: Task = {
      id: editing?.id ?? Date.now(),
      title,
      description: String(data.get("description") || ""),
      category: String(data.get("category")) as TaskCategory,
      date: String(data.get("date")),
      time: String(data.get("time")),
      endTime: String(data.get("endTime")),
      priority: String(data.get("priority")) as Task["priority"],
      completed: editing?.completed ?? false,
      subtasks: editing?.subtasks ?? [],
    };
    setTasks((ts) => (editing ? ts.map((t) => (t.id === task.id ? task : t)) : [...ts, task]));
    setSelectedId(task.id);
    setDate(task.date);
    setView("Today");
    setCategory("All");
    setQuery("");
    setFormOpen(false);
  }
  function renderTask(task: Task) {
    const Icon =
      task.category === "Work" ? Video : task.category === "Wellness" ? Flower2 : CalendarDays;
    return (
      <article
        key={task.id}
        className={`task-card ${selectedId === task.id && !task.completed ? "selected" : ""} ${task.completed ? "is-done" : ""}`}
        onClick={() => {
          setSelectedId(task.id);
          setMobileDetail(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            setSelectedId(task.id);
            setMobileDetail(true);
          }
        }}
        tabIndex={0}
        aria-label={`View ${task.title}`}
      >
        <Button
          variant="ghost"
          className={`check-button ${task.completed ? "done" : ""}`}
          aria-label={`${task.completed ? "Reopen" : "Complete"} ${task.title}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleTask(task.id);
          }}
        >
          {task.completed && <Check size={12} />}
        </Button>
        <div className="min-w-0">
          <h3>{task.title}</h3>
          {!task.completed && (
            <div className="task-meta">
              <span className={`category-tag ${task.category.toLowerCase()}`}>
                <Icon size={11} />
                {task.category}
              </span>
              <span>
                <Clock3 size={11} />
                {formatTime(task.time)} – {formatTime(task.endTime)}
              </span>
              {task.subtasks.length > 0 && (
                <span>
                  <CheckCheck size={12} />
                  {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length}
                </span>
              )}
            </div>
          )}
        </div>
        {!task.completed && (
          <span className={`priority ${task.priority.toLowerCase()}`}>
            <Flag size={10} />
            {task.priority}
          </span>
        )}
      </article>
    );
  }
  return (
    <div className={`app-shell ${savedWorkspace?.profile?.compact ? "compact" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <CheckCheck size={21} />
          </span>
          simin' todo<span className="text-primary">.</span>
        </div>
        <div className="sidebar-label">YOUR WORKSPACE</div>
        <nav aria-label="Main navigation">
          {navItems.map(({ title, icon: Icon }) => (
            <Button
              key={title}
              variant="ghost"
              className={`nav-item ${view === title ? "active" : ""}`}
              onClick={() => {
                setView(title);
                setCategory("All");
              }}
            >
              <Icon size={17} />
              {title}
              <span className="nav-count">
                {title === "Today"
                  ? todayTasks.filter((t) => !t.completed).length
                  : title === "Completed"
                    ? tasks.filter((t) => t.completed).length
                    : ""}
              </span>
            </Button>
          ))}
        </nav>
        <div className="sidebar-label">MY CATEGORIES</div>
        {categories.slice(1).map((c) => (
          <Button
            variant="ghost"
            key={c}
            className={`nav-item ${category === c ? "active" : ""}`}
            onClick={() => {
              setCategory(c);
              setView("All tasks");
            }}
          >
            <span className={`category-dot ${c.toLowerCase()}`} />
            {c}
            <span className="nav-count">
              {tasks.filter((t) => t.category === c && !t.completed).length}
            </span>
          </Button>
        ))}
        <div className="sidebar-bottom">
          <div className="small-note">
            <Sparkles size={20} />
            <div className="font-semibold text-xs mt-3">Small steps. Big things.</div>
            <p>
              You don’t have to do it all.
              <br />
              Just the next right thing.
            </p>
          </div>
          <Button variant="ghost" className="nav-item" asChild><Link to="/settings"><Settings size={17}/>Settings</Link></Button>
          <Button variant="ghost" className="nav-item" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>} {theme==='dark'?'Light mode':'Dark mode'}</Button>
          <div className="profile">
            <div className="avatar">S</div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold">{displayName}</div>
              <div className="text-[10px] text-muted-foreground mt-1">Personal workspace</div>
            </div>
            <ChevronDown size={14} />
          </div>
        </div>
      </aside>
      <div className="min-w-0">
        <header className="topbar">
          <div className="breadcrumb">
            My workspace
            <ChevronRight size={12} />
            <span className="text-foreground">{view}</span>
          </div>
          <div className="brand mobile-brand">
            <span className="brand-icon">
              <CheckCheck size={20} />
            </span>
            simin' todo.
          </div>
          <div className="topbar-tools">
            <label className="search">
              <Search size={16} />
              <input
                aria-label="Search tasks"
                placeholder="Search anything..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                title="Notifications"
                onClick={() => setNotifications(!notifications)}
              >
                <Bell size={18} />
              </Button>
              {notifications && (
                <div className="absolute right-0 top-12 z-20 w-64 rounded-lg border bg-card p-5 shadow-lg">
                  <strong className="text-xs">You're all caught up</strong>
                  <p className="text-xs text-muted-foreground mt-2">
                    A fresh day and {todayTasks.length - done} tasks to look forward to.
                  </p>
                </div>
              )}
            </div>
            <div className="account-tools">
              <Button variant="ghost" size="icon" title={theme==='dark'?'Light mode':'Dark mode'} aria-label={theme==='dark'?'Switch to light mode':'Switch to dark mode'} onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</Button>
              <Button variant="ghost" size="icon" asChild title="Settings"><Link to="/settings" aria-label="Settings"><Settings/></Link></Button>
              {user?<><Button variant="ghost" size="icon" asChild title="Account"><Link to="/settings" aria-label="Account"><span className="avatar">{displayName.charAt(0).toUpperCase()}</span></Link></Button><Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={signOut}><LogOut/></Button></>:<Button variant="outline" size="sm" asChild><Link to="/auth"><UserRound/>Sign in</Link></Button>}
            </div>
          </div>
        </header>
        <nav className="workspace-bar" aria-label="Workspace views">{navItems.map(({title,icon:Icon})=><Button key={title} variant="ghost" className={view===title?'bar-item active':'bar-item'} onClick={()=>{setView(title);setCategory('All');}}><Icon size={16}/><span>{title}</span></Button>)}{user&&!savedWorkspace&&<Button variant="link" asChild className="ml-auto"><Link to="/dashboard">My workspace<ArrowRight/></Link></Button>}</nav>
        <main className="workspace">
          <div className="page-heading">
            <div className="min-w-0">
              <h1>
                {view === "Today"
                  ? "Your day. Your way."
                  : view === "Completed"
                    ? "Look how far you’ve come."
                    : view === "Upcoming"
                      ? "Good things ahead."
                      : "Everything, in its place."}
              </h1>
              <p>
                Friday, December 11 <span className="mx-2">·</span> Let’s make room for what
                matters.
              </p>
            </div>
            <Button className="new-task" onClick={() => openForm()}>
              <Plus size={16} />
              <span>New task</span>
            </Button>
          </div>
          <section className="overview" aria-label="Daily overview">
            <div className="greeting-banner">
              <div className="relative z-10">
                <h2>
                  A good day starts here, {displayName.split(" ")[0]} <span className="text-wellness-foreground">☀</span>
                </h2>
                <p>
                  A clear mind. A little focus. A step forward.
                  <br />
                  You’ve got this — one task at a time.
                </p>
                <span className="mini-tag">
                  <Sparkles size={12} /> Make today a little meaningful
                </span>
              </div>
              <PlantArt />
            </div>
            <div className="progress-card">
              <div className="progress-ring">
                <svg viewBox="0 0 100 100">
                  <circle
                    className="ring-track"
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    strokeWidth="7"
                  />
                  <circle
                    className="ring-fill"
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${percent * 2.639} 263.9`}
                  />
                </svg>
                <div className="ring-label">
                  {percent}%<small>completed</small>
                </div>
              </div>
              <div className="progress-copy">
                <h3>Your daily momentum</h3>
                <p>
                  <strong className="text-foreground">
                    {done} of {todayTasks.length} tasks
                  </strong>{" "}
                  complete.
                  <br />
                  Every little win counts.
                </p>
                <div className="progress-legend">
                  <span className="flex items-center gap-1.5">
                    <span className="category-dot" />
                    Done
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Circle size={7} />
                    In progress
                  </span>
                </div>
              </div>
            </div>
          </section>
          <div className="content-grid">
            <section className="min-w-0">
              <div className="section-head">
                <h2>{view === "Today" ? "Your day, at a glance" : view}</h2>
                <div className="month-selector">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    aria-label="Previous week"
                    onClick={() => setWeekOffset((w) => w - 1)}
                  >
                    <ChevronLeft size={13} />
                  </Button>
                  {weekStart.toLocaleDateString("en", { month: "long", year: "numeric" })}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    aria-label="Next week"
                    onClick={() => setWeekOffset((w) => w + 1)}
                  >
                    <ChevronRight size={13} />
                  </Button>
                </div>
              </div>
              <div className="week-strip">
                {days.map((day) => (
                  <Button
                    key={day.date}
                    variant="ghost"
                    className={`day-button ${date === day.date ? "selected" : ""}`}
                    onClick={() => {
                      setDate(day.date);
                      setView("Today");
                    }}
                  >
                    {day.name}
                    <strong>{day.number}</strong>
                  </Button>
                ))}
              </div>
              <div className="filters">
                {categories.map((c) => (
                  <Button
                    key={c}
                    variant="ghost"
                    className={`filter-button ${category === c ? "active" : ""}`}
                    onClick={() => setCategory(c)}
                  >
                    {c === "All" ? "All tasks" : c}
                  </Button>
                ))}
                <span className="ml-auto text-[10px] text-muted-foreground shrink-0">
                  {visible.length} tasks
                </span>
              </div>
              <div className="task-list">{pending.map(renderTask)}</div>
              {completed.length > 0 && (
                <>
                  <div className="completed-heading">
                    <ChevronDown size={13} />
                    Completed{" "}
                    <span className="rounded bg-secondary px-1.5 py-0.5">{completed.length}</span>
                    <span className="flex-1 border-t border-border" />
                  </div>
                  <div className="task-list">{completed.map(renderTask)}</div>
                </>
              )}
              {visible.length === 0 && (
                <div className="empty-state">
                  <Flower2 className="mx-auto mb-3" size={28} />
                  <strong>No tasks here. A little breathing room.</strong>
                  <p className="mt-2">
                    {query ? "Try a different search." : "Add something to look forward to."}
                  </p>
                  <Button variant="link" onClick={() => openForm()}>
                    {" "}
                    <Plus size={14} />
                    Add a task
                  </Button>
                </div>
              )}
            </section>
            <aside className={`details-column ${mobileDetail ? "mobile-open" : ""}`}>
              {selected ? (
                <div className="detail-panel">
                  <div className="detail-top">
                    <span>TASK DETAILS</span>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        aria-label="Edit selected task"
                        title="Edit task"
                        onClick={() => openForm(selected)}
                      >
                        <MoreHorizontal size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        aria-label="Close task details"
                        title="Close details"
                        onClick={() => {
                          setSelectedId(null);
                          setMobileDetail(false);
                        }}
                      >
                        <X size={14} />
                      </Button>
                    </div>
                  </div>
                  <div className="detail-icon">
                    {selected.category === "Work" ? (
                      <Video size={22} />
                    ) : selected.category === "Wellness" ? (
                      <Flower2 size={22} />
                    ) : (
                      <CalendarDays size={22} />
                    )}
                  </div>
                  <h2>{selected.title}</h2>
                  <span className={`category-tag ${selected.category.toLowerCase()}`}>
                    {selected.category}
                  </span>
                  <span className={`priority inline-flex ml-3 ${selected.priority.toLowerCase()}`}>
                    <Flag size={10} />
                    {selected.priority} priority
                  </span>
                  <p className="detail-description">
                    {selected.description || "A little time for what matters."}
                  </p>
                  <div className="detail-dates">
                    <div>
                      <label>Start</label>
                      <span>
                        <Clock3 size={12} />
                        {formatTime(selected.time)}
                      </span>
                    </div>
                    <div>
                      <label>End</label>
                      <span>
                        <Clock3 size={12} />
                        {formatTime(selected.endTime)}
                      </span>
                    </div>
                  </div>
                  <div className="subtask-heading">
                    <h3>The small steps</h3>
                    <span>
                      {selected.subtasks.filter((s) => s.done).length}/{selected.subtasks.length}{" "}
                      done
                    </span>
                  </div>
                  {selected.subtasks.map((sub, i) => (
                    <Button
                      key={i}
                      variant="ghost"
                      className="subtask"
                      onClick={() =>
                        setTasks((ts) =>
                          ts.map((t) =>
                            t.id === selected.id
                              ? {
                                  ...t,
                                  subtasks: t.subtasks.map((s, j) =>
                                    j === i ? { ...s, done: !s.done } : s,
                                  ),
                                }
                              : t,
                          ),
                        )
                      }
                    >
                      {sub.done ? <CircleCheck size={16} /> : <Circle size={16} />}
                      <span className={sub.done ? "text-muted-foreground line-through" : ""}>
                        {sub.title}
                      </span>
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    className="text-[10px] text-muted-foreground mt-2 px-0"
                    onClick={() => setSubtaskOpen(true)}
                  >
                    <Plus size={13} />
                    Add a small step
                  </Button>
                  <div className="detail-bottom">
                    <Button variant="outline" onClick={() => openForm(selected)}>
                      Edit task
                      <ArrowRight size={13} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Delete selected task"
                      title="Delete task"
                      onClick={() => {
                        setTasks((ts) => ts.filter((t) => t.id !== selected.id));
                        setSelectedId(null);
                      }}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="detail-panel empty-state">
                  <ListTodo className="mx-auto mb-3" />
                  <p>Select a task to see its small steps.</p>
                </div>
              )}
              <div className="daily-note">
                <Sun size={23} />
                <p>
                  <strong>A gentle reminder</strong>Being productive isn’t about doing more.
                  <br />
                  It’s about making space for what matters.
                </p>
              </div>
            </aside>
          </div>
          {!savedWorkspace && <div className="demo-notice"><span>Preview workspace</span><Link to="/auth">Sign in to save your own tasks <ArrowRight size={12}/></Link></div>}
          <footer className="footer">
            Made for your everyday. And your someday. <span className="text-primary">✧</span>
          </footer>
        </main>
      </div>
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogTitle>{editing ? "A little fine-tuning" : "Make room for a new task"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the details and keep moving forward."
              : "One small step towards a good day."}
          </DialogDescription>
          <form onSubmit={saveTask} className="grid gap-4">
            <label className="form-field">
              Task title
              <Input
                name="title"
                defaultValue={editing?.title ?? ""}
                placeholder="What’s on your mind?"
                required
                autoFocus
                maxLength={120}
              />
            </label>
            <label className="form-field">
              Description
              <textarea
                name="description"
                defaultValue={editing?.description ?? ""}
                rows={3}
                placeholder="A few details..."
              />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="form-field">
                Category
                <select name="category" defaultValue={editing?.category ?? "Work"}>
                  {categories.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="form-field">
                Priority
                <select name="priority" defaultValue={editing?.priority ?? "Medium"}>
                  {["Low", "Medium", "High"].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
            </div>
            <label className="form-field">
              Date
              <Input type="date" name="date" required defaultValue={editing?.date ?? date} />
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="form-field">
                Start time
                <Input type="time" name="time" required defaultValue={editing?.time ?? "09:00"} />
              </label>
              <label className="form-field">
                End time
                <Input
                  type="time"
                  name="endTime"
                  required
                  defaultValue={editing?.endTime ?? "10:00"}
                />
              </label>
            </div>
            <Button type="submit" className="mt-2">
              <Plus size={16} />
              {editing ? "Save changes" : "Create task"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={subtaskOpen} onOpenChange={setSubtaskOpen}>
        <DialogContent className="max-w-sm">
          <DialogTitle>Add a small step</DialogTitle>
          <DialogDescription>Break it down into something doable.</DialogDescription>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!subtaskTitle.trim() || !selected) return;
              setTasks((ts) =>
                ts.map((t) =>
                  t.id === selected.id
                    ? {
                        ...t,
                        subtasks: [...t.subtasks, { title: subtaskTitle.trim(), done: false }],
                      }
                    : t,
                ),
              );
              setSubtaskTitle("");
              setSubtaskOpen(false);
            }}
          >
            <Input
              value={subtaskTitle}
              onChange={(e) => setSubtaskTitle(e.target.value)}
              placeholder="Your next small step"
              aria-label="Small step title"
              required
            />
            <Button type="submit">
              Add step
              <Plus size={14} />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/tasks`;
const STATUSES = ["Pending", "In Progress", "Completed"];
const emptyForm = { title: "", description: "", status: "Pending", dueDate: "" };

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadTasks() {
    try {
      setError("");
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (filter !== "All") query.set("status", filter);
      const data = await request(`${API}?${query.toString()}`);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(loadTasks, 250);
    return () => clearTimeout(timer);
  }, [search, filter]);

  const counts = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter((task) => task.status === "Pending").length,
    progress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length
  }), [tasks]);

  function updateForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (form.title.trim().length < 2) {
      setError("Please enter a title with at least 2 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    const payload = { ...form, title: form.title.trim(), dueDate: form.dueDate || null };

    try {
      if (editingId) {
        await request(`${API}/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload)
        });
        setNotice("Task updated successfully.");
      } else {
        await request(API, { method: "POST", body: JSON.stringify(payload) });
        setNotice("Task added successfully.");
      }
      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await request(`${API}/${id}`, { method: "DELETE" });
      setNotice("Task deleted successfully.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(task, status) {
    try {
      await request(`${API}/${task._id}`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✓</span> TaskFlow</div>
        <span className="top-note">Stay organized. Get things done.</span>
      </header>

      <section className="hero">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>Task Manager</h1>
          <p className="subtitle">Plan your day, track your progress, and finish strong.</p>
        </div>
        <div className="date-chip">{new Date().toLocaleDateString(undefined, {
          weekday: "long", month: "short", day: "numeric"
        })}</div>
      </section>

      <section className="stats" aria-label="Task summary">
        <article className="stat"><span>Total tasks</span><strong>{counts.total}</strong></article>
        <article className="stat"><span>Pending</span><strong>{counts.pending}</strong></article>
        <article className="stat"><span>In progress</span><strong>{counts.progress}</strong></article>
        <article className="stat"><span>Completed</span><strong>{counts.completed}</strong></article>
      </section>

      <section className="panel form-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{editingId ? "UPDATE DETAILS" : "MAKE IT HAPPEN"}</p>
            <h2>{editingId ? "Edit task" : "Create a task"}</h2>
          </div>
          {editingId && <button className="text-button" type="button" onClick={cancelEdit}>Cancel edit</button>}
        </div>

        <form onSubmit={handleSubmit}>
          <label>Task title *
            <input name="title" value={form.title} onChange={updateForm}
              placeholder="e.g. Prepare project presentation" maxLength="100" required />
          </label>
          <label>Description
            <textarea name="description" value={form.description} onChange={updateForm}
              placeholder="Add a few details..." rows="3" maxLength="500" />
          </label>
          <div className="form-row">
            <label>Status
              <select name="status" value={form.status} onChange={updateForm}>
                {STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label>Due date
              <input type="date" name="dueDate" value={form.dueDate} onChange={updateForm} />
            </label>
          </div>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? "Saving..." : editingId ? "Save changes" : "+ Add task"}
          </button>
        </form>
      </section>

      {error && <div className="alert error" role="alert">{error}</div>}
      {notice && <div className="alert success" role="status">{notice}</div>}

      <section className="tasks-section">
        <div className="section-heading task-heading">
          <div><p className="eyebrow">OVERVIEW</p><h2>Your tasks</h2></div>
          <span className="task-count">{tasks.length} shown</span>
        </div>
        <div className="toolbar">
          <input className="search" aria-label="Search tasks" value={search}
            onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks by title..." />
          <select aria-label="Filter tasks by status" value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="All">All statuses</option>
            {STATUSES.map((status) => <option key={status}>{status}</option>)}
          </select>
        </div>

        {loading ? <p className="empty">Loading tasks...</p> :
          tasks.length === 0 ? <div className="empty"><span>✦</span><h3>No tasks found</h3>
            <p>Add a task above or change your search/filter.</p></div> :
          <div className="task-grid">
            {tasks.map((task) => (
              <article className="task-card" key={task._id}>
                <div className="card-top">
                  <span className={`status status-${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span>
                  <div className="actions">
                    <button type="button" className="icon-button" onClick={() => startEdit(task)} aria-label={`Edit ${task.title}`}>Edit</button>
                    <button type="button" className="icon-button danger-text" onClick={() => deleteTask(task._id)} aria-label={`Delete ${task.title}`}>Delete</button>
                  </div>
                </div>
                <h3>{task.title}</h3>
                {task.description && <p className="description">{task.description}</p>}
                <div className="card-bottom">
                  <span>{task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</span>
                  <select aria-label={`Change status for ${task.title}`} value={task.status}
                    onChange={(e) => changeStatus(task, e.target.value)}>
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </select>
                </div>
              </article>
            ))}
          </div>}
      </section>
      <footer>TaskFlow · Built with React, Express, Node.js and MongoDB</footer>
    </main>
  );
}

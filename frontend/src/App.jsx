import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TASKS_API = `${API_BASE}/tasks`;
const AUTH_API = `${API_BASE}/auth`;
const STATUSES = ["Pending", "In Progress", "Completed"];
const emptyForm = { title: "", description: "", status: "Pending", dueDate: "" };

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }
  return data;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [authStatus, setAuthStatus] = useState("checking");
  const [authMode, setAuthMode] = useState("login");
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [csrfToken, setCsrfToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function getCsrfToken() {
    const data = await request(`${AUTH_API}/csrf`);
    setCsrfToken(data.csrfToken);
    return data.csrfToken;
  }

  async function loadTasks(signal) {
    try {
      setError("");
      const query = new URLSearchParams();
      if (search.trim()) query.set("search", search.trim());
      if (filter !== "All") query.set("status", filter);
      const data = await request(`${TASKS_API}?${query.toString()}`, { signal });
      setTasks(data);
    } catch (err) {
      if (err.name !== "AbortError") setError(err.message);
    } finally {
      if (!signal || !signal.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      try {
        await getCsrfToken();
        const data = await request(`${AUTH_API}/me`);
        if (active) {
          setUser(data.user);
          setAuthStatus("signedIn");
        }
      } catch (err) {
        if (!active) return;
        if (err.status !== 401) setError(err.message);
        setAuthStatus("signedOut");
        setLoading(false);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authStatus !== "signedIn") return undefined;
    const controller = new AbortController();
    const timer = setTimeout(() => loadTasks(controller.signal), 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [authStatus, search, filter]);

  const counts = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter((task) => task.status === "Pending").length,
    progress: tasks.filter((task) => task.status === "In Progress").length,
    completed: tasks.filter((task) => task.status === "Completed").length
  }), [tasks]);

  function updateForm(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const token = csrfToken || await getCsrfToken();
      const action = authMode === "register" ? "register" : "login";
      const data = await request(`${AUTH_API}/${action}`, {
        method: "POST",
        headers: { "X-CSRF-Token": token },
        body: JSON.stringify({ email, password })
      });
      setUser(data.user);
      setAuthStatus("signedIn");
      setPassword("");
      setNotice(authMode === "register" ? "Account created." : "Welcome back.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setSaving(true);
    setError("");
    try {
      const token = csrfToken || await getCsrfToken();
      await request(`${AUTH_API}/logout`, {
        method: "POST",
        headers: { "X-CSRF-Token": token }
      });
      setUser(null);
      setTasks([]);
      setForm(emptyForm);
      setEditingId(null);
      setAuthStatus("signedOut");
      setNotice("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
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
      const token = csrfToken || await getCsrfToken();
      if (editingId) {
        await request(`${TASKS_API}/${editingId}`, {
          method: "PUT",
          headers: { "X-CSRF-Token": token },
          body: JSON.stringify(payload)
        });
        setNotice("Task updated successfully.");
      } else {
        await request(TASKS_API, {
          method: "POST",
          headers: { "X-CSRF-Token": token },
          body: JSON.stringify(payload)
        });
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
      const token = csrfToken || await getCsrfToken();
      await request(`${TASKS_API}/${id}`, {
        method: "DELETE",
        headers: { "X-CSRF-Token": token }
      });
      setNotice("Task deleted successfully.");
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeStatus(task, status) {
    try {
      const token = csrfToken || await getCsrfToken();
      await request(`${TASKS_API}/${task._id}`, {
        method: "PUT",
        headers: { "X-CSRF-Token": token },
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

  if (authStatus === "checking") {
    return <main className="shell"><p className="empty">Checking your session...</p></main>;
  }

  if (authStatus === "signedOut") {
    return (
      <main className="shell">
        <header className="topbar">
          <div className="brand"><span className="brand-mark">✓</span> TaskFlow</div>
          <span className="top-note">Stay organized. Get things done.</span>
        </header>
        <section className="auth-panel panel">
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
          <p className="subtitle">Sign in to manage your personal tasks.</p>
          <form onSubmit={handleAuthSubmit}>
            <label>Email
              <input type="email" name="email" value={email} onChange={(event) => setEmail(event.target.value)}
                autoComplete="email" maxLength="254" required />
            </label>
            <label>Password
              <input type="password" name="password" value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
                minLength="8" maxLength="72" required />
            </label>
            {authMode === "register" && <p className="auth-hint">Use a password between 8 and 72 characters.</p>}
            <button className="primary-button" type="submit" disabled={saving}>
              {saving ? "Please wait..." : authMode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
          <button className="text-button auth-toggle" type="button" onClick={() => {
            setAuthMode(authMode === "login" ? "register" : "login");
            setError("");
          }}>
            {authMode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}
          </button>
          {error && <div className="alert error" role="alert">{error}</div>}
        </section>
        <footer>TaskFlow · Built with React, Express, Node.js and MongoDB</footer>
      </main>
    );
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">✓</span> TaskFlow</div>
        <div className="account-bar">
          <span className="top-note">{user.email}</span>
          <button className="text-button" type="button" onClick={handleLogout} disabled={saving}>Sign out</button>
        </div>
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
            onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks by title..." />
          <select aria-label="Filter tasks by status" value={filter} onChange={(event) => setFilter(event.target.value)}>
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
                    onChange={(event) => changeStatus(task, event.target.value)}>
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

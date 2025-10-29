import { useEffect, useState } from "react";
import { fetchProfile, fetchTasks, createTask, updateTask, deleteTask } from "../services/api";
import { useNavigate } from "react-router-dom";

type Task = {
  _id: string;
  title: string;
  description?: string;
  userId?: string;
  completed?: boolean;
  createdAt?: string;
};

const Dashboard = () => {
  const [profile, setProfile] = useState<{ name?: string; email?: string } | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [newTask, setNewTask] = useState({ title: "", description: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [editingDescription, setEditingDescription] = useState("");
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadProfileAndTasks = async (query = "") => {
    setLoading(true);
    try {
      const p = await fetchProfile();
      setProfile(p.user || p); // depending on backend shape
    } catch (err) {
      console.error(err);
      // token expired or unauthorized -> logout
      logout();
      return;
    }
    try {
      const t = await fetchTasks(query);
      setTasks(t.tasks || t); // backend may return {tasks: [...]}
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProfileAndTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    await loadProfileAndTasks(q);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      const created = await createTask(newTask.title, newTask.description);
      // if backend returns created task, add it to UI
      setTasks(prev => [created.task || created, ...prev]);
      setNewTask({ title: "", description: "" });
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (task: Task) => {
    setEditingId(task._id);
    setEditingTitle(task.title || "");
    setEditingDescription(task.description || "");
  };

  const saveEdit = async () => {
    if (!editingId) return;
    try {
      const updated = await updateTask(editingId, { title: editingTitle, description: editingDescription });
      setTasks(prev => prev.map(t => (t._id === editingId ? (updated.task || updated) : t)));
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this task?")) return;
    try {
      await deleteTask(id);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-gray-600">Welcome, <span className="font-bold">{profile?.name || profile?.email}</span></p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={logout} className="px-4 py-2 bg-red-500 cursor-pointer text-white rounded">Logout</button>
        </div>
      </header>

      <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <form onSubmit={handleSearch} className="flex gap-2 mb-4">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks..." className="flex-1 border p-2 rounded" />
            <button type="submit" className="px-9 bg-blue-600 text-white cursor-pointer rounded">Search</button>
            <button type="button" onClick={() => { setQ(""); loadProfileAndTasks(); }} className="px-9 cursor-pointer bg-gray-200 rounded">Clear</button>
          </form>

          <div className="bg-white p-4 rounded shadow">
            <form onSubmit={handleAdd} className="space-y-2 mb-4">
              <input value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="New task title" className="w-full border p-2 rounded" />
              <input value={newTask.description} onChange={(e) => setNewTask({ ...newTask, description: e.target.value })} placeholder="Description (optional)" className="w-full border p-2 rounded" />
              <div className="flex gap-2">
                <button type="submit" className="px-9 py-2 bg-green-600 text-white cursor-pointer rounded">Add Task</button>
                <button type="button" onClick={() => setNewTask({ title: "", description: "" })} className="px-9 py-2 cursor-pointer bg-gray-200 rounded">Reset</button>
              </div>
            </form>

            <div className="space-y-3">
              {tasks.length === 0 && <p className="text-gray-500">No tasks found.</p>}
              {tasks.map(task => (
                <div key={task._id} className="p-3 border rounded flex justify-between items-start">
                  <div className="flex-1">
                    {editingId === task._id ? (
                      <>
                        <input value={editingTitle} onChange={(e) => setEditingTitle(e.target.value)} className="w-full border p-1 rounded mb-1" />
                        <input value={editingDescription} onChange={(e) => setEditingDescription(e.target.value)} className="w-full border p-1 rounded mb-1" />
                      </>
                    ) : (
                      <>
                        <h3 className="font-semibold">{task.title}</h3>
                        <p className="text-sm text-gray-600">{task.description}</p>
                      </>
                    )}
                  </div>

                  <div className="ml-4 flex flex-col gap-2">
                    {editingId === task._id ? (
                      <>
                        <button onClick={saveEdit} className="px-9 py-1 bg-blue-600 cursor-pointer text-white rounded">Save</button>
                        <button onClick={() => setEditingId(null)} className="px-9 py-1 cursor-pointer bg-gray-200 rounded">Cancel</button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => startEdit(task)} className="px-9 py-1 bg-yellow-400 cursor-pointer text-white rounded">Edit</button>
                        <button onClick={() => handleDelete(task._id)} className="px-9 py-1 bg-red-500 cursor-pointer text-white rounded">Delete</button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Profile</h3>
          <p><span className="text-gray-600">Name: </span>{profile?.name}</p>
          <p><span className="text-gray-600">Email: </span>{profile?.email}</p>
          <p className="mt-3 text-3xl text-gray-500">Tasks: {tasks.length}</p>
        </aside>
      </section>
    </div>
  );
};

export default Dashboard;

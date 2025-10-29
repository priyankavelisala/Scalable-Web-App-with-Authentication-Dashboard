


// src/services/api.ts
export const API_BASE = "http://localhost:5000/api";

const handleResponse = async (res: Response) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "API error");
  return data;
};

export const registerUser = async (name: string, email: string, password: string) => {
  const res = await fetch(`${API_BASE}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return handleResponse(res);
};

export const loginUser = async (email: string, password: string) => {
  const res = await fetch(`${API_BASE}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res); // should return { token, user }
};

// ✅ helper for headers
const getAuthHeaders = (): Record<string, string> => {
  const token = localStorage.getItem("token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};



// PROFILE
export const fetchProfile = async () => {
  const res = await fetch(`${API_BASE}/users/profile`, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};


// TASKS (sample entity = tasks)
export const fetchTasks = async (query = "") => {
  const url = `${API_BASE}/tasks${query ? `?q=${encodeURIComponent(query)}` : ""}`;
  const res = await fetch(url, {
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};


export const createTask = async (title: string, description: string) => {
  const res = await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify({ title, description }),
  });
  return handleResponse(res);
};


export const updateTask = async (
  id: string,
  updates: Partial<{ title: string; description: string; completed: boolean }>
) => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PUT",
    headers: getAuthHeaders(),
    body: JSON.stringify(updates),
  });
  return handleResponse(res);
};


export const deleteTask = async (id: string) => {
  const res = await fetch(`${API_BASE}/tasks/${id}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  return handleResponse(res);
};


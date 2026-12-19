const API_URL = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "https://codealphaecommercestore-production-8ee112be.up.railway.app/api";
const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

// Use this for every request to the backend
export async function api(path, { method = "GET", body } = {}) {
  const token = getToken();
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // express-validator errors arrive as a list
    const details = data.errors?.map((e) => e.message).join(". ");
    const error = new Error(details || data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}

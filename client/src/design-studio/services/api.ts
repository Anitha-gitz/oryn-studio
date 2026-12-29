import type {
  AuthUser,
  ProjectSettings,
  SavedProjectSummary,
} from "../types/design.types";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const TOKEN_KEY = "oryn_auth_token";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);
export const setStoredToken = (token: string | null) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export const api = {
  health: () =>
    request<{ status: string; dbConnected: boolean; service: string }>("/health"),

  register: (name: string, email: string, password: string) =>
    request<{ token: string; user: AuthUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    }),

  login: (email: string, password: string) =>
    request<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  me: () => request<{ user: AuthUser }>("/auth/me"),

  listProjects: () =>
    request<{ projects: SavedProjectSummary[] }>("/projects"),

  getProject: (id: string) =>
    request<{ project: SavedProjectSummary }>(`/projects/${id}`),

  getSharedProject: (token: string) =>
    request<{ project: SavedProjectSummary }>(`/projects/shared/${token}`),

  createProject: (payload: {
    name: string;
    description?: string;
    floors?: unknown[];
    rooms: unknown[];
    balconies?: unknown[];
    customWalls: unknown[];
    customFloors?: unknown[];
    annotations: unknown[];
    mergedWallPairs?: string[];
    separateWallPairs?: string[];
    settings: ProjectSettings;
  }) =>
    request<{ project: SavedProjectSummary }>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  updateProject: (
    id: string,
    payload: Partial<{
      name: string;
      description: string;
      floors: unknown[];
      rooms: unknown[];
      balconies: unknown[];
      customWalls: unknown[];
      customFloors: unknown[];
      annotations: unknown[];
      mergedWallPairs: string[];
      separateWallPairs: string[];
      settings: ProjectSettings;
    }>
  ) =>
    request<{ project: SavedProjectSummary }>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),

  deleteProject: (id: string) =>
    request<{ deleted: boolean; id: string }>(`/projects/${id}`, {
      method: "DELETE",
    }),

  duplicateProject: (id: string) =>
    request<{ project: SavedProjectSummary }>(`/projects/${id}/duplicate`, {
      method: "POST",
    }),

  shareProject: (id: string, isShared = true) =>
    request<{ isShared: boolean; shareToken: string; sharePath: string | null }>(
      `/projects/${id}/share`,
      {
        method: "POST",
        body: JSON.stringify({ isShared }),
      }
    ),

  uploadAsset: (folder: "models" | "textures" | "renders", file: File) => {
    const formData = new FormData();
    formData.append("file", file);
    return request<{ url: string; filename: string; originalName: string }>(
      `/assets/upload/${folder}`,
      {
        method: "POST",
        body: formData,
      }
    );
  },
};

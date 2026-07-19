// CampusIQ — client-side data layer.
// Talks to the real Laravel API instead of localStorage.

const API_URL = "http://localhost:8000/api";
const TOKEN_KEY = "campusiq.token";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}
function setToken(t) {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
}

function formatErrors(data) {
  if (data?.errors) return Object.values(data.errors).flat().join(" ");
  return data?.message || "Request failed";
}

async function request(path, { method = "GET", body, isForm = false } = {}) {
  const headers = { Accept: "application/json" };
  if (!isForm) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* no JSON body (e.g. 204) */
  }

  if (!res.ok) {
    if (res.status === 401) setToken(null); // expired/invalid token
    throw new Error(formatErrors(data) || `Request failed (${res.status})`);
  }
  return data;
}

// Laravel sometimes paginates ({data: [...], meta...}), sometimes returns a plain array.
function unwrap(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function normalizeUser(u) {
  if (!u) return null;
  const profile = u.profile || {};
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    student_id: profile.student_id ?? u.student_id ?? "—",
    department: profile.department ?? u.department ?? "",
    year: profile.year ?? u.year ?? null,
    phone: profile.phone ?? u.phone ?? "",
  };
}

export const api = {
  async resetDemoData() {
    console.warn("resetDemoData is a no-op against the real API.");
  },

  // ---- Auth ----
  async login(email, password) {
    const data = await request("/login", { method: "POST", body: { email, password } });
    setToken(data.token);
    return normalizeUser(data.user);
  },
  async register({ name, email, password, student_id, department, year }) {
    const data = await request("/register", {
      method: "POST",
      body: { name, email, password, student_id, department, year },
    });
    setToken(data.token);
    return normalizeUser(data.user);
  },
  async logoutRemote() {
    try {
      await request("/logout", { method: "POST" });
    } finally {
      setToken(null);
    }
  },
  async updateProfile(userId, patch) {
    const data = await request("/profile", { method: "PUT", body: patch });
    return normalizeUser(data.user ?? data);
  },

  async requestPasswordReset(email) {
    return await request("/forgot-password", { method: "POST", body: { email } });
  },
  async resetPassword({ email, code, password, passwordConfirmation }) {
    return await request("/reset-password", {
      method: "POST",
      body: { email, code, password, password_confirmation: passwordConfirmation },
    });
  },

  async verifyResetCode(email, code) {
    return await request("/verify-reset-code", { method: "POST", body: { email, code } });
  },
  // ---- Announcements ----
  async getAnnouncements() {
    return unwrap(await request("/announcements"));
  },
  async createAnnouncement({ title, content, author }) {
    return await request("/announcements", { method: "POST", body: { title, content, author } });
  },
  async deleteAnnouncement(id) {
    await request(`/announcements/${id}`, { method: "DELETE" });
  },

  // ---- Study materials ----
  async getMaterials() {
    return unwrap(await request("/materials"));
  },
  async uploadMaterial(formData) {
    return await request("/materials", { method: "POST", body: formData, isForm: true });
  },
  async downloadMaterial(id, filename) {
    const token = getToken();
    const res = await fetch(`${API_URL}/materials/${id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error("Download failed — the file may still be pending approval.");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "download";
    a.click();
    URL.revokeObjectURL(url);
  },
  async setMaterialApproval(id, approved) {
    await request(`/materials/${id}/approve`, { method: "PATCH", body: { approved } });
  },
  async deleteMaterial(id) {
    await request(`/materials/${id}`, { method: "DELETE" });
  },

  // ---- Lost & found ----
  async getLostFound() {
    return unwrap(await request("/lost-found"));
  },
  async createLostFound(data) {
    return await request("/lost-found", { method: "POST", body: data });
  },
  async updateLostFoundStatus(id, status) {
    await request(`/lost-found/${id}`, { method: "PUT", body: { status } });
  },

  // ---- Clubs ----
  async getClubs() {
    return unwrap(await request("/clubs"));
  },
  async createClub(data) {
    return await request("/clubs", { method: "POST", body: data });
  },
  async deleteClub(id) {
    await request(`/clubs/${id}`, { method: "DELETE" });
  },

  // ---- Schedule ----
  async getSchedule(userId) {
    return unwrap(await request("/schedule"));
  },
  async addSchedule(userId, data) {
    return await request("/schedule", { method: "POST", body: data });
  },
  async deleteSchedule(id) {
    await request(`/schedule/${id}`, { method: "DELETE" });
  },

  // ---- GPA ----
  gradePoints: { "A+": 4.0, A: 4.0, "A-": 3.75, "B+": 3.5, B: 3.0, "B-": 2.75, "C+": 2.5, C: 2.0, "C-": 1.75, D: 1.0, F: 0.0 },

  async calculateGpa(courses) {
    return await request("/gpa/calculate", { method: "POST", body: { courses } });
  },
  async predictCgpa({ currentCgpa, completedCredits, targetCgpa, semesterCredits }) {
    return await request("/gpa/predict", {
      method: "POST",
      body: {
        current_cgpa: currentCgpa,
        completed_credits: completedCredits,
        target_cgpa: targetCgpa,
        semester_credits: semesterCredits,
      },
    });
  },
  async saveGpaRecord(userId, record) {
    return await request("/gpa/records", { method: "POST", body: record });
  },
  async getGpaRecords(userId) {
    return unwrap(await request("/gpa/records"));
  },

  // ---- Assistant ----
  async assistantChat(message) {
    const data = await request("/assistant/chat", { method: "POST", body: { message } });
    return data.reply ?? data.answer ?? data.message ?? "";
  },

  // ---- Discussions ----
  async getDiscussions() {
    return unwrap(await request("/discussions"));
  },
  async createDiscussion(body) {
    return await request("/discussions", { method: "POST", body: { body } });
  },
  async deleteDiscussion(id) {
    await request(`/discussions/${id}`, { method: "DELETE" });
  },
  async reactToDiscussion(id, emoji) {
    return await request(`/discussions/${id}/react`, { method: "POST", body: { emoji } });
  },
  async postAnswer(questionId, body, replyToId) {
    return await request(`/discussions/${questionId}/answers`, {
      method: "POST",
      body: { body, reply_to_id: replyToId || null },
    });
  },
  async deleteAnswer(id) {
    await request(`/discussions/answers/${id}`, { method: "DELETE" });
  },
  async reactToAnswer(id, emoji) {
    return await request(`/discussions/answers/${id}/react`, { method: "POST", body: { emoji } });
  },
  async getUnreadDiscussionsCount() {
    const data = await request("/discussions/unread-count");
    return data.unread;
  },
  async markDiscussionsRead() {
    return await request("/discussions/mark-read", { method: "POST" });
  },
  // ---- Admin: users ----
  async getUsers() {
    return unwrap(await request("/users"));
  },
  async deleteUser(id) {
    await request(`/users/${id}`, { method: "DELETE" });
  },
};
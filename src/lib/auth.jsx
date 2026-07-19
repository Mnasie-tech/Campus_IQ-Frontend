import { createContext, useContext, useEffect, useRef, useState } from "react";
import { api, getToken } from "./store";

const AuthContext = createContext(null);
const SESSION_KEY = "campusiq.session";
const POLL_MS = 20000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [unreadDiscussions, setUnreadDiscussions] = useState(0);
  const pollRef = useRef(null);

  useEffect(() => {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw && getToken()) {
      try {
        setUser(JSON.parse(raw));
      } catch {
        /* ignore */
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!user) {
      setUnreadDiscussions(0);
      if (pollRef.current) clearInterval(pollRef.current);
      return;
    }
    refreshUnread();
    pollRef.current = setInterval(refreshUnread, POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [user?.id]);

  function refreshUnread() {
    api.getUnreadDiscussionsCount().then(setUnreadDiscussions).catch(() => {});
  }

  function clearUnread() {
    setUnreadDiscussions(0);
    api.markDiscussionsRead().catch(() => {});
  }

  async function login(email, password) {
    const u = await api.login(email, password);
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    return u;
  }

  async function register(payload) {
    const u = await api.register(payload);
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    return u;
  }

  function logout() {
    api.logoutRemote().catch(() => {});
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }

  function refresh(patch) {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
      return next;
    });
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, refresh, unreadDiscussions, refreshUnread, clearUnread }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
import { NavLink } from "react-router-dom";
import Logo from "./Logo";

import {
  LayoutGrid, Megaphone, BookOpen, Search, Users2, CalendarDays,
  Calculator, MessageCircleQuestion, UserRound, LogOut, ShieldCheck, MessagesSquare,
} from "lucide-react";
import { useAuth } from "../lib/auth";

const items = [
  { to: "/", label: "Dashboard", code: "CIQ-100", icon: LayoutGrid, end: true },
  { to: "/announcements", label: "Announcements", code: "CIQ-110", icon: Megaphone },
  { to: "/materials", label: "Study Materials", code: "CIQ-120", icon: BookOpen },
  { to: "/lost-found", label: "Lost & Found", code: "CIQ-130", icon: Search },
  { to: "/clubs", label: "Clubs", code: "CIQ-140", icon: Users2 },
  { to: "/schedule", label: "Study Schedule", code: "CIQ-150", icon: CalendarDays },
  { to: "/gpa", label: "GPA Tools", code: "CIQ-160", icon: Calculator },
  { to: "/assistant", label: "CampusIQ Assistant", code: "CIQ-170", icon: MessageCircleQuestion },
  { to: "/discussions", label: "Discussions", code: "CIQ-180", icon: MessagesSquare },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout, unreadDiscussions } = useAuth();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-ink/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed z-40 inset-y-0 left-0 w-72 shrink-0 border-r border-rule bg-card flex flex-col
        transform transition-transform lg:translate-x-0 lg:static lg:z-auto
        ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="px-6 pt-7 pb-5 border-b border-rule">
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-10" />
            <div>
              <p className="font-display text-lg leading-tight text-ink">CampusIQ</p>
              <p className="seal text-[10px] uppercase text-ink-soft/70">Student Ledger</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map(({ to, label, code, icon: Icon, end }) => {
            const showBadge = to === "/discussions" && unreadDiscussions > 0;
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                    isActive
                      ? "bg-ink text-paper"
                      : "text-ink-soft hover:bg-paper-dim"
                  }`
                }
              >
                <Icon size={17} strokeWidth={2} className="shrink-0" />
                <span className="flex-1 text-left">{label}</span>
                {showBadge ? (
                  <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-crimson text-white text-[10px] font-semibold flex items-center justify-center">
                    {unreadDiscussions > 99 ? "99+" : unreadDiscussions}
                  </span>
                ) : (
                  <span className="seal text-[10px] opacity-50 group-hover:opacity-80">{code}</span>
                )}
              </NavLink>
            );
          })}

          {user?.role === "admin" && (
            <NavLink
              to="/admin"
              onClick={onClose}
              className={({ isActive }) =>
                `mt-3 flex items-center gap-3 rounded-md px-3 py-2.5 text-sm border transition-colors ${
                  isActive
                    ? "bg-brass text-ink border-brass"
                    : "border-brass/40 text-brass hover:bg-brass-soft/40"
                }`
              }
            >
              <ShieldCheck size={17} strokeWidth={2} />
              <span className="flex-1 text-left">Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div className="border-t border-rule p-3 space-y-1">
          <NavLink
            to="/profile"
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm ${
                isActive ? "bg-paper-dim text-ink" : "text-ink-soft hover:bg-paper-dim"
              }`
            }
          >
            <UserRound size={17} />
            <span className="flex-1 text-left truncate">{user?.name}</span>
          </NavLink>
          <button
            onClick={logout}
            className="w-full flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-crimson hover:bg-crimson-soft/40"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>
    </>
  );
}

import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const TITLES = {
  "/": ["Dashboard", "Your academic day at a glance"],
  "/announcements": ["Announcements", "Official updates from the administration"],
  "/materials": ["Study Materials", "Shared lecture notes, past exams, and assignments"],
  "/lost-found": ["Lost & Found", "Report and search for campus items"],
  "/clubs": ["Clubs", "Student-run clubs and how to join them"],
  "/schedule": ["Study Schedule", "Your weekly timetable"],
  "/gpa": ["GPA Tools", "Calculate your GPA and predict your CGPA"],
  "/assistant": ["CampusIQ Assistant", "Ask a question about the platform or your studies"],
  "/profile": ["Profile", "Manage your personal information"],
  "/admin": ["Admin Console", "Manage users and platform content"],
};

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const [title, subtitle] = TITLES[pathname] || ["CampusIQ", ""];

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar title={title} subtitle={subtitle} onMenu={() => setOpen(true)} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

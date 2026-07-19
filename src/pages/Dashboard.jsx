import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Megaphone, BookOpen, Search, CalendarClock, ArrowUpRight } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, Badge } from "../components/ui";

export default function Dashboard() {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [lostFound, setLostFound] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getAnnouncements(),
      api.getMaterials(),
      api.getLostFound(),
      api.getSchedule(user.id),
    ]).then(([a, m, lf, sc]) => {
      setAnnouncements(a);
      setMaterials(m);
      setLostFound(lf);
      setSchedule(sc);
      setLoading(false);
    });
  }, [user.id]);

  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const todaysClasses = schedule.filter((s) => s.day === today).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const openLostFound = lostFound.filter((l) => l.status === "open").length;

  const stats = [
    { label: "Announcements", value: announcements.length, to: "/announcements", icon: Megaphone },
    { label: "Study Materials", value: materials.length, to: "/materials", icon: BookOpen },
    { label: "Open Lost & Found", value: openLostFound, to: "/lost-found", icon: Search },
    { label: "Classes Today", value: todaysClasses.length, to: "/schedule", icon: CalendarClock },
  ];

  return (
    <div className="p-5 sm:p-8 max-w-6xl mx-auto space-y-8">
      <Card className="p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brass-soft/40" />
        <p className="seal text-xs uppercase text-brass">{today}, welcome back</p>
        <h2 className="font-display text-3xl sm:text-4xl text-ink mt-1">{user.name.split(" ")[0]}'s Ledger</h2>
        <p className="text-sm text-ink-soft/80 mt-2 max-w-lg">
          {user.department} · Year {user.year} · {user.student_id}
        </p>
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, to, icon: Icon }) => (
          <Link key={label} to={to}>
            <Card className="p-4 h-full hover:border-brass transition-colors group">
              <div className="flex items-center justify-between mb-3">
                <Icon size={18} className="text-brass" />
                <ArrowUpRight size={14} className="text-ink-soft/40 group-hover:text-brass transition-colors" />
              </div>
              <p className="font-display text-3xl text-ink">{loading ? "—" : value}</p>
              <p className="text-xs text-ink-soft/70 mt-1">{label}</p>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-ink">Recent Announcements</h3>
            <Link to="/announcements" className="text-xs text-brass hover:underline">View all</Link>
          </div>
          <ul className="space-y-3">
            {announcements.slice(0, 3).map((a) => (
              <li key={a.id} className="border-b border-rule last:border-0 pb-3 last:pb-0">
                <p className="text-sm font-medium text-ink">{a.title}</p>
                <p className="text-xs text-ink-soft/70 mt-0.5">{a.author} · {a.created_at}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg text-ink">Today's Classes</h3>
            <Link to="/schedule" className="text-xs text-brass hover:underline">Full schedule</Link>
          </div>
          {todaysClasses.length === 0 ? (
            <p className="text-sm text-ink-soft/70">No classes scheduled for today. Enjoy the free time.</p>
          ) : (
            <ul className="space-y-3">
              {todaysClasses.map((c) => (
                <li key={c.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-ink">{c.course_name}</p>
                    <p className="text-xs text-ink-soft/70">{c.location}</p>
                  </div>
                  <Badge tone="sage">{c.start_time}–{c.end_time}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

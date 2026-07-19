import { useEffect, useState } from "react";
import { Trash2, Check, RotateCcw } from "lucide-react";
import { api } from "../lib/store";
import { useAuth } from "../lib/auth";
import { Card, Badge, Button, Input, TextArea, EmptyState } from "../components/ui";

const TABS = ["Users", "Materials", "Announcements", "Clubs", "Lost & Found"];

export default function Admin() {
  const { user: me } = useAuth();
  const [tab, setTab] = useState("Users");

  const [users, setUsers] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [lostFound, setLostFound] = useState([]);
  const [loading, setLoading] = useState(true);

  function loadAll() {
    setLoading(true);
    Promise.all([
      api.getUsers(),
      api.getMaterials(),
      api.getAnnouncements(),
      api.getClubs(),
      api.getLostFound(),
    ]).then(([u, m, a, c, lf]) => {
      setUsers(u);
      setMaterials(m);
      setAnnouncements(a);
      setClubs(c);
      setLostFound(lf);
      setLoading(false);
    });
  }
  useEffect(loadAll, []);

  const pending = materials.filter((m) => !m.approved);

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div>
        <p className="seal text-xs uppercase text-brass">Admin Console</p>
        <h2 className="font-display text-2xl text-ink mt-1">Platform management</h2>
      </div>

      <div className="grid sm:grid-cols-4 gap-4">
        <Card className="p-4"><p className="font-display text-3xl text-ink">{loading ? "-" : users.length}</p><p className="text-xs text-ink-soft/70 mt-1">Users</p></Card>
        <Card className="p-4"><p className="font-display text-3xl text-crimson">{loading ? "-" : pending.length}</p><p className="text-xs text-ink-soft/70 mt-1">Pending materials</p></Card>
        <Card className="p-4"><p className="font-display text-3xl text-ink">{loading ? "-" : announcements.length}</p><p className="text-xs text-ink-soft/70 mt-1">Announcements</p></Card>
        <Card className="p-4"><p className="font-display text-3xl text-ink">{loading ? "-" : clubs.length}</p><p className="text-xs text-ink-soft/70 mt-1">Clubs</p></Card>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {TABS.map((t) => (
          <Button key={t} variant={tab === t ? "primary" : "ghost"} onClick={() => setTab(t)}>
            {t}
          </Button>
        ))}
      </div>

      {tab === "Users" && <UsersTab users={users} me={me} reload={loadAll} />}
      {tab === "Materials" && <MaterialsTab materials={materials} reload={loadAll} />}
      {tab === "Announcements" && <AnnouncementsTab items={announcements} me={me} reload={loadAll} />}
      {tab === "Clubs" && <ClubsTab items={clubs} reload={loadAll} />}
      {tab === "Lost & Found" && <LostFoundTab items={lostFound} reload={loadAll} />}
    </div>
  );
}

// ---- Users ----
function UsersTab({ users, me, reload }) {
  async function remove(id) {
    if (id === me?.id) return; // can't delete yourself
    if (!confirm("Remove this user?")) return;
    await api.deleteUser(id);
    reload();
  }

  if (!users.length) return <EmptyState title="No users yet" />;

  return (
    <Card className="p-5">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs seal uppercase text-ink-soft/60 border-b border-rule">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Role</th>
              <th className="py-2 pr-4">Department</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-rule last:border-0">
                <td className="py-2.5 pr-4 text-ink">{u.name}</td>
                <td className="py-2.5 pr-4 text-ink-soft/80">{u.email}</td>
                <td className="py-2.5 pr-4"><Badge tone={u.role === "admin" ? "brass" : "sage"}>{u.role}</Badge></td>
                <td className="py-2.5 pr-4 text-ink-soft/80">{u.department}</td>
                <td className="py-2.5 text-right">
                  {u.id !== me?.id && (
                    <button onClick={() => remove(u.id)} className="text-ink-soft/50 hover:text-crimson">
                      <Trash2 size={14} />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

// ---- Materials ----
function MaterialsTab({ materials, reload }) {
  async function approve(id, val) {
    await api.setMaterialApproval(id, val);
    reload();
  }
  async function remove(id) {
    if (!confirm("Delete this material?")) return;
    await api.deleteMaterial(id);
    reload();
  }

  if (!materials.length) return <EmptyState title="No materials uploaded yet" />;

  return (
    <Card className="p-5">
      <ul className="divide-y divide-rule">
        {materials.map((m) => (
          <li key={m.id} className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{m.title}</p>
              <p className="text-xs text-ink-soft/70">{m.course_name} - uploaded by {m.uploaded_by}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={m.approved ? "sage" : "crimson"}>{m.approved ? "Approved" : "Pending"}</Badge>
              {!m.approved && (
                <Button variant="brass" onClick={() => approve(m.id, true)}>
                  <Check size={14} /> Approve
                </Button>
              )}
              <button onClick={() => remove(m.id)} className="text-ink-soft/50 hover:text-crimson">
                <Trash2 size={14} />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---- Announcements ----
function AnnouncementsTab({ items, me, reload }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);

  async function post(e) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setPosting(true);
    try {
      await api.createAnnouncement({ title, content, author: me?.name || "Administration" });
      setTitle("");
      setContent("");
      reload();
    } finally {
      setPosting(false);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this announcement?")) return;
    await api.deleteAnnouncement(id);
    reload();
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <p className="font-display text-lg text-ink mb-3">Post an announcement</p>
        <form onSubmit={post} className="space-y-3">
          <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <TextArea placeholder="Content" rows={3} value={content} onChange={(e) => setContent(e.target.value)} required />
          <Button type="submit" variant="brass" disabled={posting}>{posting ? "Posting..." : "Post announcement"}</Button>
        </form>
      </Card>

      <Card className="p-5">
        {items.length === 0 ? (
          <EmptyState title="No announcements yet" />
        ) : (
          <ul className="divide-y divide-rule">
            {items.map((a) => (
              <li key={a.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">{a.title}</p>
                  <p className="text-xs text-ink-soft/70 mt-0.5">{a.author} - {a.created_at}</p>
                </div>
                <button onClick={() => remove(a.id)} className="text-ink-soft/50 hover:text-crimson shrink-0">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

// ---- Clubs ----
function ClubsTab({ items, reload }) {
  const [form, setForm] = useState({ name: "", description: "", category: "", meeting_day: "", contact: "" });
  const [posting, setPosting] = useState(false);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function create(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setPosting(true);
    try {
      await api.createClub(form);
      setForm({ name: "", description: "", category: "", meeting_day: "", contact: "" });
      reload();
    } finally {
      setPosting(false);
    }
  }

  async function remove(id) {
    if (!confirm("Delete this club?")) return;
    await api.deleteClub(id);
    reload();
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <p className="font-display text-lg text-ink mb-3">Register a club</p>
        <form onSubmit={create} className="grid sm:grid-cols-2 gap-3">
          <Input placeholder="Club name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
          <Input placeholder="Category" value={form.category} onChange={(e) => set("category", e.target.value)} />
          <Input placeholder="Meeting day / time" value={form.meeting_day} onChange={(e) => set("meeting_day", e.target.value)} />
          <Input placeholder="Contact email" value={form.contact} onChange={(e) => set("contact", e.target.value)} />
          <TextArea className="sm:col-span-2" placeholder="Description" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} />
          <Button type="submit" variant="brass" disabled={posting} className="sm:col-span-2 justify-self-start">
            {posting ? "Saving..." : "Add club"}
          </Button>
        </form>
      </Card>

      <Card className="p-5">
        {items.length === 0 ? (
          <EmptyState title="No clubs registered yet" />
        ) : (
          <ul className="divide-y divide-rule">
            {items.map((c) => (
              <li key={c.id} className="py-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">{c.name}</p>
                  <p className="text-xs text-ink-soft/70 mt-0.5">{c.category} - {c.meeting_day}</p>
                </div>
                <button onClick={() => remove(c.id)} className="text-ink-soft/50 hover:text-crimson shrink-0">
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

// ---- Lost & Found ----
function LostFoundTab({ items, reload }) {
  async function toggle(item) {
    await api.updateLostFoundStatus(item.id, item.status === "open" ? "resolved" : "open");
    reload();
  }

  if (!items.length) return <EmptyState title="No lost & found reports" />;

  return (
    <Card className="p-5">
      <ul className="divide-y divide-rule">
        {items.map((i) => (
          <li key={i.id} className="py-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-ink">{i.title}</p>
              <p className="text-xs text-ink-soft/70">{i.location} - reported by {i.posted_by}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={i.status === "open" ? "crimson" : "sage"}>{i.status}</Badge>
              <Button variant="ghost" onClick={() => toggle(i)}>
                <RotateCcw size={14} /> Mark {i.status === "open" ? "resolved" : "open"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
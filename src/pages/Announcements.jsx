import { useEffect, useState } from "react";
import { Plus, Trash2, Search as SearchIcon } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState, Input, TextArea, FieldLabel, Button } from "../components/ui";

export default function Announcements() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ title: "", content: "" });
  const [showForm, setShowForm] = useState(false);

  function load() {
    setLoading(true);
    api.getAnnouncements().then((a) => {
      setItems(a);
      setLoading(false);
    });
  }
  useEffect(load, []);

  const filtered = items.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.content.toLowerCase().includes(query.toLowerCase())
  );

  async function submit(e) {
    e.preventDefault();
    await api.createAnnouncement({ ...form, author: user.name });
    setForm({ title: "", content: "" });
    setShowForm(false);
    load();
  }

  async function remove(id) {
    await api.deleteAnnouncement(id);
    load();
  }

  return (
    <div className="p-5 sm:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/50" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search announcements…" className="pl-9" />
        </div>
        {user.role === "admin" && (
          <Button onClick={() => setShowForm((s) => !s)} variant="brass">
            <Plus size={16} /> New announcement
          </Button>
        )}
      </div>

      {showForm && (
        <Card className="p-5 rise">
          <form onSubmit={submit} className="space-y-3">
            <div>
              <FieldLabel>Title</FieldLabel>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Content</FieldLabel>
              <TextArea required rows={3} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </div>
            <Button type="submit">Publish announcement</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-ink-soft/70">Loading announcements…</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No announcements match your search" hint="Try a different keyword." />
      ) : (
        <ul className="space-y-4">
          {filtered.map((a) => (
            <li key={a.id}>
              <Card className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-lg text-ink">{a.title}</p>
                    <p className="text-xs seal uppercase text-brass mt-1">{a.author} · {a.created_at}</p>
                  </div>
                  {user.role === "admin" && (
                    <button onClick={() => remove(a.id)} className="text-ink-soft/50 hover:text-crimson shrink-0">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                <p className="text-sm text-ink-soft mt-3 leading-relaxed">{a.content}</p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

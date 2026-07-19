import { useEffect, useState } from "react";
import { Plus, Trash2, Users2, Mail, Clock3 } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState, Input, TextArea, FieldLabel, Button } from "../components/ui";

export default function Clubs() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "", meeting_day: "", contact: "" });

  function load() {
    setLoading(true);
    api.getClubs().then((c) => { setItems(c); setLoading(false); });
  }
  useEffect(load, []);

  async function submit(e) {
    e.preventDefault();
    await api.createClub(form);
    setForm({ name: "", description: "", category: "", meeting_day: "", contact: "" });
    setShowForm(false);
    load();
  }

  async function remove(id) {
    await api.deleteClub(id);
    load();
  }

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft/80">Discover student-run clubs and how to join them.</p>
        {user.role === "admin" && (
          <Button onClick={() => setShowForm((s) => !s)} variant="brass"><Plus size={16} /> Add club</Button>
        )}
      </div>

      {showForm && (
        <Card className="p-5 rise">
          <form onSubmit={submit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel>Club name</FieldLabel>
                <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Category</FieldLabel>
                <Input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Technology" />
              </div>
              <div>
                <FieldLabel>Meeting schedule</FieldLabel>
                <Input required value={form.meeting_day} onChange={(e) => setForm({ ...form, meeting_day: e.target.value })} placeholder="e.g. Fridays, 4:00 PM" />
              </div>
              <div>
                <FieldLabel>Contact</FieldLabel>
                <Input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} placeholder="email or handle" />
              </div>
            </div>
            <div>
              <FieldLabel>Description</FieldLabel>
              <TextArea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <Button type="submit">Add club</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-ink-soft/70">Loading clubs…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No clubs yet" />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c) => (
            <Card key={c.id} className="p-5 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-9 w-9 rounded-md bg-sage-soft flex items-center justify-center text-sage">
                  <Users2 size={16} />
                </div>
                <p className="text-xs seal uppercase text-brass">{c.category}</p>
              </div>
              <p className="font-display text-lg text-ink">{c.name}</p>
              <p className="text-sm text-ink-soft mt-2 flex-1">{c.description}</p>
              <div className="mt-4 pt-3 border-t border-rule space-y-1.5">
                <p className="text-xs text-ink-soft/80 flex items-center gap-1.5"><Clock3 size={12} />{c.meeting_day}</p>
                <p className="text-xs text-ink-soft/80 flex items-center gap-1.5"><Mail size={12} />{c.contact}</p>
              </div>
              {user.role === "admin" && (
                <button onClick={() => remove(c.id)} className="mt-3 text-xs text-crimson/80 hover:underline self-start flex items-center gap-1">
                  <Trash2 size={12} /> Remove
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

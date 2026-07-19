import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState, Input, TextArea, FieldLabel, Button, Select, Badge } from "../components/ui";

const CATEGORIES = ["ID / Documents", "Electronics", "Personal Item", "Keys", "Bag / Backpack", "Other"];

export default function LostFound() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", type: "lost", category: CATEGORIES[0], location: "" });

  function load() {
    setLoading(true);
    api.getLostFound().then((l) => { setItems(l); setLoading(false); });
  }
  useEffect(load, []);

  const filtered = items.filter((i) => filter === "all" || i.type === filter);

  async function submit(e) {
    e.preventDefault();
    await api.createLostFound({ ...form, posted_by: user.name });
    setForm({ title: "", description: "", type: "lost", category: CATEGORIES[0], location: "" });
    setShowForm(false);
    load();
  }

  async function toggleStatus(item) {
    await api.updateLostFoundStatus(item.id, item.status === "open" ? "resolved" : "open");
    load();
  }

  return (
    <div className="p-5 sm:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-1.5 bg-paper-dim rounded-md p-1 w-fit">
          {["all", "lost", "found"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-sm rounded capitalize transition-colors ${filter === f ? "bg-card text-ink shadow-sm" : "text-ink-soft/70"}`}
            >
              {f}
            </button>
          ))}
        </div>
        <Button onClick={() => setShowForm((s) => !s)} variant="brass"><Plus size={16} /> Report an item</Button>
      </div>

      {showForm && (
        <Card className="p-5 rise">
          <form onSubmit={submit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel>This item was…</FieldLabel>
                <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  <option value="lost">Lost</option>
                  <option value="found">Found</option>
                </Select>
              </div>
              <div>
                <FieldLabel>Category</FieldLabel>
                <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </Select>
              </div>
            </div>
            <div>
              <FieldLabel>Item name</FieldLabel>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Black backpack" />
            </div>
            <div>
              <FieldLabel>Location</FieldLabel>
              <Input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Where it was lost / found" />
            </div>
            <div>
              <FieldLabel>Description</FieldLabel>
              <TextArea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <Button type="submit">Post report</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-ink-soft/70">Loading reports…</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="Nothing reported here" hint="Reports you post will show up in this list." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <Card key={item.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base text-ink">{item.title}</p>
                  <p className="text-xs text-ink-soft/70 mt-1">{item.category} · {item.location}</p>
                </div>
                <Badge tone={item.type === "lost" ? "crimson" : "sage"}>{item.type}</Badge>
              </div>
              {item.description && <p className="text-sm text-ink-soft mt-3">{item.description}</p>}
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-rule">
                <p className="text-xs text-ink-soft/60">{item.posted_by} · {item.created_at}</p>
                <button onClick={() => toggleStatus(item)} className="text-xs">
                  <Badge tone={item.status === "open" ? "brass" : "sage"}>{item.status === "open" ? "Mark resolved" : "Resolved"}</Badge>
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

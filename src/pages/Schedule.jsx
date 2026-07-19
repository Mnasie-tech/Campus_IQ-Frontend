import { Fragment, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState, Input, FieldLabel, Button, Select } from "../components/ui";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const HOURS = Array.from({ length: 13 }, (_, i) => 7 + i); // 7:00 - 19:00

const PALETTE = ["bg-brass-soft/70", "bg-sage-soft/70", "bg-crimson-soft/60", "bg-ink/10"];

function toMinutes(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export default function Schedule() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ course_name: "", day: "Monday", start_time: "09:00", end_time: "10:30", location: "" });

  function load() {
    setLoading(true);
    api.getSchedule(user.id).then((s) => { setItems(s); setLoading(false); });
  }
  useEffect(load, [user.id]);

  async function submit(e) {
    e.preventDefault();
    await api.addSchedule(user.id, form);
    setForm({ course_name: "", day: "Monday", start_time: "09:00", end_time: "10:30", location: "" });
    setShowForm(false);
    load();
  }

  async function remove(id) {
    await api.deleteSchedule(id);
    load();
  }

  const courseColors = {};
  items.forEach((it, idx) => { if (!(it.course_name in courseColors)) courseColors[it.course_name] = PALETTE[Object.keys(courseColors).length % PALETTE.length]; });

  return (
    <div className="p-5 sm:p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-ink-soft/80">Your weekly timetable — {items.length} {items.length === 1 ? "class" : "classes"} scheduled.</p>
        <Button onClick={() => setShowForm((s) => !s)} variant="brass"><Plus size={16} /> Add class</Button>
      </div>

      {showForm && (
        <Card className="p-5 rise">
          <form onSubmit={submit} className="grid sm:grid-cols-5 gap-3 items-end">
            <div className="sm:col-span-2">
              <FieldLabel>Course name</FieldLabel>
              <Input required value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Day</FieldLabel>
              <Select value={form.day} onChange={(e) => setForm({ ...form, day: e.target.value })}>
                {DAYS.map((d) => <option key={d}>{d}</option>)}
              </Select>
            </div>
            <div>
              <FieldLabel>Start</FieldLabel>
              <Input type="time" required value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
            </div>
            <div>
              <FieldLabel>End</FieldLabel>
              <Input type="time" required value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel>Location</FieldLabel>
              <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Room / building" />
            </div>
            <Button type="submit" className="sm:col-span-1">Add to timetable</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-ink-soft/70">Loading schedule…</p>
      ) : items.length === 0 ? (
        <EmptyState title="Your timetable is empty" hint="Add your first class to see it laid out here." />
      ) : (
        <Card className="p-4 overflow-x-auto">
          <div className="min-w-[720px] grid" style={{ gridTemplateColumns: "56px repeat(6, 1fr)" }}>
            <div />
            {DAYS.map((d) => (
              <div key={d} className="text-center text-xs seal uppercase text-ink-soft/70 pb-2 border-b border-rule">{d.slice(0, 3)}</div>
            ))}
            {HOURS.map((h) => (
              <Fragment key={h}>
                <div className="text-[10px] text-ink-soft/50 seal text-right pr-2 -mt-2">{h}:00</div>
                {DAYS.map((d) => {
                  const cls = items.find((it) => it.day === d && toMinutes(it.start_time) <= h * 60 && toMinutes(it.end_time) > h * 60);
                  const isStart = cls && toMinutes(cls.start_time) >= h * 60 && toMinutes(cls.start_time) < h * 60 + 60;
                  return (
                    <div key={`${d}-${h}`} className="border-t border-rule h-14 relative">
                      {cls && isStart && (
                        <div className={`absolute inset-x-0.5 top-0.5 rounded-md p-1.5 ${courseColors[cls.course_name]} group`}
                             style={{ height: `${Math.max(1, (toMinutes(cls.end_time) - toMinutes(cls.start_time)) / 60) * 3.5 - 0.15}rem` }}>
                          <p className="text-[11px] font-medium text-ink leading-tight truncate">{cls.course_name}</p>
                          <p className="text-[10px] text-ink-soft/70 truncate">{cls.location}</p>
                          <button onClick={() => remove(cls.id)} className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 text-ink-soft/60 hover:text-crimson">
                            <Trash2 size={11} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

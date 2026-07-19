import { useState } from "react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, Input, FieldLabel, Button, Badge } from "../components/ui";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || "", department: user.department, year: user.year || "" });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current_password: "", password: "", password_confirmation: "" });
  const [pwError, setPwError] = useState("");
  const [pwSaved, setPwSaved] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const updated = await api.updateProfile(user.id, form);
    refresh(updated);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function submitPassword(e) {
    e.preventDefault();
    setPwError("");
    if (pw.password !== pw.password_confirmation) {
      setPwError("New passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      await api.updateProfile(user.id, pw);
      setPw({ current_password: "", password: "", password_confirmation: "" });
      setPwSaved(true);
      setTimeout(() => setPwSaved(false), 2000);
    } catch (err) {
      setPwError(err.message);
    } finally {
      setPwSaving(false);
    }
  }

  return (
    <div className="p-5 sm:p-8 max-w-2xl mx-auto space-y-6">
      <Card className="p-6 flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-ink text-brass-soft flex items-center justify-center font-display text-2xl shrink-0">
          {user.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
        </div>
        <div>
          <p className="font-display text-xl text-ink">{user.name}</p>
          <p className="text-sm text-ink-soft/70">{user.email}</p>
          <div className="mt-1.5"><Badge tone={user.role === "admin" ? "brass" : "sage"}>{user.role}</Badge></div>
        </div>
      </Card>

      <Card className="p-6">
        <p className="font-display text-lg text-ink mb-4">Edit profile</p>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <FieldLabel>Full name</FieldLabel>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>Department</FieldLabel>
              <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
            </div>
            <div>
              <FieldLabel>Year</FieldLabel>
              <Input type="number" min={1} max={6} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
            </div>
          </div>
          <div>
            <FieldLabel>Phone number</FieldLabel>
            <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+251 9..." />
          </div>
          <div>
            <FieldLabel>Student ID</FieldLabel>
            <Input value={user.student_id} disabled className="opacity-60" />
          </div>
          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
            {saved && <span className="text-sm text-sage">Saved.</span>}
          </div>
        </form>
      </Card>

      <Card className="p-6">
        <p className="font-display text-lg text-ink mb-4">Change password</p>
        <form onSubmit={submitPassword} className="space-y-4">
          <div>
            <FieldLabel>Current password</FieldLabel>
            <Input
              type="password"
              value={pw.current_password}
              onChange={(e) => setPw({ ...pw, current_password: e.target.value })}
              placeholder="Current password"
              required
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel>New password</FieldLabel>
              <Input
                type="password"
                value={pw.password}
                onChange={(e) => setPw({ ...pw, password: e.target.value })}
                placeholder="New password"
                required
              />
            </div>
            <div>
              <FieldLabel>Confirm new password</FieldLabel>
              <Input
                type="password"
                value={pw.password_confirmation}
                onChange={(e) => setPw({ ...pw, password_confirmation: e.target.value })}
                placeholder="Confirm new password"
                required
              />
            </div>
          </div>

          {pwError && <p className="text-sm text-crimson">{pwError}</p>}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={pwSaving}>{pwSaving ? "Updating..." : "Update password"}</Button>
            {pwSaved && <span className="text-sm text-sage">Password updated.</span>}
          </div>
        </form>
      </Card>
    </div>
  );
}
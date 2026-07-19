import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Card, Input, FieldLabel, Button } from "../components/ui";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({
    name: "", email: "", password: "", student_id: "", department: "", year: 1,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      nav("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen ledger-bg flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm rise">
        <div className="text-center mb-6">
          <div className="mx-auto h-12 w-12 rounded-md bg-ink text-brass-soft flex items-center justify-center font-display text-2xl mb-3">
            C
          </div>
          <h1 className="font-display text-3xl text-ink">Create your account</h1>
          <p className="text-sm text-ink-soft/80 mt-1">Join your campus's central ledger</p>
        </div>

        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            <div>
              <FieldLabel>Full name</FieldLabel>
              <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" />
            </div>
            <div>
              <FieldLabel>University email</FieldLabel>
              <Input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@campusiq.app" />
            </div>
            <div>
              <FieldLabel>Password</FieldLabel>
              <Input type="password" required minLength={6} value={form.password} onChange={(e) => set("password", e.target.value)} placeholder="At least 6 characters" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <FieldLabel>Student ID</FieldLabel>
                <Input value={form.student_id} onChange={(e) => set("student_id", e.target.value)} placeholder="AAU/xxxx/xx" />
              </div>
              <div>
                <FieldLabel>Year</FieldLabel>
                <Input type="number" min={1} max={6} value={form.year} onChange={(e) => set("year", Number(e.target.value))} />
              </div>
            </div>
            <div>
              <FieldLabel>Department</FieldLabel>
              <Input value={form.department} onChange={(e) => set("department", e.target.value)} placeholder="e.g. Software Engineering" />
            </div>
            {error && <p className="text-sm text-crimson">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </Card>

        <p className="text-center text-sm text-ink-soft/80 mt-5">
          Already registered? <Link to="/login" className="text-brass font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

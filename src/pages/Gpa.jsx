import { useState } from "react";
import { Plus, Trash2, Calculator, TrendingUp } from "lucide-react";
import { api } from "../lib/store";
import { Card, Input, Select, FieldLabel, Button } from "../components/ui";

const GRADES = Object.keys(api.gradePoints);
let uid = 3;

export default function Gpa() {
  const [tab, setTab] = useState("calculator");

  return (
    <div className="p-5 sm:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex gap-1.5 bg-paper-dim rounded-md p-1 w-fit">
        <button onClick={() => setTab("calculator")} className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded transition-colors ${tab === "calculator" ? "bg-card text-ink shadow-sm" : "text-ink-soft/70"}`}>
          <Calculator size={14} /> GPA Calculator
        </button>
        <button onClick={() => setTab("predictor")} className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded transition-colors ${tab === "predictor" ? "bg-card text-ink shadow-sm" : "text-ink-soft/70"}`}>
          <TrendingUp size={14} /> CGPA Predictor
        </button>
      </div>
      {tab === "calculator" ? <GpaCalculator /> : <CgpaPredictor />}
    </div>
  );
}

function GpaCalculator() {
  const [courses, setCourses] = useState([
    { id: 1, course_name: "Database Systems", credit: 3, grade: "A" },
    { id: 2, course_name: "Operating Systems", credit: 3, grade: "B+" },
  ]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function update(id, patch) {
    setCourses((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    setResult(null);
  }
  function addRow() {
    setCourses((cs) => [...cs, { id: ++uid, course_name: "", credit: 3, grade: "A" }]);
    setResult(null);
  }
  function removeRow(id) {
    setCourses((cs) => cs.filter((c) => c.id !== id));
    setResult(null);
  }

  async function calculate() {
    setLoading(true);
    const r = await api.calculateGpa(courses.filter((c) => c.course_name.trim()));
    setResult(r);
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="space-y-3">
          <div className="hidden sm:grid grid-cols-[1fr_100px_110px_36px] gap-2 text-xs seal uppercase text-ink-soft/60 px-1">
            <span>Course</span><span>Credit hrs</span><span>Grade</span><span />
          </div>
          {courses.map((c) => (
            <div key={c.id} className="grid grid-cols-2 sm:grid-cols-[1fr_100px_110px_36px] gap-2 items-center">
              <Input placeholder="Course name" value={c.course_name} onChange={(e) => update(c.id, { course_name: e.target.value })} className="col-span-2 sm:col-span-1" />
              <Input type="number" min={1} max={10} value={c.credit} onChange={(e) => update(c.id, { credit: Number(e.target.value) })} />
              <Select value={c.grade} onChange={(e) => update(c.id, { grade: e.target.value })}>
                {GRADES.map((g) => <option key={g}>{g}</option>)}
              </Select>
              <button onClick={() => removeRow(c.id)} className="text-ink-soft/50 hover:text-crimson justify-self-end sm:justify-self-auto">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3 mt-4 pt-4 border-t border-rule">
          <Button variant="ghost" onClick={addRow}><Plus size={15} /> Add course</Button>
          <Button onClick={calculate} disabled={loading || courses.length === 0}>{loading ? "Calculating…" : "Calculate GPA"}</Button>
        </div>
      </Card>

      {result && (
        <Card className="p-6 flex items-center gap-6">
          <div className="stamp shrink-0 h-24 w-24 rounded-full border-4 border-brass flex flex-col items-center justify-center text-brass">
            <span className="font-display text-3xl leading-none">{result.gpa.toFixed(2)}</span>
            <span className="seal text-[9px] uppercase mt-1">GPA</span>
          </div>
          <div>
            <p className="font-display text-lg text-ink">Semester GPA: {result.gpa.toFixed(2)}</p>
            <p className="text-sm text-ink-soft/80 mt-1">Based on {result.totalCredits} total credit hours across {courses.filter(c => c.course_name.trim()).length} courses.</p>
          </div>
        </Card>
      )}
    </div>
  );
}

function CgpaPredictor() {
  const [form, setForm] = useState({ currentCgpa: 3.2, completedCredits: 90, targetCgpa: 3.5, semesterCredits: 18 });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function predict(e) {
    e.preventDefault();
    setLoading(true);
    const r = await api.predictCgpa(form);
    setResult(r);
    setLoading(false);
  }

  const feasible = result && result.requiredGpa <= 4.0;

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <form onSubmit={predict} className="grid sm:grid-cols-2 gap-4">
          <div>
            <FieldLabel>Current CGPA</FieldLabel>
            <Input type="number" step="0.01" min={0} max={4} value={form.currentCgpa} onChange={(e) => setForm({ ...form, currentCgpa: Number(e.target.value) })} />
          </div>
          <div>
            <FieldLabel>Completed credits</FieldLabel>
            <Input type="number" min={0} value={form.completedCredits} onChange={(e) => setForm({ ...form, completedCredits: Number(e.target.value) })} />
          </div>
          <div>
            <FieldLabel>Target CGPA</FieldLabel>
            <Input type="number" step="0.01" min={0} max={4} value={form.targetCgpa} onChange={(e) => setForm({ ...form, targetCgpa: Number(e.target.value) })} />
          </div>
          <div>
            <FieldLabel>This semester's credits</FieldLabel>
            <Input type="number" min={1} value={form.semesterCredits} onChange={(e) => setForm({ ...form, semesterCredits: Number(e.target.value) })} />
          </div>
          <Button type="submit" className="sm:col-span-2" disabled={loading}>{loading ? "Calculating…" : "Predict required GPA"}</Button>
        </form>
      </Card>

      {result && (
        <Card className="p-6 rise">
          <p className="text-sm text-ink-soft/80">
            To graduate with a <strong className="text-ink">{form.targetCgpa.toFixed(2)}</strong> CGPA, you need approximately
          </p>
          <p className={`font-display text-4xl mt-2 ${feasible ? "text-sage" : "text-crimson"}`}>{result.requiredGpa.toFixed(2)} GPA</p>
          <p className="text-sm text-ink-soft/80 mt-1">this semester, across {form.semesterCredits} credit hours.</p>
          {!feasible && (
            <p className="text-xs text-crimson mt-3">This target isn't reachable in one semester on a 4.0 scale — consider spreading it over more semesters.</p>
          )}
        </Card>
      )}
    </div>
  );
}

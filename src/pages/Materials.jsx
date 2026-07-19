import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Search as SearchIcon, Download, CheckCircle2, Clock3, Paperclip } from "lucide-react";
import { useAuth } from "../lib/auth";
import { api } from "../lib/store";
import { Card, EmptyState, Input, TextArea, FieldLabel, Button, Select, Badge } from "../components/ui";

const ACCEPTED = ".pdf,.doc,.docx,.png,.jpg,.jpeg,.gif,.webp,.zip";

export default function Materials() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", course_name: "", department: user.department || "", year: 1, description: "" });
  const [file, setFile] = useState(null);
  const [uploadError, setUploadError] = useState("");
  const [uploading, setUploading] = useState(false);

  function load() {
    setLoading(true);
    api.getMaterials().then((m) => {
      setItems(m);
      setLoading(false);
    });
  }
  useEffect(load, []);

  const departments = useMemo(() => ["All", ...new Set(items.map((i) => i.department))], [items]);

  const filtered = items.filter((m) => {
    const matchesQuery =
      m.title.toLowerCase().includes(query.toLowerCase()) ||
      m.course_name.toLowerCase().includes(query.toLowerCase());
    const matchesDept = dept === "All" || m.department === dept;
    return matchesQuery && matchesDept;
  });

  async function submit(e) {
    e.preventDefault();
    setUploadError("");
    if (!file) {
      setUploadError("Please choose a file to upload.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      fd.append("file", file);
      await api.uploadMaterial(fd);
      setForm({ title: "", course_name: "", department: user.department || "", year: 1, description: "" });
      setFile(null);
      setShowForm(false);
      load();
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function toggleApproval(m) {
    await api.setMaterialApproval(m.id, !m.approved);
    load();
  }

  async function remove(id) {
    if (!confirm("Delete this material?")) return;
    await api.deleteMaterial(id);
    load();
  }

  async function download(m) {
    try {
      await api.downloadMaterial(m.id, m.original_name);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div className="p-5 sm:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft/50" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by title or course..." className="pl-9" />
          </div>
          <Select value={dept} onChange={(e) => setDept(e.target.value)} className="w-44">
            {departments.map((d) => <option key={d}>{d}</option>)}
          </Select>
        </div>
        <Button onClick={() => setShowForm((s) => !s)} variant="brass"><Plus size={16} /> Upload material</Button>
      </div>

      {showForm && (
        <Card className="p-5 rise">
          <form onSubmit={submit} className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel>Title</FieldLabel>
                <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Course name</FieldLabel>
                <Input required value={form.course_name} onChange={(e) => setForm({ ...form, course_name: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Department</FieldLabel>
                <Input required value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
              <div>
                <FieldLabel>Year</FieldLabel>
                <Input type="number" min={1} max={6} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
              </div>
            </div>
            <div>
              <FieldLabel>Description</FieldLabel>
              <TextArea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <FieldLabel>File</FieldLabel>
              <div className="flex items-center gap-2">
                <label className="flex-1 flex items-center gap-2 rounded-md border border-dashed border-rule px-3 py-2 text-sm text-ink-soft/70 cursor-pointer hover:bg-paper-dim">
                  <Paperclip size={14} />
                  {file ? file.name : "Choose a PDF, Word doc, image, or ZIP..."}
                  <input
                    type="file"
                    accept={ACCEPTED}
                    className="hidden"
                    onChange={(e) => setFile(e.target.files[0] || null)}
                  />
                </label>
              </div>
              <p className="text-xs text-ink-soft/50 mt-1">Accepted: PDF, DOC/DOCX, PNG/JPG/GIF/WEBP, ZIP — up to 50MB.</p>
            </div>
            {uploadError && <p className="text-sm text-crimson">{uploadError}</p>}
            <p className="text-xs text-ink-soft/60">New uploads are marked "Pending" until an admin approves them.</p>
            <Button type="submit" disabled={uploading}>{uploading ? "Uploading..." : "Submit for review"}</Button>
          </form>
        </Card>
      )}

      {loading ? (
        <p className="text-sm text-ink-soft/70">Loading materials...</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No materials found" hint="Try clearing filters, or be the first to upload for this course." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {filtered.map((m) => {
            const canManage = user.role === "admin" || m.uploaded_by === user.id;
            return (
              <Card key={m.id} className="p-5 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-display text-base text-ink leading-snug">{m.title}</p>
                    <p className="text-xs text-ink-soft/70 mt-1">{m.course_name} - {m.department} - Year {m.year}</p>
                  </div>
                  {m.approved ? (
                    <Badge tone="sage"><CheckCircle2 size={11} className="inline -mt-0.5 mr-1" />Approved</Badge>
                  ) : (
                    <Badge tone="crimson"><Clock3 size={11} className="inline -mt-0.5 mr-1" />Pending</Badge>
                  )}
                </div>
                {m.description && <p className="text-sm text-ink-soft mt-3 flex-1">{m.description}</p>}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-rule">
                  <p className="text-xs text-ink-soft/60">Uploaded by {m.uploader?.name || "Unknown"}</p>
                  <div className="flex items-center gap-3">
                    {(m.approved || canManage) && (
                      <button onClick={() => download(m)} className="text-ink-soft hover:text-brass" title="Download">
                        <Download size={16} />
                      </button>
                    )}
                    {user.role === "admin" && (
                      <button onClick={() => toggleApproval(m)} className="text-xs text-brass hover:underline">
                        {m.approved ? "Unapprove" : "Approve"}
                      </button>
                    )}
                    {canManage && (
                      <button onClick={() => remove(m.id)} className="text-ink-soft/50 hover:text-crimson">
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
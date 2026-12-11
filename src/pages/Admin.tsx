import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  deleteProject,
  fetchAllProjectsAdmin,
  uploadProjectThumbnail,
  upsertProject,
  type CmsProjectInput,
  type CmsProjectRow,
  type ProjectSection,
} from "@/lib/cmsProjects";
import { keyClass } from "@/components/Key";
import { cn } from "@/utils/cn";

type FormState = CmsProjectInput & { id?: string };

const emptySection = (): ProjectSection => ({ heading: "", body: "" });

const emptyForm = (): FormState => ({
  slug: "",
  title: "",
  kind: "web",
  year: String(new Date().getFullYear()),
  accent: "peach",
  art: "keys",
  stack: [],
  repo_url: "",
  live_url: "",
  demo: null,
  featured: false,
  status: "draft",
  sort_order: 0,
  thumbnail_url: "",
  tagline_en: "",
  tagline_id: "",
  summary_en: "",
  summary_id: "",
  status_label_en: "Draft",
  status_label_id: "Draf",
  live_label_en: "Open live project",
  live_label_id: "Buka proyek live",
  sections_en: [emptySection()],
  sections_id: [emptySection()],
});

function rowToForm(row: CmsProjectRow): FormState {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    kind: row.kind,
    year: row.year,
    accent: row.accent,
    art: row.art,
    stack: row.stack ?? [],
    repo_url: row.repo_url ?? "",
    live_url: row.live_url ?? "",
    demo: row.demo ?? null,
    featured: row.featured ?? false,
    status: row.status,
    sort_order: row.sort_order ?? 0,
    thumbnail_url: row.thumbnail_url ?? "",
    tagline_en: row.tagline_en ?? "",
    tagline_id: row.tagline_id ?? "",
    summary_en: row.summary_en ?? "",
    summary_id: row.summary_id ?? "",
    status_label_en: row.status_label_en ?? "",
    status_label_id: row.status_label_id ?? "",
    live_label_en: row.live_label_en ?? "Open live project",
    live_label_id: row.live_label_id ?? "Buka proyek live",
    sections_en: row.sections_en?.length ? row.sections_en : [emptySection()],
    sections_id: row.sections_id?.length ? row.sections_id : [emptySection()],
  };
}

function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block font-mono text-[0.72rem] uppercase tracking-[0.08em] text-muted">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-line bg-bg px-3 py-2.5 text-[0.92rem] text-ink outline-none transition focus:border-ink/40";
const textareaCls = inputCls + " min-h-[96px] resize-y";

export function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [projects, setProjects] = useState<CmsProjectRow[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isEditing = Boolean(form.id);

  const refresh = async () => {
    const data = await fetchAllProjectsAdmin();
    setProjects(data);
  };

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
      setAuthReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      refresh().catch((e) => setError(e.message));
    }
  }, [session]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) setError(err.message);
    setBusy(false);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setProjects([]);
    setForm(emptyForm());
  };

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const updateSection = (lang: "en" | "id", index: number, key: keyof ProjectSection, value: string) => {
    const field = lang === "en" ? "sections_en" : "sections_id";
    setForm((prev) => {
      const next = [...prev[field]];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, [field]: next };
    });
  };

  const addSection = (lang: "en" | "id") => {
    const field = lang === "en" ? "sections_en" : "sections_id";
    setForm((prev) => ({ ...prev, [field]: [...prev[field], emptySection()] }));
  };

  const removeSection = (lang: "en" | "id", index: number) => {
    const field = lang === "en" ? "sections_en" : "sections_id";
    setForm((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const payload: CmsProjectInput & { id?: string } = {
        ...form,
        slug: form.slug.trim(),
        title: form.title.trim(),
        stack: Array.isArray(form.stack) ? form.stack : String(form.stack).split(",").map((s) => s.trim()).filter(Boolean),
        live_url: form.live_url?.trim() || null,
        thumbnail_url: form.thumbnail_url?.trim() || null,
        demo: form.demo || null,
        sections_en: form.sections_en.filter((s) => s.heading.trim() || s.body.trim()),
        sections_id: form.sections_id.filter((s) => s.heading.trim() || s.body.trim()),
      };
      await upsertProject(payload);
      setMessage(isEditing ? "Project updated." : "Project created.");
      setForm(emptyForm());
      await refresh();
    } catch (err: any) {
      setError(err.message ?? "Failed to save project.");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (row: CmsProjectRow) => {
    if (!confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      await deleteProject(row.id);
      if (form.id === row.id) setForm(emptyForm());
      setMessage("Project deleted.");
      await refresh();
    } catch (err: any) {
      setError(err.message ?? "Failed to delete project.");
    } finally {
      setBusy(false);
    }
  };

  const handleThumbnail = async (file: File | null) => {
    if (!file) return;
    if (!form.slug.trim()) {
      setError("Set a slug first before uploading a thumbnail.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const url = await uploadProjectThumbnail(file, form.slug.trim());
      set("thumbnail_url", url);
      setMessage("Thumbnail uploaded. Save the project to persist it.");
    } catch (err: any) {
      setError(err.message ?? "Failed to upload thumbnail.");
    } finally {
      setBusy(false);
    }
  };

  const stats = useMemo(() => {
    const published = projects.filter((p) => p.status === "published").length;
    return { total: projects.length, published, draft: projects.length - published };
  }, [projects]);

  if (!isSupabaseConfigured) {
    return (
      <section className="container-x pt-10 md:pt-16">
        <p className="label text-muted">Admin</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,8vw,5rem)]">CMS not configured.</h1>
        <p className="mt-4 max-w-[60ch] text-muted">
          Set <code className="font-mono text-ink">VITE_SUPABASE_URL</code> and{" "}
          <code className="font-mono text-ink">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono text-ink">.env.local</code>, then restart the dev server.
          See <code className="font-mono text-ink">.env.example</code> and <code className="font-mono text-ink">supabase/schema.sql</code>.
        </p>
      </section>
    );
  }

  if (!authReady) {
    return <section className="container-x pt-10 md:pt-16 text-muted">Loading…</section>;
  }

  if (!session) {
    return (
      <section className="container-x pt-10 md:pt-16">
        <p className="label text-muted">Admin</p>
        <h1 className="display mt-4 text-[clamp(2.5rem,8vw,5rem)]">Sign in.</h1>
        <p className="mt-4 max-w-[48ch] text-muted">Owner access only. Use the admin account you created in Supabase Auth.</p>
        <form onSubmit={handleLogin} className="mt-8 max-w-md space-y-4 rounded-[1.5rem] border border-line bg-surface p-6">
          <Field label="Email">
            <input className={inputCls} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </Field>
          <Field label="Password">
            <input className={inputCls} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </Field>
          {error && <p className="text-[0.9rem] text-rose-deep">{error}</p>}
          <button type="submit" disabled={busy} className={keyClass({ variant: "accent", size: "md" })}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="container-x pt-10 md:pt-16">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="label text-muted">Admin</p>
          <h1 className="display mt-4 text-[clamp(2.2rem,6vw,4.5rem)]">Portfolio CMS.</h1>
          <p className="mt-3 text-muted">
            {stats.total} projects · {stats.published} published · {stats.draft} draft
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono text-[0.75rem] text-muted">{session.user.email}</span>
          <button type="button" onClick={handleLogout} className={keyClass({ size: "sm" })}>Sign out</button>
        </div>
      </div>

      {message && <p className="mt-6 rounded-xl border border-mint/40 bg-mint/10 px-4 py-3 text-[0.9rem] text-ink">{message}</p>}
      {error && <p className="mt-6 rounded-xl border border-rose/40 bg-rose/10 px-4 py-3 text-[0.9rem] text-rose-deep">{error}</p>}

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        {/* Project list */}
        <div className="lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[1.4rem] font-semibold">Projects</h2>
            <button type="button" onClick={() => { setForm(emptyForm()); setMessage(null); setError(null); }} className={keyClass({ size: "sm" })}>
              + New
            </button>
          </div>
          <ul className="mt-4 space-y-3">
            {projects.map((p) => (
              <li key={p.id} className={cn("rounded-2xl border border-line bg-surface p-4", form.id === p.id && "ring-2 ring-ink/20")}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-display text-[1.05rem] font-semibold">{p.title || "(untitled)"}</p>
                    <p className="mt-1 font-mono text-[0.72rem] text-muted">/{p.slug} · {p.year} · {p.kind}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-full px-2.5 py-1 font-mono text-[0.68rem]", p.status === "published" ? "bg-mint/20 text-ink" : "bg-surface-2 text-muted")}>
                    {p.status}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={keyClass({ size: "sm" })} onClick={() => { setForm(rowToForm(p)); setMessage(null); setError(null); }}>Edit</button>
                  <button type="button" className={keyClass({ size: "sm" })} onClick={() => handleDelete(p)} disabled={busy}>Delete</button>
                </div>
              </li>
            ))}
            {projects.length === 0 && <li className="rounded-2xl border border-dashed border-line p-6 text-[0.9rem] text-muted">No projects yet. Create one, or run the seed SQL in Supabase.</li>}
          </ul>
        </div>

        {/* Form */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSave} className="space-y-6 rounded-[1.5rem] border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[1.4rem] font-semibold">{isEditing ? "Edit project" : "New project"}</h2>
              <div className="flex items-center gap-2">
                <select className={cn(inputCls, "w-auto")} value={form.status} onChange={(e) => set("status", e.target.value as "draft" | "published")}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
                <button type="submit" disabled={busy} className={keyClass({ variant: "accent", size: "md" })}>
                  {busy ? "Saving…" : isEditing ? "Save changes" : "Create project"}
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title / Nama project">
                <input className={inputCls} value={form.title} onChange={(e) => set("title", e.target.value)} required />
              </Field>
              <Field label="Slug (URL)">
                <input className={inputCls} value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="my-project" required />
              </Field>
              <Field label="Category">
                <select className={inputCls} value={form.kind} onChange={(e) => set("kind", e.target.value as any)}>
                  <option value="web">web</option>
                  <option value="creative">creative</option>
                  <option value="tool">tool</option>
                </select>
              </Field>
              <Field label="Year">
                <input className={inputCls} value={form.year} onChange={(e) => set("year", e.target.value)} />
              </Field>
              <Field label="Accent color">
                <select className={inputCls} value={form.accent} onChange={(e) => set("accent", e.target.value as any)}>
                  <option value="peach">peach</option>
                  <option value="mint">mint</option>
                  <option value="lilac">lilac</option>
                  <option value="butter">butter</option>
                  <option value="sky">sky</option>
                  <option value="rose">rose</option>
                </select>
              </Field>
              <Field label="GitHub URL">
                <input className={inputCls} value={form.repo_url} onChange={(e) => set("repo_url", e.target.value)} placeholder="https://github.com/..." />
              </Field>
              <Field label="Live demo URL (optional)">
                <input className={inputCls} value={form.live_url ?? ""} onChange={(e) => set("live_url", e.target.value)} placeholder="https://... or /portfolio/slug/demo" />
              </Field>
              <Field label="Tech stack (comma separated)" className="sm:col-span-2">
                <input className={inputCls} value={form.stack.join(", ")} onChange={(e) => set("stack", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))} placeholder="React, TypeScript, Supabase" />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Tagline / deskripsi singkat (EN)">
                <textarea className={textareaCls} value={form.tagline_en} onChange={(e) => set("tagline_en", e.target.value)} />
              </Field>
              <Field label="Tagline / deskripsi singkat (ID)">
                <textarea className={textareaCls} value={form.tagline_id} onChange={(e) => set("tagline_id", e.target.value)} />
              </Field>
              <Field label="Summary (EN)">
                <textarea className={textareaCls} value={form.summary_en} onChange={(e) => set("summary_en", e.target.value)} />
              </Field>
              <Field label="Summary (ID)">
                <textarea className={textareaCls} value={form.summary_id} onChange={(e) => set("summary_id", e.target.value)} />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Status label (EN)">
                <input className={inputCls} value={form.status_label_en} onChange={(e) => set("status_label_en", e.target.value)} placeholder="Live / Work in progress / ..." />
              </Field>
              <Field label="Status label (ID)">
                <input className={inputCls} value={form.status_label_id} onChange={(e) => set("status_label_id", e.target.value)} placeholder="Live / Sedang dikerjakan / ..." />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Sort order">
                <input className={inputCls} type="number" value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} />
              </Field>
              <Field label="Featured">
                <div className="flex h-[46px] items-center gap-3 rounded-xl border border-line bg-bg px-3">
                  <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} />
                  <span className="text-[0.9rem] text-muted">Show on home featured list</span>
                </div>
              </Field>
            </div>

            <div className="space-y-3">
              <Field label="Thumbnail">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    className={inputCls}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleThumbnail(e.target.files?.[0] ?? null)}
                  />
                  {form.thumbnail_url && (
                    <img src={form.thumbnail_url} alt="Thumbnail preview" className="h-20 w-32 rounded-xl border border-line object-cover" />
                  )}
                </div>
              </Field>
              <Field label="Thumbnail URL (auto-filled after upload)">
                <input className={inputCls} value={form.thumbnail_url ?? ""} onChange={(e) => set("thumbnail_url", e.target.value)} placeholder="https://..." />
              </Field>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-muted">Detail sections (EN)</span>
                  <button type="button" className={keyClass({ size: "sm" })} onClick={() => addSection("en")}>+ Section</button>
                </div>
                <div className="space-y-3">
                  {form.sections_en.map((s, i) => (
                    <div key={i} className="rounded-xl border border-line p-3">
                      <input className={inputCls} placeholder="Heading" value={s.heading} onChange={(e) => updateSection("en", i, "heading", e.target.value)} />
                      <textarea className={cn(textareaCls, "mt-2")} placeholder="Body" value={s.body} onChange={(e) => updateSection("en", i, "body", e.target.value)} />
                      <button type="button" className="mt-2 font-mono text-[0.72rem] text-muted underline" onClick={() => removeSection("en", i)}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-muted">Detail sections (ID)</span>
                  <button type="button" className={keyClass({ size: "sm" })} onClick={() => addSection("id")}>+ Section</button>
                </div>
                <div className="space-y-3">
                  {form.sections_id.map((s, i) => (
                    <div key={i} className="rounded-xl border border-line p-3">
                      <input className={inputCls} placeholder="Judul" value={s.heading} onChange={(e) => updateSection("id", i, "heading", e.target.value)} />
                      <textarea className={cn(textareaCls, "mt-2")} placeholder="Isi" value={s.body} onChange={(e) => updateSection("id", i, "body", e.target.value)} />
                      <button type="button" className="mt-2 font-mono text-[0.72rem] text-muted underline" onClick={() => removeSection("id", i)}>Remove</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-[0.8rem] text-muted">
              Tip: status <span className="font-mono">published</span> makes the project appear on the public Portfolio page. <span className="font-mono">draft</span> keeps it visible only here.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

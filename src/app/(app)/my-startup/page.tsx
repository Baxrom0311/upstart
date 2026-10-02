import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { STAGE_LABELS, STAGES } from "@/lib/matching";
import {
  updateStartupDetails,
  regenerateRoadmap,
  setMilestoneStatus,
  toggleRequiredSkill,
} from "./actions";

const STATUS_OPTIONS = [
  { value: "looking_for_cofounders", label: "Looking for co-founders" },
  { value: "building", label: "Building" },
  { value: "validating", label: "Validating" },
  { value: "growing", label: "Growing" },
  { value: "open_to_collaboration", label: "Open to collaboration" },
];

export default async function MyStartupPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const startup = await prisma.startup.findFirst({
    where: { founderId: user.id },
    include: {
      milestones: { orderBy: { order: "asc" } },
      requiredSkills: { include: { skill: true } },
    },
  });

  const allSkills = await prisma.skill.findMany({ orderBy: { name: "asc" } });
  const requiredSkillIds = new Set(startup?.requiredSkills.map((r) => r.skill.id));

  if (!startup) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-16 text-center text-sm text-neutral-400">
        <p className="font-medium text-neutral-600">You don&apos;t have a startup yet.</p>
        <p>Moderator accounts don&apos;t own a startup.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        Edit {startup.name}
      </h1>
      <p className="mt-1 text-sm text-neutral-500">Your startup is {startup.progress}% ready.</p>

      <form action={updateStartupDetails} className="mt-8 space-y-4 rounded-2xl border border-neutral-200 bg-white p-6">
        <input type="hidden" name="startupId" value={startup.id} />
        <Field label="Startup name">
          <input className="input" name="name" defaultValue={startup.name} />
        </Field>
        <Field label="One-line description">
          <input className="input" name="tagline" defaultValue={startup.tagline ?? ""} />
        </Field>
        <Field label="Problem">
          <textarea className="input min-h-16" name="problem" defaultValue={startup.problem ?? ""} />
        </Field>
        <Field label="Solution">
          <textarea className="input min-h-16" name="solution" defaultValue={startup.solution ?? ""} />
        </Field>
        <Field label="Target users">
          <input className="input" name="targetUsers" defaultValue={startup.targetUsers ?? ""} />
        </Field>
        <Field label="Category">
          <input className="input" name="category" defaultValue={startup.category ?? ""} />
        </Field>
        <Field label="Status">
          <select className="input" name="status" defaultValue={startup.status}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
        <button
          type="submit"
          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          Save changes
        </button>
      </form>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-900">Roadmap &amp; stage</h2>
        <form action={async (formData: FormData) => {
          "use server";
          await regenerateRoadmap(startup.id, String(formData.get("stage")));
        }} className="mt-3 flex items-center gap-3">
          <select name="stage" defaultValue={startup.stage} className="input w-auto">
            {STAGES.map((s) => (
              <option key={s} value={s}>{STAGE_LABELS[s]}</option>
            ))}
          </select>
          <button type="submit" className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white hover:bg-neutral-700">
            Set current stage (resets roadmap)
          </button>
        </form>

        <div className="mt-5 space-y-2">
          {startup.milestones.map((m) => (
            <div key={m.id} className="flex items-center justify-between rounded-lg border border-neutral-100 px-3 py-2">
              <span className="text-sm text-neutral-700">{m.title}</span>
              <div className="flex gap-1">
                {(["upcoming", "current", "completed"] as const).map((s) => (
                  <form key={s} action={setMilestoneStatus.bind(null, startup.id, m.id, s)}>
                    <button
                      type="submit"
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        m.status === s
                          ? s === "completed"
                            ? "bg-emerald-600 text-white"
                            : s === "current"
                              ? "bg-orange-500 text-white"
                              : "bg-neutral-300 text-white"
                          : "bg-neutral-100 text-neutral-400 hover:bg-neutral-200"
                      }`}
                    >
                      {s}
                    </button>
                  </form>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-900">We are looking for</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {allSkills.map((s) => {
            const active = requiredSkillIds.has(s.id);
            return (
              <form key={s.id} action={toggleRequiredSkill.bind(null, startup.id, s.id)}>
                <button
                  type="submit"
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-neutral-200 text-neutral-600 hover:border-blue-300"
                  }`}
                >
                  {s.name}
                </button>
              </form>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

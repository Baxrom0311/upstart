"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { STAGE_LABELS, STAGES, buildMilestones } from "@/lib/matching";

type Skill = { id: string; name: string; category: string };

const STATUS_OPTIONS = [
  { value: "looking_for_cofounders", label: "Looking for co-founders" },
  { value: "building", label: "Building" },
  { value: "validating", label: "Validating" },
  { value: "growing", label: "Growing" },
  { value: "open_to_collaboration", label: "Open to collaboration" },
];

const AVAILABILITY_OPTIONS = [
  { value: "open_to_join", label: "Open to join a startup" },
  { value: "open_to_collaboration", label: "Open to collaboration" },
  { value: "not_available", label: "Not available" },
];

const STEP_TITLES = [
  "About You",
  "Your Skills",
  "Your Startup",
  "Startup Status",
  "Roadmap",
];

export default function OnboardingWizard({ skills }: { skills: Skill[] }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [about, setAbout] = useState({
    name: "",
    nickname: "",
    bio: "",
    direction: "",
    experienceLevel: "Beginner",
    interests: "",
  });
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [startup, setStartup] = useState({
    name: "",
    tagline: "",
    problem: "",
    solution: "",
    targetUsers: "",
    category: "",
    stage: "idea",
  });
  const [status, setStatus] = useState("looking_for_cofounders");
  const [availability, setAvailability] = useState("open_to_join");

  const skillsByCategory = useMemo(() => {
    const map: Record<string, Skill[]> = {};
    for (const s of skills) {
      map[s.category] = map[s.category] ?? [];
      map[s.category].push(s);
    }
    return map;
  }, [skills]);

  const roadmapPreview = useMemo(() => buildMilestones(startup.stage), [startup.stage]);

  function toggleSkill(name: string) {
    setSelectedSkills((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name]
    );
  }

  function canProceed() {
    if (step === 1) return about.name.trim() && about.nickname.trim();
    if (step === 2) return selectedSkills.length > 0;
    if (step === 3) return startup.name.trim();
    return true;
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...about,
          skillNames: selectedSkills,
          availability,
          startup: { ...startup, status },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        setSubmitting(false);
        return;
      }
      router.push(data.redirectTo ?? "/dashboard");
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <div className="mb-2 flex justify-between text-xs font-medium text-neutral-400">
          {STEP_TITLES.map((t, i) => (
            <span key={t} className={i + 1 === step ? "text-blue-600" : ""}>
              {i + 1}. {t}
            </span>
          ))}
        </div>
        <div className="h-1.5 w-full rounded-full bg-neutral-200">
          <div
            className="h-1.5 rounded-full bg-blue-600 transition-all"
            style={{ width: `${(step / STEP_TITLES.length) * 100}%` }}
          />
        </div>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-neutral-900">About you</h2>
            <p className="text-sm text-neutral-500">Build your startup journey.</p>

            <Field label="Full name">
              <input
                className="input"
                value={about.name}
                onChange={(e) => setAbout({ ...about, name: e.target.value })}
                placeholder="Jane Doe"
              />
            </Field>
            <Field label="Nickname">
              <input
                className="input"
                value={about.nickname}
                onChange={(e) => setAbout({ ...about, nickname: e.target.value })}
                placeholder="jane.dev"
              />
            </Field>
            <Field label="Short bio">
              <textarea
                className="input min-h-20"
                value={about.bio}
                onChange={(e) => setAbout({ ...about, bio: e.target.value })}
                placeholder="Who are you, in one or two sentences?"
              />
            </Field>
            <Field label="Direction">
              <input
                className="input"
                value={about.direction}
                onChange={(e) => setAbout({ ...about, direction: e.target.value })}
                placeholder="e.g. Backend Development"
              />
            </Field>
            <Field label="Experience level">
              <select
                className="input"
                value={about.experienceLevel}
                onChange={(e) => setAbout({ ...about, experienceLevel: e.target.value })}
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </Field>
            <Field label="Interests">
              <input
                className="input"
                value={about.interests}
                onChange={(e) => setAbout({ ...about, interests: e.target.value })}
                placeholder="e.g. AI, climate tech, design systems"
              />
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-neutral-900">Your skills</h2>
            <p className="text-sm text-neutral-500">Pick everything that applies.</p>
            {Object.entries(skillsByCategory).map(([category, list]) => (
              <div key={category}>
                <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-400">
                  {category}
                </div>
                <div className="flex flex-wrap gap-2">
                  {list.map((s) => {
                    const active = selectedSkills.includes(s.name);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => toggleSkill(s.name)}
                        className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                          active
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-neutral-200 text-neutral-600 hover:border-blue-300"
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-neutral-900">Your startup</h2>
            <p className="text-sm text-neutral-500">Where is your startup today?</p>

            <Field label="Startup name">
              <input
                className="input"
                value={startup.name}
                onChange={(e) => setStartup({ ...startup, name: e.target.value })}
                placeholder="EcoTrack"
              />
            </Field>
            <Field label="One-line description">
              <input
                className="input"
                value={startup.tagline}
                onChange={(e) => setStartup({ ...startup, tagline: e.target.value })}
                placeholder="AI-powered environmental monitoring"
              />
            </Field>
            <Field label="Problem">
              <textarea
                className="input min-h-16"
                value={startup.problem}
                onChange={(e) => setStartup({ ...startup, problem: e.target.value })}
              />
            </Field>
            <Field label="Solution">
              <textarea
                className="input min-h-16"
                value={startup.solution}
                onChange={(e) => setStartup({ ...startup, solution: e.target.value })}
              />
            </Field>
            <Field label="Target users">
              <input
                className="input"
                value={startup.targetUsers}
                onChange={(e) => setStartup({ ...startup, targetUsers: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <input
                className="input"
                value={startup.category}
                onChange={(e) => setStartup({ ...startup, category: e.target.value })}
                placeholder="e.g. EdTech"
              />
            </Field>
            <Field label="Current stage">
              <select
                className="input"
                value={startup.stage}
                onChange={(e) => setStartup({ ...startup, stage: e.target.value })}
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-neutral-900">Startup status</h2>
            <p className="text-sm text-neutral-500">What are you looking for?</p>
            <div className="space-y-2">
              {STATUS_OPTIONS.map((o) => (
                <label
                  key={o.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                    status === o.value
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-neutral-200 text-neutral-600"
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    className="accent-blue-600"
                    checked={status === o.value}
                    onChange={() => setStatus(o.value)}
                  />
                  {o.label}
                </label>
              ))}
            </div>

            <div className="mt-6 border-t border-neutral-100 pt-5">
              <p className="mb-2 text-sm text-neutral-500">You, personally — open to?</p>
              <div className="space-y-2">
                {AVAILABILITY_OPTIONS.map((o) => (
                  <label
                    key={o.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-colors ${
                      availability === o.value
                        ? "border-blue-600 bg-blue-50 text-blue-700"
                        : "border-neutral-200 text-neutral-600"
                    }`}
                  >
                    <input
                      type="radio"
                      name="availability"
                      className="accent-blue-600"
                      checked={availability === o.value}
                      onChange={() => setAvailability(o.value)}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-xl font-semibold text-neutral-900">Your roadmap</h2>
            <p className="text-sm text-neutral-500">
              Where is your startup today? {"("}You can fine-tune this anytime from My
              Startup.{")"}
            </p>
            <ol className="space-y-2">
              {roadmapPreview.map((m) => (
                <li
                  key={m.order}
                  className={`flex items-center gap-3 rounded-lg border px-4 py-3 text-sm ${
                    m.status === "current"
                      ? "border-orange-300 bg-orange-50"
                      : m.status === "completed"
                        ? "border-emerald-200 bg-emerald-50"
                        : "border-neutral-200 bg-neutral-50"
                  }`}
                >
                  <span>
                    {m.status === "completed" ? "✓" : m.status === "current" ? "●" : "○"}
                  </span>
                  <span className="font-medium text-neutral-800">
                    {STAGE_LABELS[STAGES[m.order]]}
                  </span>
                  <span className="text-neutral-400">— {m.title}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-8 flex justify-between border-t border-neutral-100 pt-5">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="rounded-full px-5 py-2 text-sm font-medium text-neutral-500 disabled:opacity-0"
          >
            Back
          </button>
          {step < 5 ? (
            <button
              type="button"
              disabled={!canProceed()}
              onClick={() => setStep((s) => Math.min(5, s + 1))}
              className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-40"
            >
              {submitting ? "Creating your journey..." : "Enter UpStart →"}
            </button>
          )}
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

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { STAGES, STAGE_LABELS, STATUS_LABELS, matchSkills } from "@/lib/matching";

export default async function StartupProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [startup, currentUser] = await Promise.all([
    prisma.startup.findUnique({
      where: { id },
      include: {
        founder: true,
        requiredSkills: { include: { skill: true } },
        teamMembers: { include: { user: true } },
        milestones: { orderBy: { order: "asc" } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!startup) notFound();

  const isFounder = currentUser?.id === startup.founderId;
  const userSkillNames = currentUser?.skills.map((s) => s.skill.name) ?? [];
  const match = matchSkills(
    startup.requiredSkills.map((r) => r.skill.name),
    userSkillNames
  );

  const readiness = [
    { label: "Problem", done: !!startup.problem },
    { label: "Solution", done: !!startup.solution },
    { label: "Target Users", done: !!startup.targetUsers },
    { label: "MVP", done: STAGES.indexOf(startup.stage as (typeof STAGES)[number]) >= STAGES.indexOf("mvp") },
    { label: "Team", done: startup.teamMembers.length > 1 },
  ];
  const readinessDone = readiness.filter((r) => r.done).length;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">
            {startup.name.slice(0, 1)}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {startup.name}
            </h1>
            <p className="text-sm text-neutral-500">{startup.tagline}</p>
            <p className="mt-1 text-xs text-neutral-400">
              by{" "}
              <Link href={`/people/${startup.founder.id}`} className="text-blue-600 hover:underline">
                {startup.founder.name}
              </Link>{" "}
              · {startup.category}
            </p>
          </div>
        </div>
        {isFounder && (
          <Link
            href="/my-startup"
            className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-medium text-neutral-600 hover:bg-neutral-50"
          >
            Edit startup
          </Link>
        )}
      </div>

      <div className="mt-4 flex gap-2">
        <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-600">
          {STAGE_LABELS[startup.stage]}
        </span>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
          {STATUS_LABELS[startup.status]}
        </span>
      </div>

      {/* Where we are */}
      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
              Where we are
            </div>
            <div className="text-lg font-semibold text-neutral-900">
              {STAGE_LABELS[startup.stage]}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium uppercase tracking-wide text-neutral-400">
              Progress
            </div>
            <div className="text-lg font-semibold text-emerald-600">{startup.progress}%</div>
          </div>
        </div>
        <div className="mt-3 h-2 w-full rounded-full bg-neutral-100">
          <div
            className="h-2 rounded-full bg-emerald-500"
            style={{ width: `${startup.progress}%` }}
          />
        </div>

        {/* Roadmap timeline */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {startup.milestones.map((m, i) => (
            <div key={m.id} className="flex items-center gap-2">
              <span
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                  m.status === "completed"
                    ? "bg-emerald-100 text-emerald-700"
                    : m.status === "current"
                      ? "bg-orange-100 text-orange-700 ring-2 ring-orange-300"
                      : "bg-neutral-100 text-neutral-400"
                }`}
              >
                {m.status === "completed" ? "✓" : m.status === "current" ? "●" : "○"}{" "}
                {STAGE_LABELS[STAGES[i]]}
              </span>
              {i < startup.milestones.length - 1 && (
                <span className="text-neutral-300">→</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <InfoBlock title="The Problem" text={startup.problem} />
        <InfoBlock title="The Solution" text={startup.solution} />
      </div>
      <div className="mt-4">
        <InfoBlock title="Target Users" text={startup.targetUsers} />
      </div>

      {/* Milestones */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold text-neutral-900">Milestones</h2>
        <ul className="mt-3 space-y-1.5">
          {startup.milestones.map((m) => (
            <li key={m.id} className="flex items-center gap-2 text-sm text-neutral-600">
              <span
                className={
                  m.status === "completed"
                    ? "text-emerald-600"
                    : m.status === "current"
                      ? "text-orange-600"
                      : "text-neutral-300"
                }
              >
                {m.status === "completed" ? "✓" : m.status === "current" ? "●" : "○"}
              </span>
              {m.title}
            </li>
          ))}
        </ul>
      </div>

      {/* Team */}
      <div className="mt-8">
        <h2 className="text-sm font-semibold text-neutral-900">Team</h2>
        <div className="mt-3 flex flex-wrap gap-3">
          {startup.teamMembers.map((tm) => (
            <Link
              key={tm.id}
              href={`/people/${tm.user.id}`}
              className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white py-1.5 pl-1.5 pr-3 text-sm hover:border-blue-300"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
                {tm.user.name.slice(0, 1)}
              </span>
              <span className="font-medium text-neutral-800">{tm.user.name}</span>
              <span className="text-xs text-neutral-400">{tm.role}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Looking for */}
      {startup.requiredSkills.length > 0 && (
        <div className="mt-8 rounded-2xl border border-blue-200 bg-blue-50 p-6">
          <h2 className="text-sm font-semibold text-blue-900">We are looking for</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {startup.requiredSkills.map((rs) => (
              <span
                key={rs.skill.name}
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  userSkillNames.includes(rs.skill.name)
                    ? "bg-blue-600 text-white"
                    : "bg-white text-blue-700"
                }`}
              >
                {rs.skill.name}
              </span>
            ))}
          </div>
          {currentUser && !isFounder && match.matchedCount > 0 && (
            <p className="mt-4 text-sm font-medium text-blue-800">
              You match {match.matchedCount} of {match.requiredCount} required skills. You
              could be a great fit for this startup.
            </p>
          )}
        </div>
      )}

      {/* Readiness */}
      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-neutral-900">Startup Readiness</h2>
          <span className="text-xs font-medium text-neutral-400">
            {readinessDone}/{readiness.length} completed
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          {readiness.map((r) => (
            <span
              key={r.label}
              className={`flex items-center gap-1.5 ${
                r.done ? "text-emerald-600" : "text-neutral-300"
              }`}
            >
              {r.done ? "✓" : "○"} {r.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ title, text }: { title: string; text: string | null }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
        {title}
      </h3>
      <p className="mt-2 text-sm text-neutral-700">{text || "Not defined yet."}</p>
    </div>
  );
}

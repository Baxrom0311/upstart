import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { AVAILABILITY_LABELS, STAGE_LABELS } from "@/lib/matching";

export default async function ParticipantProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [person, currentUser] = await Promise.all([
    prisma.user.findUnique({
      where: { id },
      include: {
        skills: { include: { skill: true } },
        founderOfStartups: {
          include: { requiredSkills: { include: { skill: true } } },
        },
        teamMemberships: { include: { startup: true } },
      },
    }),
    getCurrentUser(),
  ]);

  if (!person) notFound();

  const isSelf = currentUser?.id === person.id;
  const myStartup = person.founderOfStartups[0] ??
    person.teamMemberships.find((tm) => tm.startup)?.startup;
  const myRole = person.founderOfStartups[0]
    ? "Founder"
    : person.teamMemberships[0]?.role ?? null;

  return (
    <div className="mx-auto max-w-2xl px-6 py-10">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
            {person.name.slice(0, 1)}
          </span>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
              {person.name}
            </h1>
            <p className="text-sm text-neutral-400">
              @{person.nickname} {person.direction ? `· ${person.direction}` : ""}
            </p>
            {person.role === "moderator" && (
              <span className="mt-1 inline-block rounded-full bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-white">
                Moderator
              </span>
            )}
          </div>
        </div>
        {isSelf && (
          <span className="rounded-full border border-neutral-200 px-3 py-1 text-xs text-neutral-400">
            This is you
          </span>
        )}
      </div>

      {person.bio && <p className="mt-4 text-sm text-neutral-600">{person.bio}</p>}

      <div className="mt-3 flex items-center gap-2 text-xs">
        <span
          className={`rounded-full px-3 py-1 font-medium ${
            person.availability === "open_to_join"
              ? "bg-emerald-50 text-emerald-700"
              : person.availability === "open_to_collaboration"
                ? "bg-blue-50 text-blue-700"
                : "bg-neutral-100 text-neutral-400"
          }`}
        >
          {AVAILABILITY_LABELS[person.availability]}
        </span>
        {person.experienceLevel && (
          <span className="rounded-full bg-neutral-100 px-3 py-1 font-medium text-neutral-500">
            {person.experienceLevel}
          </span>
        )}
      </div>

      {person.skills.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
            Skills
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {person.skills.map((s) => (
              <span
                key={s.skill.name}
                className="rounded-full bg-neutral-100 px-3 py-1 text-sm font-medium text-neutral-700"
              >
                {s.skill.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {myStartup && (
        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
            {isSelf ? "My Startup" : "Startup"}
          </h2>
          <Link
            href={`/startups/${myStartup.id}`}
            className="mt-2 flex items-center justify-between rounded-2xl border border-neutral-200 bg-white p-4 hover:border-blue-300"
          >
            <div>
              <div className="font-semibold text-neutral-900">{myStartup.name}</div>
              <div className="text-xs text-neutral-400">
                {STAGE_LABELS[myStartup.stage]} · {myRole}
              </div>
            </div>
            <div className="text-sm font-semibold text-emerald-600">
              {myStartup.progress}%
            </div>
          </Link>
        </div>
      )}

      {myRole && (
        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
            Contributions
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{myRole} at {myStartup?.name}</p>
        </div>
      )}

      {person.interests && (
        <div className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
            Interests
          </h2>
          <p className="mt-2 text-sm text-neutral-600">{person.interests}</p>
        </div>
      )}
    </div>
  );
}

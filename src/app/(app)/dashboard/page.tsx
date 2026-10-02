import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { getSkillMatchNotifications } from "@/lib/notifications";
import StartupCard from "@/components/StartupCard";
import PersonCard from "@/components/PersonCard";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [startupCount, participantCount, openPositions, featuredStartups, openPeople, notifications] =
    await Promise.all([
      prisma.startup.count(),
      prisma.user.count({ where: { role: "participant" } }),
      prisma.startupRequiredSkill.count(),
      prisma.startup.findMany({
        orderBy: { progress: "desc" },
        take: 3,
        include: {
          founder: true,
          requiredSkills: { include: { skill: true } },
          teamMembers: true,
        },
      }),
      prisma.user.findMany({
        where: { availability: "open_to_join" },
        take: 4,
        include: { skills: { include: { skill: true } }, founderOfStartups: true },
      }),
      user ? getSkillMatchNotifications(user.id) : Promise.resolve([]),
    ]);

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <p className="text-xs font-medium uppercase tracking-wide text-blue-600">
        Welcome back, {user?.name}
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-neutral-900">
        Discover the people building the future at School 21.
      </h1>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <StatCard label="Startups" value={startupCount} />
        <StatCard label="Participants" value={participantCount} />
        <StatCard label="Open positions" value={openPositions} />
      </div>

      {notifications.length > 0 && (
        <div className="mt-10 rounded-2xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="text-sm font-semibold text-blue-900">For you</h2>
          <div className="mt-3 space-y-2">
            {notifications.map((n) => (
              <Link
                key={n.startupId}
                href={`/startups/${n.startupId}`}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3 text-sm transition-colors hover:bg-blue-100/50"
              >
                <span className="text-neutral-700">
                  <span className="font-semibold text-neutral-900">{n.startupName}</span> is
                  looking for someone with{" "}
                  <span className="font-medium text-blue-700">
                    {n.matchedSkills.join(", ")}
                  </span>
                  .
                </span>
                <span className="text-xs font-medium text-blue-600">You match →</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900">Trending startups</h2>
        <Link href="/startups" className="text-sm font-medium text-blue-600 hover:underline">
          See all →
        </Link>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featuredStartups.map((s) => (
          <StartupCard key={s.id} startup={s} />
        ))}
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-neutral-900">Open to join a startup</h2>
        <Link href="/people" className="text-sm font-medium text-blue-600 hover:underline">
          See all →
        </Link>
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {openPeople.map((p) => (
          <PersonCard key={p.id} person={p} />
        ))}
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="text-2xl font-semibold text-neutral-900">{value}</div>
      <div className="text-xs text-neutral-400">{label}</div>
    </div>
  );
}

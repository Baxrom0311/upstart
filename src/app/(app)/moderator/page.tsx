import { prisma } from "@/lib/prisma";

export default async function ModeratorOverviewPage() {
  const [participants, startups, lookingForTeam, activeStartups, skillCounts] =
    await Promise.all([
      prisma.user.count({ where: { role: "participant" } }),
      prisma.startup.count(),
      prisma.startup.count({ where: { status: "looking_for_cofounders" } }),
      prisma.startup.count({ where: { progress: { gt: 0 } } }),
      prisma.userSkill.groupBy({
        by: ["skillId"],
        _count: { skillId: true },
        orderBy: { _count: { skillId: "desc" } },
        take: 5,
      }),
    ]);

  const skillIds = skillCounts.map((s) => s.skillId);
  const skills = await prisma.skill.findMany({ where: { id: { in: skillIds } } });
  const skillNameById = Object.fromEntries(skills.map((s) => [s.id, s.name]));

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        Moderator Dashboard
      </h1>
      <p className="mt-1 text-sm text-neutral-500">Platform overview.</p>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Participants" value={participants} />
        <Stat label="Startups" value={startups} />
        <Stat label="Open positions" value={lookingForTeam} color="text-orange-600" />
        <Stat label="Active startups" value={activeStartups} color="text-emerald-600" />
      </div>

      <div className="mt-8 rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-sm font-semibold text-neutral-900">Most popular skills</h2>
        <div className="mt-3 space-y-2">
          {skillCounts.map((s) => (
            <div key={s.skillId} className="flex items-center justify-between text-sm">
              <span className="text-neutral-600">{skillNameById[s.skillId]}</span>
              <span className="font-medium text-neutral-900">{s._count.skillId}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color?: string;
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className={`text-2xl font-semibold ${color ?? "text-neutral-900"}`}>{value}</div>
      <div className="text-xs text-neutral-400">{label}</div>
    </div>
  );
}

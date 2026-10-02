import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { STAGE_LABELS, STATUS_LABELS } from "@/lib/matching";

export default async function ModeratorStartupsPage() {
  const startups = await prisma.startup.findMany({
    orderBy: { createdAt: "desc" },
    include: { founder: true, teamMembers: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Startups</h1>
      <p className="mt-1 text-sm text-neutral-500">{startups.length} total.</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-100 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400">
            <tr>
              <th className="px-4 py-3">Startup</th>
              <th className="px-4 py-3">Founder</th>
              <th className="px-4 py-3">Stage</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Progress</th>
              <th className="px-4 py-3">Team</th>
            </tr>
          </thead>
          <tbody>
            {startups.map((s) => (
              <tr key={s.id} className="border-b border-neutral-50 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/startups/${s.id}`} className="font-medium text-blue-600 hover:underline">
                    {s.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-neutral-500">{s.founder.name}</td>
                <td className="px-4 py-3 text-neutral-500">{STAGE_LABELS[s.stage]}</td>
                <td className="px-4 py-3 text-neutral-500">{STATUS_LABELS[s.status]}</td>
                <td className="px-4 py-3 text-neutral-500">{s.progress}%</td>
                <td className="px-4 py-3 text-neutral-500">{s.teamMembers.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

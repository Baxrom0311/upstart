import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AVAILABILITY_LABELS } from "@/lib/matching";

export default async function ModeratorUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { skills: { include: { skill: true } }, founderOfStartups: true },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Users</h1>
      <p className="mt-1 text-sm text-neutral-500">{users.length} total.</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-100 bg-neutral-50 text-xs uppercase tracking-wide text-neutral-400">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Startup</th>
              <th className="px-4 py-3">Availability</th>
              <th className="px-4 py-3">Skills</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b border-neutral-50 last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/people/${u.id}`} className="font-medium text-blue-600 hover:underline">
                    {u.name}
                  </Link>
                  <div className="text-xs text-neutral-400">@{u.nickname}</div>
                </td>
                <td className="px-4 py-3 text-neutral-500">{u.role}</td>
                <td className="px-4 py-3 text-neutral-500">
                  {u.founderOfStartups[0]?.name ?? "—"}
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  {AVAILABILITY_LABELS[u.availability]}
                </td>
                <td className="px-4 py-3 text-neutral-500">
                  {u.skills.map((s) => s.skill.name).join(", ") || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import PersonCard from "@/components/PersonCard";
import { AVAILABILITY_LABELS } from "@/lib/matching";

type SearchParams = {
  q?: string;
  skill?: string;
  availability?: string;
};

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const skill = sp.skill ?? "";
  const availability = sp.availability ?? "";

  const skills = await prisma.skill.findMany({ orderBy: { name: "asc" } });

  const people = await prisma.user.findMany({
    where: {
      AND: [
        { role: "participant" },
        q
          ? {
              OR: [
                { name: { contains: q } },
                { nickname: { contains: q } },
                { direction: { contains: q } },
              ],
            }
          : {},
        availability ? { availability } : {},
        skill ? { skills: { some: { skill: { name: skill } } } } : {},
      ],
    },
    orderBy: { name: "asc" },
    include: { skills: { include: { skill: true } }, founderOfStartups: true },
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">People</h1>
      <p className="mt-1 text-sm text-neutral-500">Find your next teammate.</p>

      <form method="get" className="mt-6 flex flex-wrap gap-3">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search people..."
          className="input max-w-xs"
        />
        <select name="skill" defaultValue={skill} className="input w-auto">
          <option value="">All skills</option>
          {skills.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
        <select name="availability" defaultValue={availability} className="input w-auto">
          <option value="">Any availability</option>
          {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Filter
        </button>
      </form>

      {people.length === 0 ? (
        <div className="mt-16 text-center text-sm text-neutral-400">
          <p className="font-medium text-neutral-500">No one found.</p>
          <p>Try another skill or search term.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {people.map((p) => (
            <PersonCard key={p.id} person={p} />
          ))}
        </div>
      )}
    </div>
  );
}

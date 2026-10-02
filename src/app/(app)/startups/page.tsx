import { prisma } from "@/lib/prisma";
import { STAGES, STAGE_LABELS } from "@/lib/matching";
import StartupCard from "@/components/StartupCard";

type SearchParams = {
  q?: string;
  stage?: string;
  skill?: string;
  category?: string;
  team?: string;
};

export default async function StartupsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const stage = sp.stage ?? "";
  const skill = sp.skill ?? "";
  const category = sp.category ?? "";
  const teamOnly = sp.team === "1";

  const [skills, categoryRows] = await Promise.all([
    prisma.skill.findMany({ orderBy: { name: "asc" } }),
    prisma.startup.findMany({
      distinct: ["category"],
      select: { category: true },
      where: { category: { not: null } },
    }),
  ]);
  const categories = categoryRows.map((c) => c.category as string).sort();

  const startups = await prisma.startup.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { name: { contains: q } },
                { tagline: { contains: q } },
                { category: { contains: q } },
              ],
            }
          : {},
        stage ? { stage } : {},
        category ? { category } : {},
        teamOnly ? { status: "looking_for_cofounders" } : {},
        skill ? { requiredSkills: { some: { skill: { name: skill } } } } : {},
      ],
    },
    orderBy: { progress: "desc" },
    include: {
      founder: true,
      requiredSkills: { include: { skill: true } },
      teamMembers: true,
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">
        Discover Startups
      </h1>
      <p className="mt-1 text-sm text-neutral-500">
        Find your next teammate, or a startup you could help build.
      </p>

      <form method="get" className="mt-6 flex flex-wrap gap-3">
        <input
          type="text"
          name="q"
          defaultValue={q}
          placeholder="Search startups..."
          className="input max-w-xs"
        />
        <select name="stage" defaultValue={stage} className="input w-auto">
          <option value="">All stages</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {STAGE_LABELS[s]}
            </option>
          ))}
        </select>
        <select name="skill" defaultValue={skill} className="input w-auto">
          <option value="">All skills</option>
          {skills.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
        <select name="category" defaultValue={category} className="input w-auto">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-600">
          <input
            type="checkbox"
            name="team"
            value="1"
            defaultChecked={teamOnly}
            className="accent-blue-600"
          />
          Looking for team
        </label>
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Filter
        </button>
      </form>

      {startups.length === 0 ? (
        <div className="mt-16 text-center text-sm text-neutral-400">
          <p className="font-medium text-neutral-500">No startups found.</p>
          <p>Try another skill or category.</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {startups.map((s) => (
            <StartupCard key={s.id} startup={s} />
          ))}
        </div>
      )}
    </div>
  );
}

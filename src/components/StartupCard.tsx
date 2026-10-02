import Link from "next/link";
import { STAGE_LABELS, STATUS_LABELS } from "@/lib/matching";

export type StartupCardData = {
  id: string;
  name: string;
  tagline: string | null;
  stage: string;
  status: string;
  progress: number;
  founder: { name: string };
  requiredSkills: { skill: { name: string } }[];
  teamMembers: { id: string }[];
};

export default function StartupCard({ startup }: { startup: StartupCardData }) {
  return (
    <Link
      href={`/startups/${startup.id}`}
      className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold text-white">
            {startup.name.slice(0, 1)}
          </span>
          <div>
            <div className="font-semibold text-neutral-900">{startup.name}</div>
            <div className="text-xs text-neutral-400">by {startup.founder.name}</div>
          </div>
        </div>
        <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-medium text-neutral-500">
          {STAGE_LABELS[startup.stage] ?? startup.stage}
        </span>
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-neutral-600">{startup.tagline}</p>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-neutral-400">
          <span>Progress</span>
          <span>{startup.progress}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-neutral-100">
          <div
            className="h-1.5 rounded-full bg-emerald-500"
            style={{ width: `${startup.progress}%` }}
          />
        </div>
      </div>

      {startup.requiredSkills.length > 0 && (
        <div className="mt-4">
          <div className="text-[11px] font-medium text-neutral-400">Looking for</div>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {startup.requiredSkills.slice(0, 3).map((rs) => (
              <span
                key={rs.skill.name}
                className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700"
              >
                {rs.skill.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-neutral-100 pt-3 text-xs text-neutral-400">
        <span>{startup.teamMembers.length} on team</span>
        <span
          className={
            startup.status === "looking_for_cofounders"
              ? "font-medium text-orange-600"
              : ""
          }
        >
          {STATUS_LABELS[startup.status] ?? startup.status}
        </span>
      </div>
    </Link>
  );
}

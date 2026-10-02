import Link from "next/link";
import { AVAILABILITY_LABELS } from "@/lib/matching";

export type PersonCardData = {
  id: string;
  name: string;
  nickname: string;
  direction: string | null;
  availability: string;
  skills: { skill: { name: string } }[];
  founderOfStartups: { name: string }[];
};

export default function PersonCard({ person }: { person: PersonCardData }) {
  return (
    <Link
      href={`/people/${person.id}`}
      className="flex flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
    >
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white">
          {person.name.slice(0, 1)}
        </span>
        <div>
          <div className="font-semibold text-neutral-900">{person.name}</div>
          <div className="text-xs text-neutral-400">
            @{person.nickname}
            {person.direction ? ` · ${person.direction}` : ""}
          </div>
        </div>
      </div>

      {person.founderOfStartups.length > 0 && (
        <div className="mt-3 text-xs text-neutral-500">
          Building{" "}
          <span className="font-medium text-neutral-700">
            {person.founderOfStartups.map((s) => s.name).join(", ")}
          </span>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1.5">
        {person.skills.slice(0, 4).map((s) => (
          <span
            key={s.skill.name}
            className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600"
          >
            {s.skill.name}
          </span>
        ))}
      </div>

      {person.availability === "open_to_join" && (
        <div className="mt-4 border-t border-neutral-100 pt-3 text-xs font-medium text-emerald-600">
          {AVAILABILITY_LABELS[person.availability]}
        </div>
      )}
      {person.availability === "open_to_collaboration" && (
        <div className="mt-4 border-t border-neutral-100 pt-3 text-xs font-medium text-blue-600">
          {AVAILABILITY_LABELS[person.availability]}
        </div>
      )}
    </Link>
  );
}

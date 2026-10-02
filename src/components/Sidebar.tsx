import Link from "next/link";

type Props = {
  id: string;
  name: string;
  nickname: string;
  role: string;
};

const PARTICIPANT_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/startups", label: "Discover Startups" },
  { href: "/people", label: "People" },
  { href: "/my-startup", label: "My Startup" },
];

const MODERATOR_LINKS = [
  { href: "/moderator", label: "Dashboard" },
  { href: "/moderator/users", label: "Users" },
  { href: "/moderator/startups", label: "Startups" },
];

export default function Sidebar({ id, name, nickname, role }: Props) {
  const links = role === "moderator" ? MODERATOR_LINKS : PARTICIPANT_LINKS;

  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-neutral-200 bg-white">
      <div className="px-5 py-6">
        <span className="text-lg font-semibold tracking-tight text-blue-700">
          UpStart
        </span>
        <p className="mt-0.5 text-xs text-neutral-400">School 21 Ecosystem</p>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-neutral-200 p-3">
        <Link
          href={role === "moderator" ? "/moderator" : `/people/${id}`}
          className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-neutral-50"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
            {name.slice(0, 1)}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-medium text-neutral-800">{name}</span>
            <span className="text-xs text-neutral-400">@{nickname}</span>
          </span>
        </Link>
        <form action="/api/logout" method="post" className="mt-2">
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-1.5 text-left text-xs text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}

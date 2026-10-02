import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";

export default async function ModeratorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || user.role !== "moderator") redirect("/dashboard");

  return <div className="mx-auto max-w-6xl px-6 py-10">{children}</div>;
}

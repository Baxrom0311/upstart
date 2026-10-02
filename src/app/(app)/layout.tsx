import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import Sidebar from "@/components/Sidebar";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-screen">
      <Sidebar id={user.id} name={user.name} nickname={user.nickname} role={user.role} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}

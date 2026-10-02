import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const COOKIE_NAME = "upstart_uid";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const uid = cookieStore.get(COOKIE_NAME)?.value;
  if (!uid) return null;

  return prisma.user.findUnique({
    where: { id: uid },
    include: {
      skills: { include: { skill: true } },
      founderOfStartups: true,
      teamMemberships: { include: { startup: true } },
    },
  });
}

export async function setCurrentUser(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCurrentUser() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

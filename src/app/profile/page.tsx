import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProfileForm from "@/components/profile/ProfileForm";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { displayName: true, email: true, avatar: true, isGuest: true },
  });
  if (!user) redirect("/login");
  if (user.isGuest) redirect("/lobby");

  return (
    <ProfileForm
      initialDisplayName={user.displayName}
      initialAvatar={user.avatar ?? null}
      email={user.email}
    />
  );
}

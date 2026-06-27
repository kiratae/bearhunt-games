import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { displayName: true, email: true, avatar: true },
  });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  return NextResponse.json(user);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { displayName, avatar, currentPassword, newPassword } = body;

  const updates: Record<string, string> = {};

  if (displayName !== undefined) {
    const name = displayName.trim();
    if (!name) return NextResponse.json({ error: "Display name cannot be empty" }, { status: 400 });
    if (name.length > 30) return NextResponse.json({ error: "Display name too long (max 30 chars)" }, { status: 400 });
    updates.displayName = name;
  }

  if (avatar !== undefined) {
    // Accept null (remove) or base64 data URL
    if (avatar !== null && !avatar.startsWith("data:image/")) {
      return NextResponse.json({ error: "Invalid image format" }, { status: 400 });
    }
    updates.avatar = avatar;
  }

  if (newPassword !== undefined) {
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (!currentPassword) {
      return NextResponse.json({ error: "Current password required" }, { status: 400 });
    }
    if (!user.passwordHash) {
      return NextResponse.json({ error: "Account has no password set" }, { status: 400 });
    }
    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    const pwRe = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;
    if (!pwRe.test(newPassword)) {
      return NextResponse.json({ error: "New password does not meet requirements" }, { status: 400 });
    }

    updates.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  await prisma.user.update({ where: { id: session.user.id }, data: updates });

  return NextResponse.json({ ok: true });
}

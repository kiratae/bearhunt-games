import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST() {
  // Fire-and-forget cleanup of guests older than 24 h
  prisma.user.deleteMany({
    where: { isGuest: true, createdAt: { lt: new Date(Date.now() - 86_400_000) } },
  }).catch(() => {});

  const guestToken = crypto.randomUUID();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const displayName = `Guest#${suffix}`;
  const email = `guest-${guestToken}@guest.local`;

  const user = await prisma.user.create({
    data: { email, displayName, isGuest: true, guestToken },
  });

  return NextResponse.json({ guestToken: user.guestToken, displayName: user.displayName });
}

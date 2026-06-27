import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { email, password, displayName, otpCode } = await req.json();

  if (!email || !password || !displayName || !otpCode) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const record = await prisma.emailVerification.findUnique({ where: { email } });

  if (!record) {
    return NextResponse.json({ error: "No verification code found — please request a new one" }, { status: 400 });
  }
  if (record.expiresAt < new Date()) {
    await prisma.emailVerification.delete({ where: { email } });
    return NextResponse.json({ error: "Verification code expired — please request a new one" }, { status: 400 });
  }
  if (record.otp !== otpCode.trim()) {
    return NextResponse.json({ error: "Incorrect verification code" }, { status: 400 });
  }

  // Clean up the verification record
  await prisma.emailVerification.delete({ where: { email } });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({ data: { email, passwordHash, displayName } });

  return NextResponse.json({ ok: true }, { status: 201 });
}

import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

function validatePassword(password: string): string | null {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must contain a lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must contain a number";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain a special character";
  return null;
}

export async function POST(req: Request) {
  const { email, otpCode, newPassword } = await req.json();

  if (!email || !otpCode || !newPassword) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  const pwError = validatePassword(newPassword);
  if (pwError) {
    return NextResponse.json({ error: pwError }, { status: 400 });
  }

  const record = await prisma.passwordReset.findUnique({ where: { email } });

  if (!record) {
    return NextResponse.json({ error: "No reset code found — please request a new one" }, { status: 400 });
  }
  if (record.expiresAt < new Date()) {
    await prisma.passwordReset.delete({ where: { email } });
    return NextResponse.json({ error: "Code expired — please request a new one" }, { status: 400 });
  }
  if (record.otp !== otpCode.trim()) {
    return NextResponse.json({ error: "Incorrect code" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ error: "Account not found" }, { status: 404 });
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { email }, data: { passwordHash } });
  await prisma.passwordReset.delete({ where: { email } });

  return NextResponse.json({ ok: true });
}

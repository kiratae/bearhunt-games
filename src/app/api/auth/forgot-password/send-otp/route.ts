import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";

const EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
  }

  // Rate-limit: block if a valid OTP was sent in the last 60 seconds
  const recent = await prisma.passwordReset.findUnique({ where: { email } });
  if (recent && recent.expiresAt > new Date()) {
    const sentAgo = Math.floor((Date.now() - recent.createdAt.getTime()) / 1000);
    if (sentAgo < 60) {
      return NextResponse.json(
        { error: `Please wait ${60 - sentAgo}s before requesting another code` },
        { status: 429 }
      );
    }
  }

  // Always return success even if email not found (prevents enumeration)
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ ok: true });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.passwordReset.upsert({
    where: { email },
    update: { otp, expiresAt, createdAt: new Date() },
    create: { email, otp, expiresAt },
  });

  try {
    await sendOtpEmail(email, otp, "reset");
  } catch (err) {
    console.error("Failed to send password reset email:", err);
    return NextResponse.json({ error: "Failed to send email" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

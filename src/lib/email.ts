import nodemailer from "nodemailer";

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendOtpEmail(
  to: string,
  otp: string,
  type: "verify" | "reset" = "verify"
): Promise<void> {
  const isReset = type === "reset";
  const subject = isReset
    ? "Reset your BearHunt Games password"
    : "Your BearHunt Games verification code";
  const heading = isReset ? "Password Reset" : "Verify your email";
  const body = isReset
    ? "Use this code to reset your password:"
    : "Enter this code to verify your email address:";

  if (!process.env.SMTP_HOST) {
    console.log(`\n[DEV] ${isReset ? "Password reset" : "Email verify"} OTP for ${to}: ${otp}\n`);
    return;
  }

  const from = process.env.EMAIL_FROM ?? "BearHunt Games <noreply@bearhunt.games>";
  const transporter = createTransporter();

  await transporter.sendMail({
    from,
    to,
    subject,
    html: `
      <div style="font-family:sans-serif;max-width:400px;margin:0 auto;padding:32px">
        <h2 style="color:#1e1b4b;margin-bottom:4px">BearHunt Games</h2>
        <h3 style="color:#374151;font-weight:600;margin-bottom:8px">${heading}</h3>
        <p style="color:#374151;margin-bottom:24px">${body}</p>
        <div style="background:#f3f4f6;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px">
          <span style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#4f46e5;font-family:monospace">
            ${otp}
          </span>
        </div>
        <p style="color:#6b7280;font-size:14px">This code expires in <strong>10 minutes</strong>.</p>
        <p style="color:#6b7280;font-size:14px">If you didn't request this, you can ignore this email.</p>
      </div>
    `,
    text: `${heading}\n\n${body} ${otp}\n\nThis code expires in 10 minutes.`,
  });
}

import nodemailer from "nodemailer";

interface SendMailOptions {
  to?: string;
  subject: string;
  text?: string;
  html?: string;
}

/**
 * Sends an email notification using Outlook SMTP.
 */
export async function sendNotification({
  to = process.env.SMTP_TO!,
  subject,
  text,
  html,
}: SendMailOptions): Promise<void> {
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // use TLS
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Send email
    await transporter.sendMail({
      from: `"CHAK Support" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log(`✅ Email sent successfully to ${to}`);
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw new Error("Failed to send email notification");
  }
}
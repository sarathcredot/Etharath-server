

import nodemailer from "nodemailer";

function required(name:any) {
    const v = process.env[name];
    if (!v) throw new Error(`Missing env var: ${name}`);
    return v;
}

const SMTP_HOST = required("SMTP_HOST");
const SMTP_PORT = Number(required("SMTP_PORT"));
const SMTP_SECURE = String(process.env.SMTP_SECURE ?? "true") === "true";

const EMAIL = required("EMAIL");
const EMAIL_PASSWORD = required("EMAIL_PASSWORD");
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || "No-Reply";

export const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_SECURE, // true for 465, false for 587
    auth: {
        user: EMAIL,
        pass: EMAIL_PASSWORD,
    },

    // Production reliability
    pool: true,              // reuse connections
    maxConnections: 5,
    maxMessages: 100,

    // Timeouts help prevent hanging requests
    connectionTimeout: 20_000,
    greetingTimeout: 20_000,
    socketTimeout: 30_000,

    // TLS defaults are usually fine.
    // DO NOT set rejectUnauthorized:false in production.
    tls: {
        minVersion: "TLSv1.2",
    },
});

export async function verifyMailer() {
    // Validate SMTP auth + connectivity at boot
    await transporter.verify();
    return true;
}

export async function sendEmail({ to, subject, html, text, replyTo }:any) {
    if (!to) throw new Error("sendEmail: 'to' is required");
    if (!subject) throw new Error("sendEmail: 'subject' is required");
    if (!html && !text) throw new Error("sendEmail: either 'html' or 'text' is required");

    const from = `"${EMAIL_FROM_NAME}" <${EMAIL}>`;

    const info = await transporter.sendMail({
        from,
        to,
        subject,
        text,
        html,
        replyTo,
    });

    return {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        response: info.response,
    };
}

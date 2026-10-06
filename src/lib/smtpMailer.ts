import type { SendMailOptions } from 'nodemailer';
import { logger } from './logger';

let _transporter: any = null;

function parseEnvList(raw?: string) {
  if (!raw) return [];
  return String(raw)
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);
}

async function getTransporter() {
  if (_transporter) return _transporter;
  // nodemailer 10 ships both an ESM and a CJS build. Depending on which one the
  // runtime resolves, `createTransport` sits either on the module namespace or
  // under `default`, so pick whichever actually carries it.
  const nodemailerModule: any = await import('nodemailer');
  const nodemailer = nodemailerModule?.createTransport ? nodemailerModule : nodemailerModule?.default;
  if (!nodemailer?.createTransport) {
    logger.error('[smtpMailer] Could not resolve nodemailer.createTransport from the imported module');
    return null;
  }
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpSecure = (process.env.SMTP_SECURE || 'true') === 'true';
  const smtpUser = typeof process.env.SMTP_USER === 'string' ? process.env.SMTP_USER.trim() : process.env.SMTP_USER;
  const smtpPassRaw = typeof process.env.SMTP_PASS === 'string' ? process.env.SMTP_PASS.trim() : process.env.SMTP_PASS;
  const smtpPass = smtpPassRaw ? String(smtpPassRaw).replace(/\s+/g, '') : smtpPassRaw;

  if (!smtpUser || !smtpPass) {
    logger.warn('[smtpMailer] SMTP credentials not configured - SMTP_USER or SMTP_PASS missing');
    return null;
  }

  try {
    _transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      // Connection timeout settings for serverless environments
      connectionTimeout: 10000, // 10 seconds
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    await _transporter.verify();
    logger.info('[smtpMailer] SMTP transporter verified successfully');
  } catch (e: any) {
    logger.error('[smtpMailer] SMTP transporter verification failed', e?.message || e);
    // Keep transporter anyway - send may still work in some cases
  }

  return _transporter;
}

export type MailPayload = {
  to?: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
};

export async function sendMail(payload: MailPayload) {
  const transporter = await getTransporter();
  const fromAddress = (payload.from || process.env.EMAIL_FROM || process.env.SMTP_USER) as string;
  const replyTo = payload.replyTo || process.env.SMTP_USER;

  // combine env-level CC/BCC
  const envCc = parseEnvList(process.env.EMAIL_CC);
  const envBcc = parseEnvList(process.env.EMAIL_BCC);

  const ccList = ([] as string[])
    .concat(Array.isArray(payload.cc) ? payload.cc : (payload.cc ? String(payload.cc).split(',') : []))
    .map(s => String(s).trim())
    .filter(Boolean)
    .concat(envCc);

  const bccList = ([] as string[])
    .concat(Array.isArray(payload.bcc) ? payload.bcc : (payload.bcc ? String(payload.bcc).split(',') : []))
    .map(s => String(s).trim())
    .filter(Boolean)
    .concat(envBcc);

  const mailOptions: SendMailOptions = {
    from: fromAddress,
    to: payload.to,
    replyTo,
    cc: ccList.length ? ccList.join(',') : undefined,
    bcc: bccList.length ? bccList.join(',') : undefined,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  };

  if (!transporter) {
    // No SMTP configured — log a warning so deployed logs surface the issue.
    try {
      logger.warn('SMTP not configured; skipping sendMail', { to: payload.to, subject: payload.subject });
    } catch {
      // ignore logging errors
    }
    return { success: false, error: 'no_smtp', mailOptions };
  }

  try {
    const result = await transporter.sendMail(mailOptions as any);
    return { success: true, result };
  } catch (err: any) {
    try { logger.error('SMTP sendMail failed', { error: String(err?.message || err), to: payload.to, subject: payload.subject }); } catch {}
    return { success: false, error: String(err?.message || err), details: err };
  }
}

export default { sendMail };

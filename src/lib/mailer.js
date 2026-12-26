// Optional email notifications for new enquiries. Does nothing unless SMTP_HOST is set.

const esc = (s = '') =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export async function notifyNewLead(lead, settings) {
  if (!process.env.SMTP_HOST) return { sent: false, reason: 'smtp-not-configured' };

  const to = settings?.leads?.notifyEmail || settings?.contact?.email;
  if (!to) return { sent: false, reason: 'no-recipient' };

  try {
    const nodemailer = (await import('nodemailer')).default;
    const port = Number(process.env.SMTP_PORT || 587);
    const transport = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });

    const rows = [
      ['Name', lead.name],
      ['Phone', lead.phone],
      ['Email', lead.email],
      ['Company', lead.company],
      ['Service', lead.service],
      ['Form', lead.source],
      ['Page', lead.page],
      ...Object.entries(lead.details || {}),
      ['Message', lead.message],
    ].filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');

    const html = `<h2 style="font-family:sans-serif">New website enquiry</h2><table style="font-family:sans-serif;border-collapse:collapse">${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:6px 16px 6px 0;color:#666;vertical-align:top">${esc(k)}</td><td style="padding:6px 0">${esc(v)}</td></tr>`
      )
      .join('')}</table>`;

    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: lead.email || undefined,
      subject: `New enquiry from ${lead.name || lead.phone || 'the website'}`,
      text: rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error('[mailer] could not send enquiry notification:', err.message);
    return { sent: false, reason: 'send-failed' };
  }
}

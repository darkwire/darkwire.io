import dotenv from 'dotenv';

dotenv.config();

const { MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_API_BASE } = process.env;

const apiKey = MAILGUN_API_KEY;
const domain = MAILGUN_DOMAIN;
// Override for the EU region: https://api.eu.mailgun.net/v3
const apiBase = MAILGUN_API_BASE || 'https://api.mailgun.net/v3';

/**
 * Send a message through the Mailgun HTTP API.
 *
 * Uses global fetch (Node >= 18) rather than the abandoned `mailgun-js`
 * package, whose dependency tree carries several unpatched advisories
 * (form-data CRLF injection, netmask/pac-resolver, thenify).
 * The MAILGUN_API_KEY / MAILGUN_DOMAIN config is unchanged.
 */
export default async data => {
  if (!apiKey || !domain) {
    return;
  }

  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined && value !== null) {
      body.append(key, value);
    }
  }

  const response = await fetch(`${apiBase}/${encodeURIComponent(domain)}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString('base64')}`,
    },
    body,
  });

  if (!response.ok) {
    throw new Error(`Mailgun responded ${response.status}`);
  }
};

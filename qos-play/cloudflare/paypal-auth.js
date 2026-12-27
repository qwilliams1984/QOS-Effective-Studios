// Sandbox only. Never expose credentials or access tokens to clients.
const SANDBOX = 'https://api-m.sandbox.paypal.com';
export async function getSandboxAccessToken(env, request = fetch) {
  if (env.PAYPAL_BASE_URL !== SANDBOX) throw new Error('Sandbox configuration required');
  const id = env.PAYPAL_CLIENT_ID;
  const secret = env.PAYPAL_CLIENT_SECRET;
  if (typeof id !== 'string' || !id.trim() || typeof secret !== 'string' || !secret.trim()) throw new Error('PayPal credentials missing');
  const response = await request(SANDBOX + '/v1/oauth2/token', {
    method: 'POST',
    redirect: 'error',
    headers: {
      Authorization: 'Basic ' + btoa(id + ':' + secret),
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json'
    },
    body: 'grant_type=client_credentials'
  });
  if (!response.ok) throw new Error('Sandbox authentication failed');
  const data = await response.json();
  if (typeof data.access_token !== 'string' || !data.access_token || String(data.token_type).toLowerCase() !== 'bearer') throw new Error('Invalid sandbox token response');
  return data.access_token;
}

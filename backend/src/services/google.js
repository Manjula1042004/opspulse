const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client();

// Checks with Google's keys that the token is genuine and was issued for this app
async function verifyGoogleToken(credential) {
  const ticket = await client.verifyIdToken({ idToken: credential, audience: process.env.GOOGLE_CLIENT_ID });
  const { sub, email, email_verified: verified, name } = ticket.getPayload();
  if (!verified) throw new Error('Email not verified');
  return { googleId: sub, email: email.toLowerCase(), name: (name || email).slice(0, 60) };
}

module.exports = { verifyGoogleToken };

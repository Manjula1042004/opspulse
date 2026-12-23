const User = require('../models/User');
const { isSafeUrl } = require('../utils/urlSafety');
const { sendToUser } = require('./socket');

// Posts a message to a Discord or Slack webhook
async function sendWebhook(url, message) {
  if (!url || !(await isSafeUrl(url))) return false;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Discord reads "content", Slack reads "text"
      body: JSON.stringify({ content: message, text: message }),
      redirect: 'manual',
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// Shows a pop-up in open screens and sends the webhook, if one is set
async function sendAlert(userId, type, message) {
  sendToUser(userId, 'alert', { type, message });
  const user = await User.findById(userId).select('webhookUrl');
  sendWebhook(user?.webhookUrl, message); // not awaited, so checks are never delayed
}

module.exports = { sendAlert, sendWebhook };

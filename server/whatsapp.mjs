import { db, recordNotification } from './database.mjs';

const templates = {
  booking: process.env.WHATSAPP_TEMPLATE_BOOKING,
  on_the_way: process.env.WHATSAPP_TEMPLATE_ON_THE_WAY,
  picked_up: process.env.WHATSAPP_TEMPLATE_PICKED_UP,
  godown: process.env.WHATSAPP_TEMPLATE_GODOWN,
};

export function whatsappStatus() {
  const configured = Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN);
  const missingTemplates = Object.entries(templates).filter(([, value]) => !value).map(([key]) => key);
  return { configured, missingTemplates };
}

export async function sendPickupMessage(pickup, eventType, userId = pickup.customer_id) {
  const status = whatsappStatus();
  if (!status.configured || !templates[eventType]) {
    const reason = !status.configured
      ? 'Official WhatsApp Cloud API credentials are not configured.'
      : `No approved WhatsApp template is configured for ${eventType}.`;
    await recordNotification({ userId, pickupId: pickup.id, eventType, status: 'not_configured', details: reason });
    return { status: 'not_configured', message: reason };
  }

  const customer = await db.prepare('SELECT phone, name, firm_name FROM users WHERE id = ?').get(userId);
  if (!customer) {
    const message = 'Customer phone number is not available.';
    await recordNotification({ userId, pickupId: pickup.id, eventType, status: 'failed', details: message });
    return { status: 'failed', message };
  }
  const parameters = [
    pickup.booking_id,
    customer.firm_name || customer.name,
    String(eventType === 'picked_up' ? pickup.actual_boxes ?? pickup.boxes : pickup.boxes),
  ];
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v22.0';
  const url = `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(process.env.WHATSAPP_PHONE_NUMBER_ID)}/messages`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to: customer.phone.length === 10 ? `91${customer.phone}` : customer.phone,
      type: 'template',
      template: {
        name: templates[eventType],
        language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || 'en_US' },
        components: [{
          type: 'body',
          parameters: parameters.map((text) => ({ type: 'text', text: String(text) })),
        }],
      },
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 800);
    await recordNotification({ userId, pickupId: pickup.id, eventType, status: 'failed', details: `Meta API ${response.status}: ${detail}` });
    console.error('WhatsApp Cloud API delivery failed:', response.status, detail);
    return { status: 'failed', message: 'The booking was saved, but WhatsApp did not confirm delivery.' };
  }
  const result = await response.json();
  await recordNotification({
    userId, pickupId: pickup.id, eventType, status: 'sent',
    details: result.messages?.[0]?.id || 'Accepted by WhatsApp Cloud API.',
  });
  return { status: 'sent', message: 'WhatsApp notification accepted by Meta.' };
}

export async function sendWhatsAppText(phone, text, pickupId = null, userId = null, eventType = 'inbound_reply') {
  if (!process.env.WHATSAPP_PHONE_NUMBER_ID || !process.env.WHATSAPP_ACCESS_TOKEN) {
    const message = 'Official WhatsApp Cloud API credentials are not configured.';
    await recordNotification({ userId, pickupId, eventType, status: 'not_configured', details: message });
    return { status: 'not_configured', message };
  }
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v22.0';
  const url = `https://graph.facebook.com/${encodeURIComponent(apiVersion)}/${encodeURIComponent(process.env.WHATSAPP_PHONE_NUMBER_ID)}/messages`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: phone.length === 10 ? `91${phone}` : phone,
      type: 'text',
      text: { body: text },
    }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 800);
    await recordNotification({ userId, pickupId, eventType, status: 'failed', details: `Meta API ${response.status}: ${detail}` });
    console.error('WhatsApp reply delivery failed:', response.status, detail);
    return { status: 'failed', message: 'WhatsApp did not confirm delivery.' };
  }
  const result = await response.json();
  await recordNotification({
    userId, pickupId, eventType, status: 'sent',
    details: result.messages?.[0]?.id || 'Accepted by WhatsApp Cloud API.',
  });
  return { status: 'sent', message: 'WhatsApp notification accepted by Meta.' };
}

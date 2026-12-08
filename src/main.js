const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || '';
const AGENT_WHATSAPP = '919266776898';

document.querySelector('#year').textContent = new Date().getFullYear();

const gate = document.querySelector('#lead-gate');
const gateForm = document.querySelector('#gate-form');
const gateStatus = document.querySelector('#gate-status');
const gateSessionKey = 'eldeco-lead-gate-submitted-v1';
const pageContent = [...document.body.children].filter((element) => element !== gate);
const hasSubmitted = sessionStorage.getItem(gateSessionKey) === '1';
const isLocalHost = ['localhost', '127.0.0.1'].includes(location.hostname);

if (hasSubmitted || (isLocalHost && !N8N_WEBHOOK_URL.trim())) {
  gate.hidden = true;
} else {
  pageContent.forEach((element) => { element.inert = true; });
  document.body.classList.add('gate-open');
  gateForm.elements.name.focus({ preventScroll: true });
}

gateForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!gateForm.reportValidity()) return;
  if (!N8N_WEBHOOK_URL.trim()) {
    gateStatus.textContent = 'Enquiry saving is not connected yet. The website owner must add the n8n production webhook before publishing.';
    return;
  }

  const submit = gateForm.querySelector('button[type="submit"]');
  const formData = new FormData(gateForm);
  const payload = {
    name: String(formData.get('name') || '').trim(),
    mobile: String(formData.get('mobile') || '').trim(),
    email: String(formData.get('email') || '').trim().toLowerCase(),
    project: String(formData.get('project') || ''),
    property_type: String(formData.get('property_type') || ''),
    contact_consent: gateForm.elements.contact_consent.checked,
    consent_text_version: 'eldeco-lead-gate-v1',
    consented_at: new Date().toISOString(),
    source: 'eldeco-website-gate',
    source_lead_id: `eldeco-${crypto.randomUUID()}`,
    page_url: location.href,
    website: String(formData.get('website') || ''),
  };

  submit.disabled = true;
  gateStatus.textContent = 'Saving your enquiry…';
  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams(payload),
    });
    if (!response.ok) throw new Error('Lead save failed');
    sessionStorage.setItem(gateSessionKey, '1');
    gate.hidden = true;
    pageContent.forEach((element) => { element.inert = false; });
    document.body.classList.remove('gate-open');
    document.querySelector('#overview').scrollIntoView({ behavior: 'smooth' });
  } catch {
    gateStatus.textContent = 'We could not save your enquiry. Please try again or call +91 92667 76898.';
  } finally {
    submit.disabled = false;
  }
});

const form = document.querySelector('#lead-form');
const status = document.querySelector('#form-status');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const submit = form.querySelector('button[type="submit"]');
  submit.disabled = true;
  status.textContent = 'WhatsApp is opening. Tap Send there to submit this follow-up.';
  const data = Object.fromEntries(new FormData(form).entries());
  const lines = [
    'Hi, I am interested in Eldeco 7 Peaks Residences.',
    `Name: ${data.name}`,
    `Phone: ${data.phone}`,
    `Configuration: ${data.configuration || 'Please advise'}`,
    `Buying timeline: ${data.timeline || 'Not specified'}`,
    `Question: ${data.message || 'Please share the latest project details.'}`,
  ];
  window.open(`https://wa.me/${AGENT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
  submit.disabled = false;
});

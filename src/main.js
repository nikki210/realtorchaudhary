const N8N_WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL || '';
const AGENT_WHATSAPP = '919266776898';

document.querySelector('#year').textContent = new Date().getFullYear();

const menuToggle = document.querySelector('#menu-toggle');
const siteMenu = document.querySelector('#site-menu');
const typesToggle = document.querySelector('#types-toggle');
const propertySubmenu = document.querySelector('#property-submenu');

function closeSiteMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open site menu');
  siteMenu.hidden = true;
  typesToggle.setAttribute('aria-expanded', 'false');
  propertySubmenu.hidden = true;
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open site menu' : 'Close site menu');
  siteMenu.hidden = isOpen;
  if (isOpen) {
    typesToggle.setAttribute('aria-expanded', 'false');
    propertySubmenu.hidden = true;
  }
});

typesToggle.addEventListener('click', () => {
  const isOpen = typesToggle.getAttribute('aria-expanded') === 'true';
  typesToggle.setAttribute('aria-expanded', String(!isOpen));
  propertySubmenu.hidden = isOpen;
});

siteMenu.addEventListener('click', (event) => {
  if (event.target.closest('a')) closeSiteMenu();
});

document.addEventListener('click', (event) => {
  if (!event.target.closest('.nav-menu')) closeSiteMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    closeSiteMenu();
    menuToggle.focus();
  }
});

const gate = document.querySelector('#lead-gate');
const gateForm = document.querySelector('#gate-form');
const gateStatus = document.querySelector('#gate-status');
const gateSessionKey = 'eldeco-lead-gate-submitted-v1';
const pageContent = [...document.body.children].filter((element) => element !== gate);
const hasSubmitted = sessionStorage.getItem(gateSessionKey) === '1';
const isLocalHost = ['localhost', '127.0.0.1'].includes(location.hostname);

function unlockProjectPage() {
  sessionStorage.setItem(gateSessionKey, '1');
  gate.hidden = true;
  pageContent.forEach((element) => { element.inert = false; });
  document.body.classList.remove('gate-open');
  document.querySelector('#overview').scrollIntoView({ behavior: 'smooth' });
}

function showWhatsAppFallback(payload, notice = 'n8n is not connected, so this enquiry has not been saved to the lead sheet.') {
  const lines = [
    'Hi, I submitted an enquiry on the project website.',
    `Name: ${payload.name}`,
    `Mobile: ${payload.mobile}`,
    `Email: ${payload.email}`,
    `Project: ${payload.project}`,
    `Property type: ${payload.property_type}`,
    `Website: ${payload.page_url}`,
  ];
  const whatsappUrl = `https://wa.me/${AGENT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;

  gateStatus.replaceChildren();
  gateStatus.append(`${notice} Send it on WhatsApp, or continue browsing. `);
  const whatsappLink = document.createElement('a');
  whatsappLink.href = whatsappUrl;
  whatsappLink.target = '_blank';
  whatsappLink.rel = 'noopener';
  whatsappLink.textContent = 'Send enquiry on WhatsApp';
  gateStatus.append(whatsappLink);

  const continueButton = document.createElement('button');
  continueButton.type = 'button';
  continueButton.className = 'button wide';
  continueButton.style.marginTop = '12px';
  continueButton.textContent = 'Continue to project details';
  continueButton.addEventListener('click', unlockProjectPage, { once: true });
  gateStatus.append(continueButton);
}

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
  gateStatus.textContent = N8N_WEBHOOK_URL.trim() ? 'Saving your enquiry…' : 'Preparing your enquiry…';
  if (!N8N_WEBHOOK_URL.trim()) {
    showWhatsAppFallback(payload);
    submit.disabled = false;
    return;
  }

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: new URLSearchParams(payload),
    });
    if (!response.ok) throw new Error('Lead save failed');
    unlockProjectPage();
  } catch {
    showWhatsAppFallback(payload, 'The n8n connection failed, so we could not confirm whether this enquiry was saved.');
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

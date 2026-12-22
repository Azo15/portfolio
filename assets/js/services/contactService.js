const TOPIC_TEMPLATES = {
  'AI & Computer Vision': {
    tr: 'Merhaba Azo, Bilgisayarlı Görü (OpenCV / MediaPipe) ve Yapay Zekâ projeleriniz hakkında görüşmek isterim. Proje kapsamı ve teknik detayları paylaşabilir miyiz?',
    en: 'Hi Azo, I would like to discuss your Computer Vision (OpenCV / MediaPipe) and AI engineering work regarding a potential project or role.'
  },
  'Embedded Systems & Robotics': {
    tr: 'Merhaba Azo, ESP32/Arduino ve donanım-yazılım entegrasyonu alanındaki gömülü sistem çalışmalarınızla ilgili bir iş birliği görüşmesi yapmak istiyorum.',
    en: 'Hi Azo, I am reaching out regarding your Embedded Systems & Robotics projects (ESP32/Arduino/Serial) for a technical collaboration.'
  },
  'Full-Stack Engineering': {
    tr: 'Merhaba Azo, Laravel, .NET Core ve modern web mimarileri üzerine geliştirdiğiniz Full-Stack projeler hakkında ekip içi bir fırsat için ulaşmak istedim.',
    en: 'Hi Azo, I would love to connect regarding a Full-Stack Engineering opportunity involving Laravel, .NET, or modern web architecture.'
  },
  'Research / Collaboration': {
    tr: 'Merhaba Azo, TÜBİTAK 2209-A ve teknik borç analizi gibi araştırma çalışmalarınız üzerine ortak bir akademik/Ar-Ge çalışması hakkında görüşebilir miyiz?',
    en: 'Hi Azo, I am interested in collaborating on applied software engineering research and prototype development.'
  },
  'Other': {
    tr: 'Merhaba Azo, yazılım mühendisliği çalışmalarınız hakkında sizinle iletişime geçmek istedim.',
    en: 'Hi Azo, I would like to get in touch regarding your software engineering work.'
  }
};

export function showToast(message, type = 'success') {
  const toast = document.querySelector('[data-toast]');
  if (!toast) return;
  toast.textContent = message;
  toast.dataset.type = type;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove('is-visible'), 3400);
}

export function buildContactMessage({ name, email, topic, message }) {
  return `From: ${name}\nEmail: ${email}\nTopic: ${topic}\n\n${message}`;
}

async function copyContactMessage(form) {
  if (!form.reportValidity()) return false;
  const body = buildContactMessage(Object.fromEntries(new FormData(form)));
  const isTr = document.documentElement.lang === 'tr';
  try {
    await navigator.clipboard.writeText(body);
    showToast(isTr ? 'Düzenli mesaj panoya kopyalandı.' : 'Structured message copied to clipboard.');
    return true;
  } catch {
    showToast(isTr ? 'Bu tarayıcıda pano erişimi kullanılamıyor.' : 'Clipboard access is unavailable in this browser.', 'error');
    return false;
  }
}

export function bindContactForm(form, emailAddress) {
  if (!form) return;

  const submitBtn = form.querySelector('[type="submit"]');
  const receiptMount = form.parentElement?.querySelector('[data-contact-receipt]');
  const defaultBtnHtml = submitBtn?.innerHTML || '';
  const charCounter = form.querySelector('[data-char-count]');
  const messageField = form.querySelector('#contact-message');
  const topicField = form.querySelector('#contact-topic');
  const templateBtn = form.querySelector('[data-fill-template]');
  const maxChars = Number(messageField?.getAttribute('maxlength')) || 600;

  const updateCharCounter = () => {
    if (!charCounter || !messageField) return;
    const len = messageField.value.length;
    charCounter.textContent = `${len} / ${maxChars}`;
    charCounter.classList.toggle('is-ready', len >= 12);
    charCounter.classList.toggle('is-limit', len >= maxChars * 0.9);
  };

  const syncFieldState = (fieldEl) => {
    if (!fieldEl || !fieldEl.name) return;
    const wrapper = fieldEl.closest('.field');
    if (!wrapper) return;
    if (!fieldEl.value.trim()) {
      wrapper.classList.remove('is-valid', 'is-invalid');
      return;
    }
    const valid = fieldEl.checkValidity();
    wrapper.classList.toggle('is-valid', valid);
    wrapper.classList.toggle('is-invalid', !valid);
  };

  form.querySelectorAll('input, select, textarea').forEach((fieldEl) => {
    fieldEl.addEventListener('input', () => {
      syncFieldState(fieldEl);
      if (fieldEl === messageField) updateCharCounter();
    });
    fieldEl.addEventListener('blur', () => syncFieldState(fieldEl));
  });
  updateCharCounter();

  form.querySelector('[data-copy-message]')?.addEventListener('click', () => copyContactMessage(form));

  templateBtn?.addEventListener('click', () => {
    if (!topicField || !messageField) return;
    const isTr = document.documentElement.lang === 'tr';
    const selected = topicField.value || 'Other';
    if (!topicField.value) {
      topicField.value = 'Other';
      syncFieldState(topicField);
    }
    const tpl = TOPIC_TEMPLATES[selected] || TOPIC_TEMPLATES.Other;
    messageField.value = isTr ? tpl.tr : tpl.en;
    syncFieldState(messageField);
    updateCharCounter();
    messageField.focus();
    showToast(isTr ? 'Konu şablonu mesaj alanına eklendi.' : 'Topic template inserted.');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const isTr = document.documentElement.lang === 'tr';
    const data = Object.fromEntries(new FormData(form));
    const body = buildContactMessage(data);
    const subject = `[Azo.OS] ${data.topic}: ${data.name}`;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.classList.add('is-loading');
      submitBtn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span><span>${isTr ? 'Gönderiliyor…' : 'Sending…'}</span>`;
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(emailAddress)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          topic: data.topic,
          message: data.message,
          _subject: subject,
          _template: 'table'
        })
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === 'false' || result.success === false) {
        throw new Error(result.message || `HTTP ${response.status}`);
      }

      showToast(isTr ? 'Mesajınız başarıyla iletildi!' : 'Message delivered successfully!');
      if (receiptMount) {
        form.hidden = true;
        receiptMount.hidden = false;
        const summaryEl = receiptMount.querySelector('[data-receipt-summary]');
        if (summaryEl) summaryEl.textContent = `${data.topic} — ${data.email}`;
      } else {
        form.reset();
      }
    } catch {
      showToast(
        isTr
          ? 'Doğrudan gönderim yanıt vermedi; e-posta uygulamanız açılıyor…'
          : 'Direct delivery unavailable; opening your email client…',
        'error'
      );
      window.location.href = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        submitBtn.innerHTML = defaultBtnHtml;
      }
    }
  });

  receiptMount?.querySelector('[data-reset-contact]')?.addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('is-valid', 'is-invalid'));
    updateCharCounter();
    form.hidden = false;
    receiptMount.hidden = true;
  });
}

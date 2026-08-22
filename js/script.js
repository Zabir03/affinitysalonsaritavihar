document.addEventListener("DOMContentLoaded", () => {
  const config = APP_CONFIG;

  document.getElementById("year").textContent = new Date().getFullYear();

  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("primary-nav");
  menuToggle?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  document.querySelectorAll("[data-track]").forEach(el => {
    el.addEventListener("click", () => trackEvent(el.dataset.track));
  });

  document.querySelectorAll(".js-booking-cta").forEach(el => {
    el.addEventListener("click", () => trackEvent("booking_cta_clicked"));
  });

  renderServices();
  renderGallery();
  renderHours();
  initStatus();
  initFaq();
  initLightbox();
  initBookingForm();
  initSchema();
  configureWhatsapp();
});

function renderServices() {
  const list = document.getElementById("service-list");
  const select = document.getElementById("service-select");

  if (!APP_CONFIG.services.length) {
    list.innerHTML = `<article class="service-card"><h3>Enquire Now</h3><p>Current service details have not been configured. Contact the salon for available services and details.</p><a class="service-link" href="${APP_CONFIG.business.phoneHref}" data-track="phone_clicked">Call the salon ↗</a></article>`;
    select.innerHTML = `<option value="">Enquire about a service</option><option value="General enquiry">General enquiry</option>`;
    return;
  }

  list.innerHTML = APP_CONFIG.services.map((service, i) => `
    <article class="service-card" data-service="${escapeHtml(service.name)}">
      <span class="section-number">${String(i + 1).padStart(2, "0")}</span>
      <h3>${escapeHtml(service.name)}</h3>
      <p>${escapeHtml(service.description || "Enquire for current availability and details.")}</p>
      <a href="#booking" class="service-link service-enquire" data-service-name="${escapeHtml(service.name)}">Enquire Now ↗</a>
    </article>`).join("");

  select.innerHTML = `<option value="">Select a service</option>` +
    APP_CONFIG.services.map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");

  list.querySelectorAll(".service-enquire").forEach(link => {
    link.addEventListener("click", () => {
      document.getElementById("service-select").value = link.dataset.serviceName;
      trackEvent("service_viewed", { service: link.dataset.serviceName });
    });
  });
}

function renderGallery() {
  const grid = document.getElementById("gallery-grid");
  grid.innerHTML = APP_CONFIG.gallery.map((item, i) => `
    <button class="gallery-item" type="button" data-index="${i}" aria-label="Open gallery image ${i + 1}">
      <img loading="lazy" width="1000" height="700" src="${escapeAttr(item.src)}" alt="${escapeAttr(item.alt)}">
      <span class="gallery-label">${escapeHtml(item.caption || "Gallery image")}</span>
    </button>`).join("");
}

function renderHours() {
  const list = document.getElementById("hours-list");
  const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const today = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: APP_CONFIG.business.timezone }).format(new Date());

  list.innerHTML = days.map(day => {
    const h = APP_CONFIG.hours[day];
    const isToday = day === today;
    return `<div class="hours-row ${isToday ? "today" : ""} ${!h ? "closed" : ""}">
      <span>${day}${isToday ? '<span class="today-badge">Today</span>' : ""}</span>
      <span>${h ? `${h.open} – ${h.close}` : "Closed"}</span>
    </div>`;
  }).join("");
}

function parseTime(time) {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hour = Number(match[1]) % 12;
  if (match[3].toUpperCase() === "PM") hour += 12;
  return hour * 60 + Number(match[2]);
}

function initStatus() {
  const status = document.getElementById("open-status");
  const detail = document.getElementById("status-detail");
  const dot = document.getElementById("status-dot");

  const update = () => {
    const now = new Date();
    const day = new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: APP_CONFIG.business.timezone }).format(now);
    const parts = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "numeric", hour12: false, timeZone: APP_CONFIG.business.timezone }).formatToParts(now);
    const hour = Number(parts.find(p => p.type === "hour").value);
    const minute = Number(parts.find(p => p.type === "minute").value);
    const current = hour * 60 + minute;
    const hours = APP_CONFIG.hours[day];

    dot.className = "status-dot";

    if (!hours) {
      status.textContent = "CLOSED TODAY";
      dot.classList.add("closed");
      detail.textContent = "Tuesday is closed";
      return;
    }

    const open = parseTime(hours.open), close = parseTime(hours.close);
    if (current >= open && current < close) {
      status.textContent = "OPEN NOW";
      dot.classList.add("open");
      detail.textContent = `Closes at ${hours.close}`;
    } else if (current < open) {
      status.textContent = `OPENS AT ${hours.open}`;
      dot.classList.add("closed");
      detail.textContent = "Asia/Kolkata";
    } else {
      status.textContent = "CLOSED NOW";
      dot.classList.add("closed");
      detail.textContent = `Opens next listed day`;
    }
  };
  update();
  setInterval(update, 60000);
}

function initFaq() {
  document.querySelectorAll("#faq-list details").forEach(detail => {
    detail.addEventListener("toggle", () => {
      if (detail.open) {
        document.querySelectorAll("#faq-list details").forEach(other => {
          if (other !== detail) other.open = false;
        });
      }
    });
  });
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const image = document.getElementById("lightbox-image");
  let current = 0;

  const open = index => {
    current = index;
    const item = APP_CONFIG.gallery[current];
    image.src = item.src;
    image.alt = item.alt;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    trackEvent("gallery_opened", { index });
    lightbox.querySelector(".lightbox-close").focus();
  };
  const close = () => {
    lightbox.hidden = true;
    document.body.style.overflow = "";
  };
  const move = delta => {
    current = (current + delta + APP_CONFIG.gallery.length) % APP_CONFIG.gallery.length;
    const item = APP_CONFIG.gallery[current];
    image.src = item.src;
    image.alt = item.alt;
  };

  document.querySelectorAll(".gallery-item").forEach(item => item.addEventListener("click", () => open(Number(item.dataset.index))));
  lightbox.querySelector(".lightbox-prev").addEventListener("click", () => move(-1));
  lightbox.querySelector(".lightbox-next").addEventListener("click", () => move(1));
  lightbox.querySelectorAll("[data-lightbox-close]").forEach(el => el.addEventListener("click", close));

  document.addEventListener("keydown", e => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") move(-1);
    if (e.key === "ArrowRight") move(1);
  });
}

function configureWhatsapp() {
  if (!APP_CONFIG.whatsappNumber) {
    document.querySelectorAll("[data-whatsapp]").forEach(el => el.remove());
    return;
  }
  document.querySelectorAll("[data-whatsapp]").forEach(el => {
    el.href = `https://wa.me/${APP_CONFIG.whatsappNumber}`;
  });
}

function initSchema() {
  const b = APP_CONFIG.business;
  const schema = {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    "name": b.name,
    "alternateName": b.hindiName,
    "telephone": b.phone,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "1st Floor, Ramji Lal Market, Plot No. 94, Next to GD Goenka School, Madanpur Khadar Village, Madanpur Khadar",
      "addressLocality": "New Delhi",
      "addressRegion": "Delhi",
      "postalCode": "110076",
      "addressCountry": "IN"
    },
    "url": b.canonicalUrl,
    "sameAs": [b.mapsUrl],
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": b.rating,
      "reviewCount": b.reviews.replace("+", "")
    }
  };
  document.getElementById("business-schema").textContent = JSON.stringify(schema);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;" }[ch]));
}
function escapeAttr(value) { return escapeHtml(value); }

function trackEvent(eventName, eventData = {}) {
  // Analytics integration point.
  // Do not send sensitive customer information here.
  if (typeof window.gtag === "function") {
    window.gtag("event", eventName, eventData);
  }
  if (typeof window.dataLayer !== "undefined" && Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: eventName, ...eventData });
  }
}

window.trackEvent = trackEvent;

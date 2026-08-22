const AUTOMATION_CONFIG = {
  demoMode: true,
  bookingEndpoint: "",
  leadEndpoint: "",
  webhookEndpoint: ""
};

async function submitToAutomation(payload) {
  if (AUTOMATION_CONFIG.demoMode) {
    await new Promise(resolve => setTimeout(resolve, 850));
    return { ok: true, demo: true };
  }

  const endpoint = AUTOMATION_CONFIG.bookingEndpoint || AUTOMATION_CONFIG.leadEndpoint || AUTOMATION_CONFIG.webhookEndpoint;
  if (!endpoint) throw new Error("No booking endpoint configured.");

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  if (!response.ok) throw new Error(`Server returned ${response.status}`);
  return { ok: true, demo: false, data: await response.json().catch(() => null) };
}

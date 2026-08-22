function initBookingForm() {
  const form = document.getElementById("booking-form");
  if (!form) return;

  const message = document.getElementById("form-message");
  const button = form.querySelector(".submit-button");

  form.addEventListener("focusin", () => trackEvent("booking_started"), { once: true });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.className = "form-message";
    message.textContent = "";

    const data = Object.fromEntries(new FormData(form).entries());
    const errors = [];

    if (!data.fullName || data.fullName.trim().length < 2) errors.push("Enter your full name.");
    if (!/^[0-9+\s().-]{7,20}$/.test(data.mobile || "")) errors.push("Enter a valid mobile number.");
    if (!data.service) errors.push("Select a service.");
    if (!data.preferredDate) errors.push("Select a preferred date.");
    if (!data.preferredTime) errors.push("Select a preferred time.");

    if (errors.length) {
      message.classList.add("error");
      message.textContent = errors[0];
      trackEvent("booking_abandoned", { reason: "validation_error" });
      return;
    }

    button.classList.add("loading");
    button.querySelector("span").textContent = "Sending…";

    const payload = {
      fullName: data.fullName.trim(),
      mobile: data.mobile.trim(),
      service: data.service,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      message: (data.message || "").trim(),
      source: "website",
      submittedAt: new Date().toISOString()
    };

    try {
      const result = await submitToAutomation(payload);
      trackEvent("booking_submitted", { demoMode: !!result.demo });

      message.classList.add("success");
      message.textContent = result.demo
        ? "Demo enquiry submitted successfully. No real appointment was created."
        : "Your enquiry was sent successfully. This is an enquiry, not an appointment confirmation.";
      form.reset();
    } catch (error) {
      trackEvent("booking_abandoned", { reason: "network_or_server_error" });
      message.classList.add("error");
      message.textContent = "We couldn't send your enquiry. Please call the salon directly.";
    } finally {
      button.classList.remove("loading");
      button.querySelector("span").textContent = "Request Appointment";
    }
  });
}

window.initBookingForm = initBookingForm;

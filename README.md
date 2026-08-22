# Affinity Salon Sarita Vihar

A premium, responsive static website for **Affinity Salon Sarita Vihar**, built only with HTML5, CSS3 and vanilla JavaScript.

## Project structure

```text
affinity-salon-sarita-vihar/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── config.js
│   ├── script.js
│   ├── booking.js
│   ├── analytics.js
│   └── automation.js
└── assets/
    └── images/
        └── salon-placeholder.svg
```

## Run locally

No build step is required.

### Option 1 — open directly
Open `index.html` in a modern browser.

### Option 2 — local server
From the project folder:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

A local server is recommended when testing fetch-based booking endpoints.

## Replace images

The current gallery intentionally uses a replaceable placeholder because no verified Affinity Salon Sarita Vihar photographs were supplied.

Edit `js/config.js`:

```js
gallery: [
  {
    src: "assets/images/your-verified-photo.jpg",
    alt: "Verified Affinity Salon Sarita Vihar interior",
    caption: "Salon interior"
  }
]
```

Only use genuine photographs of the Sarita Vihar location. Do not reuse photographs from other Affinity Salon branches unless they are verified for this location.

For best performance:
- Prefer appropriately sized WebP/AVIF/JPEG files.
- Keep meaningful dimensions.
- Use descriptive alt text.
- Keep the first above-the-fold image reasonably compressed.

## Edit business information

Business data is centralized in `js/config.js`.

Update:
- name
- Hindi name
- category
- rating
- review count
- phone
- address
- Google Maps URL
- timezone
- canonical placeholder

Do not add unsupported awards, staff credentials, services, prices or review text.

## Edit services

Services are intentionally empty:

```js
services: []
```

This causes the site to display a neutral **Enquire Now** message.

Once services are verified, configure them like:

```js
services: [
  {
    name: "Verified Service Name",
    description: "Verified neutral description."
  }
]
```

No prices are required.

## Edit opening hours

Opening hours are stored in `js/config.js`:

```js
hours: {
  Sunday:    { open: "10:00 AM", close: "8:30 PM" },
  Monday:    { open: "10:30 AM", close: "8:30 PM" },
  Tuesday:   null,
  Wednesday: { open: "10:30 AM", close: "8:30 PM" },
  Thursday:  { open: "10:30 AM", close: "8:30 PM" },
  Friday:    { open: "10:30 AM", close: "8:30 PM" },
  Saturday:  { open: "10:00 AM", close: "8:30 PM" }
}
```

The automatic status uses `Asia/Kolkata`.

Tuesday always displays `CLOSED TODAY`.

## WhatsApp

WhatsApp is disabled by default:

```js
whatsappNumber: ""
```

Only populate this field after a WhatsApp number is verified. The frontend will generate the `wa.me` link from the configured number.

Do not invent or infer a WhatsApp number.

## Booking / automation

The default configuration is:

```js
const APP_CONFIG = {
  demoMode: true
};
```

and:

```js
const AUTOMATION_CONFIG = {
  demoMode: true,
  bookingEndpoint: "",
  leadEndpoint: "",
  webhookEndpoint: ""
};
```

### Demo mode

Demo mode:
- validates the form
- shows a loading state
- simulates a successful network response
- clearly states that no real booking was created
- does not claim appointment confirmation

### Live mode

To connect a real backend:

1. Set `APP_CONFIG.demoMode` to `false`.
2. Set `AUTOMATION_CONFIG.demoMode` to `false`.
3. Configure one endpoint:
   - `bookingEndpoint`
   - `leadEndpoint`
   - or `webhookEndpoint`
4. Make sure the endpoint accepts JSON POST requests.
5. Configure CORS if the endpoint is on another origin.
6. Return a successful HTTP status for accepted requests.

The frontend sends:

```json
{
  "fullName": "...",
  "mobile": "...",
  "service": "...",
  "preferredDate": "...",
  "preferredTime": "...",
  "message": "...",
  "source": "website",
  "submittedAt": "..."
}
```

The frontend never contains API keys or secrets.

### n8n

Use an n8n Webhook node as the endpoint. Then:
1. Copy the production webhook URL.
2. Put it into `webhookEndpoint`.
3. Turn demo mode off.
4. Validate and transform the incoming JSON in n8n.
5. Send the lead to email, CRM, Google Sheets, Calendar or another approved system.

Do not expose private credentials in browser JavaScript.

### Make

Use a Custom Webhook in Make, then connect the generated webhook URL to `webhookEndpoint`.

### Zapier

Use a Catch Hook trigger in Zapier and place the generated webhook URL into `webhookEndpoint`.

### CRM

Use `leadEndpoint` when a CRM exposes a secure server-side JSON endpoint. For production systems, a server-side proxy is usually preferable to placing privileged credentials in the browser.

### Google Calendar

The frontend does not directly schedule calendar events. Use a backend/automation layer to validate the enquiry and, if appropriate, create a calendar event.

## Analytics

`js/analytics.js` contains:

```js
function trackEvent(eventName, eventData = {}) {
  // Analytics integration point
}
```

Tracked events include:
- `booking_started`
- `booking_submitted`
- `booking_abandoned`
- `phone_clicked`
- `whatsapp_clicked`
- `directions_clicked`
- `service_viewed`
- `review_clicked`
- `gallery_opened`
- `booking_cta_clicked`

The implementation supports an existing `gtag` or `dataLayer` if you add your analytics provider separately.

Do not send names, phone numbers, messages or other sensitive customer information to analytics.

## SEO

The page includes:
- title
- meta description
- canonical placeholder
- Open Graph metadata
- Twitter Card metadata
- `BeautySalon` JSON-LD structured data

Replace the example canonical URL and social preview image before production.

## Accessibility

Implemented:
- semantic sections and navigation
- skip link
- visible keyboard focus
- mobile navigation with ARIA state
- accessible form labels
- accessible FAQ using native `<details>`
- accessible gallery controls
- Escape / arrow-key lightbox controls
- descriptive image alt attributes
- reduced-motion support
- high-contrast dark/light sections

## Deployment

### GitHub Pages

Push the project to a repository and enable GitHub Pages from the repository's Pages settings. No build command is required.

### Netlify

Drag the project folder into Netlify's deployment UI or connect the Git repository. No build command is required and the publish directory is the project root.

### Other static hosts

Any host that serves static HTML/CSS/JS can deploy this project.

## Switching from demo to live

Before going live:

- [ ] Verify all business information.
- [ ] Replace all image placeholders with verified Sarita Vihar photographs.
- [ ] Verify services.
- [ ] Verify the canonical URL.
- [ ] Configure a secure booking/lead endpoint.
- [ ] Set both demo flags to `false`.
- [ ] Test validation and server-error handling.
- [ ] Configure analytics.
- [ ] Test phone and Google Maps links.
- [ ] Test the mobile bottom bar.
- [ ] Test keyboard navigation and reduced-motion behavior.
- [ ] Test on multiple browsers and mobile devices.

## Important safety/data notes

This project intentionally does not:
- invent reviews
- invent services
- invent prices
- invent staff information
- invent awards
- invent APIs
- invent WhatsApp information
- store sensitive customer information in localStorage
- schedule reminders from frontend JavaScript
- claim a booking is confirmed without a real backend

Use a secure backend/automation platform for production booking workflows and keep credentials server-side.

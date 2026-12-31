/**
 * Bill-E product page settings — edit this file to change page content
 * without touching the page code.
 */
window.BILLE_CONFIG = {
  // Company WhatsApp number (country code + number, digits only). Same number used across the site.
  whatsappNumber: "917021478955",

  // Pre-filled WhatsApp message used by the floating button and all WhatsApp buttons.
  whatsappMessage:
    "Hello Pan Global Infotech, I am interested in your Windows Billing Software. Please share the features, pricing and demo details.",

  // Public URL of this page (used for sharing).
  pageUrl: "https://panglobalinfotech.in/billing-software.html",

  instagramUrl: "https://www.instagram.com/panglobalinfotech/",

  // DEMO VIDEO — use ONE of these:
  //  1) YouTube: paste the video ID only (e.g. "dQw4w9WgXcQ" from youtube.com/watch?v=dQw4w9WgXcQ)
  //  2) Uploaded file: put the file in /assets/ and set videoFile: "assets/bill-e-demo.mp4"
  // Leave both empty to show a "Demo video coming soon" panel.
  youtubeVideoId: "LT48s6JeCMs",
  videoFile: "",

  // PRICING — leave `plans` empty to show "Contact Us for Pricing".
  // Example plan:
  //   { name: "Standard", price: "₹9,999", period: "one-time", popular: true,
  //     features: ["GST billing", "Inventory management", "Reports"] }
  pricing: {
    plans: []
  },

  // ENQUIRY FORM — the website currently has no server-side enquiry backend.
  // If you add one later (Formspree, Supabase Edge Function, Google Apps Script, etc.),
  // paste its URL here and the form will POST the enquiry as JSON before opening WhatsApp.
  formEndpoint: ""
};

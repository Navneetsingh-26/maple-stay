/* ===== Booking emails (EmailJS) =====
   Fill in the three IDs below from your EmailJS dashboard (see EMAIL_SETUP.md).
   These IDs are public by design — they are safe to keep in website code.

   When a guest clicks "Confirm booking":
     1. OWNER_TEMPLATE_ID  → booking details are emailed to OWNER_EMAIL
     2. GUEST_TEMPLATE_ID  → a confirmation is emailed to the guest who booked
*/
const EMAIL_CONFIG = {
  OWNER_EMAIL: "navneet.sdet@gmail.com",
  PUBLIC_KEY: "",          // EmailJS → Account → General → Public Key
  SERVICE_ID: "",          // EmailJS → Email Services → your Gmail service ID
  OWNER_TEMPLATE_ID: "",   // EmailJS → Email Templates → "New booking (owner)"
  GUEST_TEMPLATE_ID: "",   // EmailJS → Email Templates → "Booking confirmation (guest)"
};

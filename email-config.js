/* ===== Booking emails (EmailJS) =====
   Fill in the three IDs below from your EmailJS dashboard (see EMAIL_SETUP.md).
   These IDs are public by design — they are safe to keep in website code.

   When a guest clicks "Confirm booking":
     1. OWNER_TEMPLATE_ID  → booking details are emailed to OWNER_EMAIL
     2. GUEST_TEMPLATE_ID  → a confirmation is emailed to the guest who booked
*/
const EMAIL_CONFIG = {
  OWNER_EMAIL: "navneet.sdet@gmail.com",
  PUBLIC_KEY: "B5Jkmhl9VSydcgpPs", // EmailJS → Account → General → Public Key
  SERVICE_ID: "service_0kqf6um",  // EmailJS → Email Services → your Gmail service ID
  OWNER_TEMPLATE_ID: "template_3l0lrzd", // used for BOTH emails (one shared template)
  GUEST_TEMPLATE_ID: "",   // optional: a separate guest template; empty = use the one above
  FOOD_TEMPLATE_ID: "template_mvzr03p",    // restaurant: food orders + table reservations (both emails). Empty = use the hotel template
};

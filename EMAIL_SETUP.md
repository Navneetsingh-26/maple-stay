# Booking email setup (EmailJS)

## ✅ Current setup: ONE template for both emails

The site is already connected to service `service_0kqf6um` and template `template_3l0lrzd`.
That one template sends **both** emails (to you and to the guest). Open it and set it up like this:

**EmailJS → Email Templates → open `template_3l0lrzd` → Settings / Content**

| Field | Value (copy exactly) |
|---|---|
| **Subject** | `{{subject}}` |
| **To Email** | `{{to_email}}` |
| **From Name** | `Maple & Stay` |
| **Reply To** | `{{reply_to}}` |

**Content** → Edit Content → **Code Editor** → delete everything and paste:

```html
<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#14202b">
  <h2 style="color:#c8102e">{{email_title}}</h2>
  <p>{{email_intro}}</p>
  <img src="{{hotel_image}}" alt="{{hotel_name}}" style="width:100%;border-radius:10px;margin:8px 0">
  <h3 style="margin-bottom:4px">{{hotel_name}}</h3>
  <p style="margin-top:0;color:#666">📍 {{hotel_location}}</p>
  <table style="width:100%;border-collapse:collapse;font-size:15px">
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Booking reference</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{booking_ref}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-in</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_in}} · from 3:00 PM</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-out</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_out}} · by 11:00 AM</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Nights</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{nights}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Room</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{room_type}} · {{guests}} guests</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Room charges</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{subtotal}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Discount</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{discount}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>{{tax_label}}</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{tax}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Provincial &amp; local levies</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{levies}}</td></tr>
    <tr><td style="padding:10px 8px;font-size:17px"><b>Total</b></td><td style="padding:10px 8px;font-size:17px"><b>{{total}}</b></td></tr>
  </table>
  <p><b>Cancellation policy:</b> {{cancellation}}</p>
  <h3>Guest details</h3>
  <p style="line-height:1.7">{{guest_name}}<br>✉ {{guest_email}}<br>☎ {{guest_phone}}<br>Special requests: {{special_requests}}</p>
  <p style="color:#666">Maple &amp; Stay · Booked {{booked_at}}<br><a href="{{site_url}}">{{site_url}}</a></p>
</div>
```

Click **Save**. Done. The website fills in the subject, heading and greeting differently for you and for the guest.

**Recommended:** EmailJS → Account → Security → add allowed domain `navneetsingh-26.github.io`.

---

## Optional: two separate templates

If you prefer different designs for the owner and guest emails, use the two templates below.
Put the second template's ID in `GUEST_TEMPLATE_ID` in `email-config.js`.

## Step 3: Template 1, "New booking (owner)"
1. Open **Email Templates** and click **Create New Template**.
2. **Settings** (right side):
   - **Subject:** `New booking {{booking_ref}} — {{hotel_name}}`
   - **To Email:** `{{to_email}}`
   - **From Name:** `Maple & Stay`
   - **Reply To:** `{{reply_to}}`
3. **Content**: click **Edit Content → Code Editor** and paste:

```html
<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#14202b">
  <h2 style="color:#c8102e;margin-bottom:4px">🍁 New booking received</h2>
  <p style="margin-top:0;color:#666">Booked on {{booked_at}}</p>
  <table style="width:100%;border-collapse:collapse;font-size:15px">
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Reference</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{booking_ref}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Hotel</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{hotel_name}}, {{hotel_location}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-in</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_in}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-out</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_out}} ({{nights}} nights)</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Room</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{room_type}} · {{guests}} guests</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Total</b></td><td style="padding:8px;border-bottom:1px solid #eee"><b>{{total}}</b> (room {{subtotal}}, discount {{discount}}, {{tax_label}} {{tax}}, levies {{levies}})</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Cancellation</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{cancellation}}</td></tr>
  </table>
  <h3 style="margin-top:24px">Guest</h3>
  <p style="line-height:1.7">
    <b>{{guest_name}}</b><br>
    ✉ <a href="mailto:{{guest_email}}">{{guest_email}}</a><br>
    ☎ {{guest_phone}}<br>
    Special requests: {{special_requests}}
  </p>
</div>
```
4. Click **Save**, then copy the **Template ID** (e.g. `template_xyz789`).

## Step 4: Template 2, "Booking confirmation (guest)"
1. Click **Create New Template** again.
2. **Settings:**
   - **Subject:** `Your booking is confirmed — {{hotel_name}} ({{booking_ref}})`
   - **To Email:** `{{to_email}}`
   - **From Name:** `Maple & Stay`
   - **Reply To:** `{{reply_to}}`
3. **Content** (Code Editor):

```html
<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#14202b">
  <h2 style="color:#c8102e">🍁 Your stay is confirmed!</h2>
  <p>Hi {{guest_name}},</p>
  <p>Thank you for booking with <b>Maple &amp; Stay</b>. Here are your booking details:</p>
  <img src="{{hotel_image}}" alt="{{hotel_name}}" style="width:100%;border-radius:10px;margin:8px 0">
  <h3 style="margin-bottom:4px">{{hotel_name}}</h3>
  <p style="margin-top:0;color:#666">📍 {{hotel_location}}</p>
  <table style="width:100%;border-collapse:collapse;font-size:15px">
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Booking reference</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{booking_ref}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-in</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_in}} · from 3:00 PM</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Check-out</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{check_out}} · by 11:00 AM</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Nights</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{nights}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Room</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{room_type}} · {{guests}} guests</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Room charges</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{subtotal}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Discount</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{discount}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>{{tax_label}}</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{tax}}</td></tr>
    <tr><td style="padding:8px;border-bottom:1px solid #eee"><b>Provincial &amp; local levies</b></td><td style="padding:8px;border-bottom:1px solid #eee">{{levies}}</td></tr>
    <tr><td style="padding:10px 8px;font-size:17px"><b>Total</b></td><td style="padding:10px 8px;font-size:17px"><b>{{total}}</b></td></tr>
  </table>
  <p><b>Cancellation policy:</b> {{cancellation}}</p>
  <p><b>Special requests:</b> {{special_requests}}</p>
  <p>Questions or changes? Just reply to this email.</p>
  <p style="color:#666">See you soon!<br>The Maple &amp; Stay team<br><a href="{{site_url}}">{{site_url}}</a></p>
</div>
```
4. Click **Save** and copy this **Template ID** too.

## Step 5: Copy your Public Key
Open **Account → General** and copy the **Public Key**.

## Step 6: Put the IDs in the website
Open `email-config.js` and fill in the four empty values:

```js
PUBLIC_KEY: "your_public_key",
SERVICE_ID: "service_abc123",
OWNER_TEMPLATE_ID: "template_owner_id",
GUEST_TEMPLATE_ID: "template_guest_id",
```

Or send the four values to Claude and it will add them and publish the site.

## Step 7 (recommended): Lock it to your website
In EmailJS, open **Account → Security** and add the allowed domain `navneetsingh-26.github.io`.
This stops anyone else from using your keys on another website.

---

**Plain-text option:** every email also gets a `{{details}}` variable containing all booking details as plain text. You can use it instead of the HTML above.

/* ===== Backend address =====
   Empty = no backend: bookings and orders stay on this device (the website works exactly as before).
   On your own computer the backend (backend/, "npm start") is used automatically at http://localhost:8787.
   Once the backend is hosted, put its address in API_HOSTED below (for example "https://maple-stay.onrender.com").
   Testing: localStorage.setItem("ms_api", "http://...") in the browser console overrides this; use "" to switch it off. */
const API_HOSTED = "";
const API_URL = localStorage.getItem("ms_api") ?? (["localhost", "127.0.0.1"].includes(location.hostname) ? "http://localhost:8787" : API_HOSTED);

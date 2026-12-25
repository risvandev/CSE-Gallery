# CSE-B Class Gallery 📸

A simple, lightweight place for our class to share and look back at our college moments together.

**Live site:**

- **Primary:** [csegallery.vercel.app](https://csegallery.vercel.app)
- **Temporary:** [gallery.mndo.online](https://gallery.mndo.online) (available until September 2027)

---

### What it does

- **Open gallery**: Anyone can visit and browse class photos without signing in.
- **Google login for uploads**: Sign in with your college/personal Google account to add your photos. Keeps things clean and tags who uploaded what.
- **Fast & responsive**: Works smoothly on phones and laptops with real-time updates when someone adds a new picture.

---

### Tech behind it

- Vanilla HTML, Tailwind CSS, JavaScript
- Supabase (PostgreSQL for data, Storage for high-res images)
- Google OAuth 2.0
- Node.js zero-dependency static server

---

### Running locally

1. Copy `.env.example` to `.env` and add your Supabase credentials:
   ```bash
   cp .env.example .env
   ```
2. Start the local server:
   ```bash
   npm start
   ```
3. Open `http://localhost:5500` in your browser.

Step 1 is optional: without a `.env`, the local server uses the live site's public config, so uploads and deletes affect the real gallery.

After changing Tailwind classes in any page, run `npm run css` and commit `assets/styles.css`.

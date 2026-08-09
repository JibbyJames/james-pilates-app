# Deployment & Custom Domain Setup Guide: Jibby Pilates & Yoga

This document provides step-by-step instructions to build, deploy, and attach your custom domain (`pilates.jibbyjames.com`) to the **Jibby Pilates & Yoga** Progressive Web App running on Firebase Hosting.

---

## 1. Local Build & Firebase Hosting Deployment

### Step 1: Install Dependencies
Ensure all packages are installed:
```bash
npm install
```

### Step 2: Configure Environment Variables (Optional for Auth)
Create a `.env.local` file in the root directory if you wish to enable Google Sign-In with your Firebase credentials:
```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=james-pilates-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=james-pilates-app
VITE_FIREBASE_STORAGE_BUCKET=james-pilates-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```
*(Note: If environment variables are omitted, the app will operate 100% functional in Local Storage mode offline).*

### Step 3: Login to Firebase CLI
Log in to your Google Account associated with Firebase:
```bash
npx firebase login
```

### Step 4: Build and Deploy to Firebase Hosting
Run the automated deploy script:
```bash
npm run deploy
```
*Alternatively, run manually:*
```bash
npm run build
npx firebase deploy --project james-pilates-app
```

Once deployment finishes, your app will be live at:
`https://james-pilates-app.web.app` and `https://james-pilates-app.firebaseapp.com`

---

## 2. Attaching Custom Domain `pilates.jibbyjames.com`

Follow these steps to connect your custom subdomain (`pilates.jibbyjames.com`) in the Firebase Console:

### Step 1: Open Firebase Console
1. Navigate to [Firebase Console](https://console.firebase.google.com/).
2. Select your project: **`james-pilates-app`**.
3. In the left navigation menu, go to **Build > Hosting**.

### Step 2: Add Custom Domain
1. Under the **Domains** section, click **Add Custom Domain**.
2. Enter `pilates.jibbyjames.com` in the domain text box.
3. Check **Redirect requests to an existing domain** if needed (leave unchecked for hosting directly).
4. Click **Continue**.

### Step 3: Verification & Record Retrieval
Firebase will provide the IP addresses and TXT records required for DNS verification:
- **Record Type:** `A` (or `TXT` for domain ownership verification).
- **Value:** IP addresses provided by Firebase (e.g. `199.36.158.100`).

---

## 3. Cloudflare DNS Configuration

Log in to your Cloudflare Dashboard to update DNS records for `jibbyjames.com`:

### Step 1: Add DNS Records in Cloudflare
Navigate to **Cloudflare > DNS > Records** for `jibbyjames.com` and add the following:

| Type | Name | Content / Target | Proxy Status | TTL |
| :--- | :--- | :--- | :--- | :--- |
| **A** | `pilates` | *Firebase IP #1 (e.g., 199.36.158.100)* | **DNS Only** (Grey Cloud) | Auto |
| **A** | `pilates` | *Firebase IP #2 (e.g., 199.36.158.101)* | **DNS Only** (Grey Cloud) | Auto |
| **TXT** | `pilates` | `firebase=james-pilates-app...` *(if prompted)* | N/A | Auto |

> [!IMPORTANT]
> **Cloudflare Proxy Warning:** You MUST set the Proxy status to **DNS Only** (Grey Cloud) during the initial Firebase SSL verification phase. If Cloudflare Proxy (Orange Cloud) is enabled during initial setup, Firebase will be unable to issue the free Let's Encrypt SSL certificate. Once Firebase confirms SSL certificate active status (usually 15-60 mins), you may re-enable Cloudflare Proxy (Orange Cloud) if desired.

### Step 4: Verification Status
1. Return to **Firebase Console > Hosting**.
2. Wait for domain status to switch from **Needs Setup / Pending** to **Active**.
3. Once active, visit `https://pilates.jibbyjames.com`!

---

## 4. Google Auth Authorized Domain Setup
If Google Sign-In is enabled:
1. Go to **Firebase Console > Authentication > Settings > Authorized Domains**.
2. Click **Add Domain**.
3. Add `pilates.jibbyjames.com`.

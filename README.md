# Daily Pan Tracker
## Run locally
Needs Node 18+. `npm install`, `npm test`, `npm run dev`.
To test install/offline: `npm run build && npm run preview`, open the localhost address.
## Deploy
Vercel: push to GitHub, vercel.com > Add New Project > import > Deploy (Vite is detected).
Netlify: `npm run build`, then drag the `dist` folder to app.netlify.com/drop.
## Install on Android
Open the https link in Chrome, tap **Install App** (or ⋮ > Install app). Open once while online, then it works offline.
## Limits
- The app's own notification needs the app running; use the calendar reminder for closed-app alerts (closed-app push needs a server).
- Installed mode is standalone: no browser bars, Android status bar stays.
- Data is per phone and per web address. Export backups; export before changing domains.

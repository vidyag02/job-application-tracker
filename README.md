# Job Application Tracker (HTML/CSS/JS)

A simple, offline-first tracker to manage your job applications. Uses only HTML, CSS, and JavaScript with LocalStorage for persistence.

## Features
- Add, edit, delete applications
- Search, filter by status, and sort (date/company/status)
- Stats cards (total, applied, interviewing, offer, rejected)
- Export data to CSV
- Sample data seeding
- Fully client-side; no server needed

## Folder Structure
```
job-application-tracker/
├── index.html
├── styles.css
└── app.js
```

## Prerequisites
- A modern web browser (Chrome, Edge, Firefox, etc.)
- A code editor (VS Code recommended)

## Run Locally (2 ways)

### 1) Open the file directly
- Double-click `index.html` to open in your browser.

### 2) VS Code + Live Server (recommended)
1. Open the folder in VS Code.
2. Install the extension **Live Server** by Ritwick Dey.
3. Right-click `index.html` → **Open with Live Server**.
4. Your app opens at `http://127.0.0.1:5500` (or similar).

## Step-by-Step Implementation

1. **Create a project folder** named `job-application-tracker`.
2. **Create three files** inside it: `index.html`, `styles.css`, `app.js`.
3. Paste the code from this project into each file.
4. Open `index.html` in your browser.
5. Use the form to add applications. They will appear in the table and be saved automatically.
6. Use the search box, status filter, and sort dropdown to organize your list.
7. Click **Export CSV** to download your data.
8. Use **Clear All** to wipe everything (with confirmation).

## Optional Enhancements
- Add an **Import CSV** button to re-load your exported data.
- Add **pagination** if the list gets long.
- Add a **Kanban view** (columns for each status) using drag-and-drop.
- Add **reminder dates** and notifications using the Notifications API.
- Use **IndexedDB** for larger datasets.
- Deploy to **GitHub Pages** (Settings → Pages) to share your tracker online.

## Notes
- Data is stored in your browser's localStorage on the same device and same browser profile.
- Clearing site data or private browsing may remove the saved entries.

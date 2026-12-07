# Haul Diary

A girly little diary site built with React. Pages:

- **Haul**: everything I have bought, with prices, filters, totals and a form to add new buys
- **Trip**: Sri Lanka with an animated dotted flight route, photo arches, flights and a to-do list
- **Itinerary**: a dotted timeline where a plane follows your scroll; photo and "been there" tick for each day
- **Stays**: the four hotels and the villa, each with a photo
- **Budget**: package share, flights, optional activities and an expense log
- **Posts**: photos of me with my buys and from the trip

There is no build step. The site is plain `index.html`, `styles.css` and `app.js`, and React is loaded from a CDN.

## Run it on your computer

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `haul-diary`).
2. Upload `index.html`, `styles.css`, `app.js`, `README.md` and `.nojekyll`, or push them:
   ```bash
   git init
   git add .
   git commit -m "Haul diary"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/haul-diary.git
   git push -u origin main
   ```
3. In the repository go to **Settings > Pages**, set the source to **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/haul-diary/`.

## Adding things

- **New buy**: use the form at the bottom of the Haul page. To add one permanently in the code, add an object to `BASE_ITEMS` at the top of `app.js`.
- **Trip details** (hotels, days, activities, checklist): edit `STAYS`, `DAYS`, `ACTIVITIES` and `TODO` in `app.js`.
- **Photos**: tap **Post** (or "Add my photo" on a haul card, or "Add photo" on an itinerary day or stay). On a phone, "Take photo" opens the camera.
- **Expenses and flights**: Budget page and Trip page.

## Set up the database (Supabase, free)

1. Create a project at supabase.com.
2. **SQL Editor** > New query > paste all of `supabase.sql` > Run.
3. **Authentication > Providers > Email**: turn **Confirm email** off (easiest for friends).
4. **Authentication > URL Configuration**: set Site URL to your GitHub Pages address.
5. **Project Settings > API**: copy the Project URL and the anon key into `config.js`.
6. Push to GitHub Pages as before.

## First run

1. Open the site and **Join in** first. You are the organiser.
2. Tap **Create group**. Your 4 haul items are added to your account.
3. Open **Crew**, tap **Share link** and send it to the other 7. Their sign-up page shows the group name.

## How it works

- Each person picks **Girl** or **Boy** when they join. Boy turns the whole site blue. They can switch it on the Crew page.
- Hauls, photos and expenses are private by default. Tap **Just me** to switch an item or post to **Shared** and the group sees it under the **Group** chip.
- Expenses, flights, ticks and the package price are always personal.
- Photos are stored in a private bucket. Only shared photos are visible to the group.
- The group is limited to 8 people and only people with the link can join.

## Notes on old data

Data you saved in the old version lives only in that browser's local storage and is not moved over automatically. Re-add or re-post what you want to keep.

## Notes

- The itinerary comes from the Global Vacation India quotation for 24-31 Dec 2026. That quote was for 9 adults at INR 34,000 each. The trip is now 8 people, so set the new per-person price on the Budget page once it is confirmed. Operator contact details are left out on purpose.
- Prices are what I paid, except H&M, which is the store listing.
- The rupee rate for US$ activities on the Budget page is your own estimate. Change it to the current rate.

## Photos

Every card, place, day and stay has a photo slot (the small camera button). Until you add a real photo it shows an illustrated scene, which is replaced by your photo once you add one.

# DentalCare

DentalCare is a browser app for one dental clinic. Receptionists book appointments and manage the waiting list. Dentists use the same schedule to find arriving patients and record treatment by tooth.

[Open the demo](https://management-dental.netlify.app/) · [Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md) · [Full walkthrough](DEFENSE.md)

> [!IMPORTANT]
> Use fictional data only. This university prototype has not been validated for clinical use.

## Try a visit

Under **Explore the demo**, choose **Receptionist**. No account is required. The demo starts with 48 fictional patients, 510 appointments and 333 treatment entries.

1. **Register a patient.** Open **Patients → Add patient** and enter a fictional name, a unique phone number and a birth date.
2. **Find an opening.** Choose **New appointment** with Dr. Elif Yılmaz. On a fresh schedule, try 08:30 today for 30 minutes. The dentist is busy until 09:00. Select the suggested 09:00 opening and save.
3. **Check in the patient.** Open the appointment on the schedule and check the patient in. The visit appears in the waiting list.
4. **Record treatment.** Open **My profile**, switch to **Dentist** and reopen the patient. In **Dental chart**, select tooth 26 and save a procedure. Switch back to **Receptionist** to see which information stays private.

Both demo profiles use the same browser storage. **Clinic → Reset demo data** replaces local edits and rebuilds the schedule around today.

## How scheduling works

- Search by patient name, phone number or ID. Use **Ctrl+K** or **Cmd+K** to open search.
- View three dentists’ schedules by day, week, month or list. Drag a booking in the day view or choose **Reschedule**.
- Visits start at 15-minute intervals, last 30–90 minutes and must fit between 08:00 and 18:00.
- DentalCare checks the full visit against both calendars. It suggests alternatives when either person is busy. Back-to-back appointments are allowed, and cancelling a visit frees the slot.

## Run locally

To try the demo, serve the `web` folder with Python 3 and open [localhost:4173](http://localhost:4173).

```sh
python -m http.server 4173 --directory web
```

### Staff workspace

The shared workspace uses Firebase Authentication for sign-in and Cloud Firestore for records. It starts empty. Local demo records stay in the browser.

| Access | Demo | Staff workspace |
| --- | --- | --- |
| Identity | Choose a demo profile | Sign in with a staff account |
| Records | Current browser only | Shared across authorized devices |
| Role changes | Switch profiles freely | An administrator assigns the role |
| Reload | Local edits persist | Staff sign in again |

A dentist can preview reception from **My profile**. Changes made in that preview affect shared records. Use **Switch account** to test a separate receptionist login.

<details>
<summary><strong>Configure Firebase and run the staff workspace</strong></summary>

1. Register a Firebase web app, enable email/password sign-in and create the default Firestore database. Add the deployed hostname and `localhost` to the authorized domains as needed.
2. Review and publish [firestore.rules](firestore.rules). Keep public test mode disabled.
3. Create separate test accounts in Firebase Authentication. As an administrator, create a Firestore document at `staff/{uid}` for each account. Set the string field `role` to `Dentist` or `Receptionist` with that exact capitalization.
4. Use Node.js 22 or later. Create an untracked `.env.local` in the repository root with `FIREBASE_API_KEY=your_firebase_web_key`. Use the browser key for the project in [web/firebase.mjs](web/firebase.mjs). If you use a different project, update its web configuration there. Check that key restrictions allow the deployed site.
5. Build and serve the app, then open [localhost:4173](http://localhost:4173) and choose **Sign in**.

```sh
node --env-file=.env.local build.mjs --manual
python -m http.server 4173 --directory dist
```

</details>

<details>
<summary><strong>Deploy on Netlify</strong></summary>

For Git deployments, set `FIREBASE_API_KEY` for builds and functions. [netlify.toml](netlify.toml) runs `node build.mjs` and publishes `dist`. A Netlify function serves the browser configuration at `/firebase-config.json`.

For manual deployment, run the manual build above and upload only the contents of `dist`. The generated configuration is public. Keep environment files, generated configuration and service account credentials out of Git. Never put a server secret in the browser key variable.

</details>

## Verification

Run the local tests and syntax checks with Node.js 22 or later.

```sh
node --test tests/*.test.js
node --check web/app.js
node --check web/clinic.js
node --check web/operations.js
node --check web/firebase.mjs
```

The [test suite](tests/) covers registration, scheduling, chart data, role checks and stale edits. Separate checks are still needed for Firestore rules and concurrent edits from two signed-in devices. Firestore rules control record access. Some checks across records still run in the browser and need server-side enforcement before clinical use.

## Team

**SEN4100 Software Project Management** · Haliç University · Started 13 October 2026

| Team member | Role |
| --- | --- |
| [Tarek El Jundi](https://github.com/tarekjundi10) | Project Manager & Developer |
| [Mahi Abdulkadir Ibrahim](https://github.com/Mahi-Ibrahim) | Business Analyst |
| [Mouaz Kadah](https://github.com/mouaz-kadah) | Project Planner |
| [Abdur Rahman](https://github.com/blazedev67) | QA Engineer |

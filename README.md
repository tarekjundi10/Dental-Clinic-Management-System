# DentalCare

[Open the live demo](https://management-dental.netlify.app/) · [Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md)

A browser-based scheduling and treatment chart demo for one dental clinic. Reception can register a patient and find a free slot across three dentists. The dentist can open the same visit, select a tooth and review the patient's procedure history.

**Use fictional data only.** This academic prototype offers two separate modes: a local browser demo and a Firebase-backed clinic workspace. The local demo's role switch only illustrates workflows. The cloud workspace uses Firebase Authentication and a server-managed staff role; it is not validated or suitable for real clinical records.

## Project timeline

DentalCare began on **13 October 2026**, the start date in the project charter. The project plan covers the clinic workflow, scope and work breakdown.

| Date | Project record |
| --- | --- |
| 13 October 2026 | Project start, as recorded in the course charter (v0.1). |
| 18 December 2026 | [First repository commit](https://github.com/tarekjundi10/Dental-Clinic-Management-System/commit/e636b5d5732bfeafdabe40128e2d0169fa7b509a), [initial feature merge](https://github.com/tarekjundi10/Dental-Clinic-Management-System/pull/12), test automation and Firebase workspace publication. |
| 19 December 2026 | [Deployment link update](https://github.com/tarekjundi10/Dental-Clinic-Management-System/commit/a543343) and staff profile improvements. |

The [delivery plan](PLAN.md) describes the work packages and estimates. The [commit log](https://github.com/tarekjundi10/Dental-Clinic-Management-System/commits/main) dates the changes published in this repository.

## December 21 release

Choose **Receptionist** or **Dentist** under **Explore the demo**. Both profiles share 48 fictional patients, 510 appointments and 333 chart entries in the current browser. The sample schedule uses 11:30 local demo time. A fresh reset generates dates around today. Under **Clinic**, reset the demo before a rehearsal. Use **My profile** to change roles. A real receptionist uses a separate staff account.

- Open **Schedule** and choose Day, Week, Month or List. Drag a booked visit to another slot on the day grid, review the changes and save. Touch and keyboard users can choose Reschedule.
- Press Ctrl+K or Cmd+K to find a patient. Choose Leyla Aras and open Dental chart as a dentist. The legend filters the chart. Each entry can include a condition and a follow-up date.
- Select a visit to print a summary. The weekly chart counts active visits. Open slots count remaining 30-minute blocks. Waiting time starts at check-in on the current device.
- Session activity records changes until you leave the session. It is not an audit trail. Local no-shows release their slot. In the shared clinic, overdue bookings require manual review.
- Website restrictions must allow the deployed origin. Keep the referrer policy compatible with those restrictions and keep Firestore rules active. Use fictional information only.

[Revised work breakdown and acceptance checks](PLAN.md#revised-work-breakdown) · [Rehearsal and defense](DEFENSE.md)

## Staff profiles

Firebase sign-in starts after form submission. Staff sessions are in memory and end on reload. Open **My profile** from the sidebar or **Clinic**. **Switch account** accepts a separate staff login. **Sign out** ends the session. Dentist accounts can preview the receptionist interface without changing their assigned role. Changes in this preview still affect the shared workspace. Use **Explore the demo** for isolated practice with fictional records.

## Run locally

For staff sign-in, create an untracked `.env.local` in the repository root containing `FIREBASE_API_KEY=your_firebase_web_key`. Use Node.js 22 or newer. Run the commands below and visit http://localhost:4173.

```sh
node --env-file=.env.local build.mjs --manual
python -m http.server 4173 --directory dist
```

For a demo without credentials, serve the web folder directly with `python -m http.server 4173 --directory web`. Choose either demo profile to work offline with fictional records. Select Sign in to use the Firebase workspace when configured; the Firebase browser SDK is loaded from its official CDN.

## Daily workflow

The overview lists visits in time order. Select a waiting patient to open their visit. On desktop, each dentist has a first available half-hour shortcut and a workload indicator based on the ten-hour clinic day. Press `/` to find a patient. On a phone, use the bottom navigation and swipe the schedule or tooth chart horizontally.

## Try a complete visit

1. Select **Receptionist** under **Explore the demo**, then open **Clinic → Reset demo data** if you need a fresh rehearsal. This replaces local demo edits.
2. In **Patients**, add a fictional patient with a unique phone number and a birth date.
3. Choose **New appointment**. With Dr. Elif Yılmaz selected, try 08:00 today for 30 minutes. The existing 08:00–09:00 visit blocks the request.
4. Change the start to 09:00. The visit now fits before 09:30. Select it on the schedule and check the patient in.
5. Switch to **Dentist** from the profile, reopen the appointment, choose **Patient record** and **Dental chart**, select tooth 26 and record a procedure. Refresh and search for the patient to verify persistence.
6. Switch to Receptionist from Clinic → Switch role. The clinical chart disappears. Switch back to Dentist to see it again.

## What the schedule enforces

- A patient or dentist can have only one active visit at a time. Two different dentists may treat different patients simultaneously.
- Appointments use 15-minute start intervals and last 30 to 90 minutes. The entire visit must fit between 08:00 and 18:00 local time.
- Cancelling a visit frees its slot. List view keeps the cancelled entry.
- The permanent dental chart has 32 selectable teeth. Selecting a tooth filters the patient's history.

## Verification

With Node.js 22 or later, run `node --test tests/*.test.js`, `node --check web/app.js`, `node --check web/operations.js` and `node --check web/firebase.mjs`. Tests cover validation, booking boundaries, cancellations, date rollover, chart numbering, stale edits and role-aware mutation planning. They do not replace end-to-end Firebase integration or emulator security-rule tests.

## Deployment

For Git deployments, set `FIREBASE_API_KEY` in Netlify for builds and functions. Netlify runs `node build.mjs` and serves `dist`. A function returns only the public Firebase browser key at `/firebase-config.json`. For manual uploads, run the local build above and upload only the contents of `dist`. The generated JSON is public. Never commit it, upload .env files or put server credentials in this variable.

 The Firebase project is `dentalcare-d18da`; the default Firestore database stores shared cloud data. Local demo records are never uploaded automatically. The Firebase web config is intentionally client-side; access is controlled by Authentication and Firestore rules, not by hiding the config. The cloud workspace starts empty.

### Activate the cloud workspace

1. In Firebase Console, ensure the project has a registered Web app, a Standard Firestore `(default)` database and Email/Password authentication enabled.
2. Publish the repository's `firestore.rules` in Firestore → **Rules**. Alternatively, from the repository root, after signing in to Firebase CLI, run `npx -y firebase-tools@latest deploy --only firestore:rules --project dentalcare-d18da --dry-run`, review the result, and then run the same command without `--dry-run`. Do not use publicly readable test mode.
3. In Authentication → Settings → Authorized domains, add `management-dental.netlify.app` and `localhost` for local testing if absent.
4. In Authentication → Users, create a fictional staff test account with a password that is not used elsewhere. Copy its UID (not its password).
5. In Firestore → Data, create a collection named `staff`, and a document with the copied UID as its document ID. Add field `role` of type string with value `Dentist` or `Receptionist` (case-sensitive). Only a trusted project administrator can assign roles, never the client app. Repeat for each staff account. Sign in with the newly created account; the empty workspace initializes `clinic/state` automatically.
6. Deploy the code on Netlify and test a full patient, appointment and treatment workflow using fictional records. Verify cloud data from a second signed-in device, and verify receptionists cannot access treatment records. The local demo remains available with independent storage.

### Security limitations

The prototype rules deny unassigned users, prohibit browser-side role assignment and deletes, and separate treatments from booking data. Every clinic write includes an atomic revision change. The client transaction checks the latest records for scheduling collisions, duplicate phone numbers and stale edits. These cross-record business constraints are not independently enforced against deliberately modified clients; production use would require server-side enforcement, validated rules and additional clinical-data safeguards. The rules validate date format rather than every calendar date; client validation supplies the logical date check. Run emulator rule tests and review the rules before any broader use. Never store real patient information in this project.

## Project responsibilities

| Team member | Responsibility |
| --- | --- |
| Tarek El Jundi | Project Manager and Lead Software Engineer |
| Mahi Abdulkadir Ibrahim | Business Analyst and Requirements Lead |
| Mouaz Kadah | Planning and Estimation Lead |
| Abdur Rahman | Quality and Configuration Lead |

[Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md) · [Issue tracker](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues)

SEN4100 Software Project Management, Haliç University.

# DentalCare

[Open the live demo](https://dentalcare-sen4100.netlify.app/) · [Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md)

A browser-based scheduling and treatment chart demo for one dental clinic. Reception can register a patient and find a free slot across three dentists. The dentist can open the same visit, select a tooth and review the patient's procedure history.

**Use fictional data only.** This academic prototype offers two separate modes: a local browser demo and a Firebase-backed clinic workspace. The local demo's role switch only illustrates workflows. The cloud workspace uses Firebase Authentication and a server-managed staff role; it is not validated or suitable for real clinical records.

## Run locally

Run the following from the repository root and visit http://localhost:4173.

```sh
python -m http.server 4173 --directory web
```

The application uses HTML, CSS and JavaScript without a build step. Select **Explore the demo** to work offline with fictional records. Select Sign in to use the Firebase workspace when configured; the Firebase browser SDK is loaded from its official CDN.

## Daily workflow

The overview lists visits in time order. Select a waiting patient to open their visit. On desktop, each dentist has a first available half-hour shortcut and a workload indicator based on the ten-hour clinic day. Press `/` to find a patient. On a phone, use the bottom navigation and swipe the schedule or tooth chart horizontally.

## Try a complete visit

1. Select **Explore the demo**, then open **Clinic → Reset demo data** if you need a fresh rehearsal. This replaces local demo edits.
2. In **Patients**, add a fictional patient with a unique phone number and a birth date.
3. Choose **New appointment**. With Dr. Elif Yılmaz selected, try 08:00 today for 30 minutes. The existing 08:00–09:00 visit blocks the request.
4. Change the start to 09:00. The visit now fits before 09:30. Select it on the schedule and check the patient in.
5. Reopen the appointment, choose **Patient record**, select tooth 26 and record a procedure. Refresh and search for the patient to verify persistence.
6. Switch to Receptionist from Clinic → Switch role. The clinical chart disappears. Switch back to Dentist to see it again.

## What the schedule enforces

- A patient or dentist can have only one active visit at a time. Two different dentists may treat different patients simultaneously.
- Appointments use 15-minute start intervals and last 30 to 90 minutes. The entire visit must fit between 08:00 and 18:00 local time.
- Cancelling a visit frees its slot. List view keeps the cancelled entry.
- The permanent dental chart has 32 selectable teeth. Selecting a tooth filters the patient's history.

## Verification

With Node.js 22 or later, run `node --test tests/*.test.js`, `node --check web/app.js`, `node --check web/operations.js` and `node --check web/firebase.mjs`. Tests cover validation, booking boundaries, cancellations, date rollover, chart numbering, stale edits and role-aware mutation planning. They do not replace end-to-end Firebase integration or emulator security-rule tests.

## Deployment

Netlify serves the `web` directory without a build step. The Firebase project is `dentalcare-d18da`; the default Firestore database stores shared cloud data. Local demo records are never uploaded automatically. The Firebase web config is intentionally client-side; access is controlled by Authentication and Firestore rules, not by hiding the config. The cloud workspace starts empty.

### Activate the cloud workspace

1. In Firebase Console, ensure the project has a registered Web app, a Standard Firestore `(default)` database and Email/Password authentication enabled.
2. Publish the repository's `firestore.rules` in Firestore → **Rules**. Alternatively, from the repository root, after signing in to Firebase CLI, run `npx -y firebase-tools@latest deploy --only firestore:rules --project dentalcare-d18da --dry-run`, review the result, and then run the same command without `--dry-run`. Do not use publicly readable test mode.
3. In Authentication → Settings → Authorized domains, add `dentalcare-sen4100.netlify.app` and `localhost` for local testing if absent.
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

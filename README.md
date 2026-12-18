# DentalCare

[Open the live demo](https://dentalcare-sen4100.netlify.app/) · [Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md)

A browser-based scheduling and treatment chart demo for one dental clinic. Reception can register a patient and find a free slot across three dentists. The dentist can open the same visit, select a tooth and review the patient's procedure history.

**Use fictional data only.** Demo edits stay in local browser storage. The role switch illustrates two workflows. It provides no authentication or security boundary. This academic prototype is unsuitable for clinical records.

## Run locally

Open **web/index.html** in Edge or Chrome. For a stable local origin, run the following from the repository root and visit http://localhost:4173.

```sh
python -m http.server 4173 --directory web
```

The application uses HTML, CSS and JavaScript. It requires no package installation, API key or cloud account.

## Try a complete visit

1. Open **Clinic → Reset demo data** if you need a fresh rehearsal. This replaces local demo edits.
2. In **Patients**, add a fictional patient with a unique phone number and a birth date.
3. Choose **New appointment**. With Dr. Elif Yılmaz selected, try 08:00 today for 30 minutes. The existing 08:00–09:00 visit blocks the request.
4. Change the start to 09:00. The visit now fits before 09:30. Select it on the schedule and check the patient in.
5. Reopen the appointment, choose **Patient record**, select tooth 26 and record a procedure. Refresh and search for the patient to verify persistence.
6. Switch to Receptionist from the sidebar. The clinical chart disappears. Switch back to Dentist to see it again.

## What the schedule enforces

- A patient or dentist can have only one active visit at a time. Two different dentists may treat different patients simultaneously.
- Appointments use 15-minute start intervals and last 30 to 90 minutes. The entire visit must fit between 08:00 and 18:00 local time.
- Cancelling a visit frees its slot. List view keeps the cancelled entry.
- The permanent dental chart has 32 selectable teeth. Selecting a tooth filters the patient's history.

## Verification

With Node.js 22 or later, run `node --test tests/clinic.test.js` and `node --check web/app.js`. Tests cover validation, booking boundaries, cancellations, date rollover and chart numbering.

## Deployment

Netlify serves the `web` directory without a build step. The public folder contains only the static demo. No database connection is active. Each browser has an independent copy of the fictional records.

## Project responsibilities

| Team member | Responsibility |
| --- | --- |
| Tarek El Jundi | Project Manager and Lead Software Engineer |
| Mahi Abdulkadir Ibrahim | Business Analyst and Requirements Lead |
| Mouaz Kadah | Planning and Estimation Lead |
| Abdur Rahman | Quality and Configuration Lead |

[Project board](https://github.com/users/tarekjundi10/projects/2/views/1) · [Delivery plan](PLAN.md) · [Issue tracker](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues)

SEN4100 Software Project Management, Haliç University.

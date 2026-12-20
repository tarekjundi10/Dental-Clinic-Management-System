# DentalCare live defense

Allow 10 minutes for the slides, then four for the demonstration. Use fictional data only.

| Speaker | Slides | Time | Handoff |
|---|---|---|---|
| Tarek El Jundi | 1–5 | 2:15 | Mahi will show how a receptionist decides whether a booking is possible. |
| Mahi Abdulkadir Ibrahim | 6–10 | 2:20 | Mouaz will show the work behind these acceptance criteria. |
| Mouaz Kadah | 11–15 | 2:45 | Abdur will explain how we checked the highest risks. |
| Abdur Rahman | 16–20 | 2:40 | Tarek will now demonstrate one visit. |

## Four-minute walkthrough

1. **0:00–0:30** Open Explore the demo, reset only the local fictional dataset under Clinic and switch to Receptionist in My profile. Point out waiting patients and the chair schedule.
2. **0:30–1:00** Register Mira Stone, 14 May 1996, +1 202 555 0199. Book from her record.
3. **1:00–1:30** Select Dr. Elif Yılmaz, today, 08:30 and 30 minutes. Show the conflict with 08:00–09:00 and pick 09:00.
4. **1:30–2:00** Save, find the appointment, check Mira in and show the queue.
5. **2:00–2:30** Switch to Dentist using My profile. Use Ctrl+K and search for Mira. Explain that the local role switch is a simulation.
6. **2:30–3:15** Open Dental chart, choose tooth 26, record a filling with condition Filling, and select a follow-up date. Check the new history.
7. **3:15–3:45** Return to reception and verify the clinical tabs disappear. Complete the visit from Appointments.
8. **3:45–4:00** Return to Overview and point out the change in completed visits.

## Independent cloud acceptance

Use two separate browser profiles and two assigned staff accounts. Do not substitute the dentist's preview. First confirm the deployed origin can sign in. Use a fictional record and a free time in the shared schedule. Check that reception can register and check in while the dentist sees changes without a refresh. Verify that the receptionist cannot read or write treatments in the Firebase Rules simulator. Try to book the same slot simultaneously and confirm at most one visit persists. Record date, tester, environment, expected result, observed result and evidence before signing off. Do not reset shared data. If Wi-Fi fails, use the local rehearsal build served over localhost and state that it is isolated.

## Questions for the defense

**Why did the estimate grow?** The original model covered 68 person-hours. Adding the shared workspace, interface revision and separate-account tests increases the proposed budget by 18 hours. The work breakdown in PLAN.md provides the full calculation.

**Why do effort and duration differ?** Tasks can run in parallel. In the revision the engineer deploys while the QA lead tests. The audit waits until both paths finish.

**Why use a hybrid lifecycle?** The course milestones fix the required deliverables. Short iterations let the team correct issues such as the profile button ending a session.

**What does 0.88 mean?** In the example, each planned or spent hour earned 0.88 hours of accepted scope. This is a teaching example. Calculating actual CPI requires actual cost.

**Is the application ready for real patients?** No. The team still needs independent security, privacy, backup and recovery reviews. Access depends on server-side rules. The browser key identifies the Firebase project.

**Why keep local mode?** It makes the rehearsal reproducible. It cannot demonstrate multi-device synchronization.

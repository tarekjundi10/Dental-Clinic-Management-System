# DentalCare delivery plan

**Baseline and current release.** The eleven issues below describe the original local demo. The later staff workspace uses Firebase Authentication and Firestore alongside the independent local demo. The current local suite passes 21 checks. Multi-device cloud acceptance and team rehearsal remain open.

The proposed defense schedule covers 17 management packages (46 person-hours) and four original demo packages (22 person-hours). Its 54-hour critical path includes the resource constraint on the engineer. The issue estimates below overlap that 68-hour model. Do not add the two totals. Neither baseline includes the later Firebase and interface revisions.

This working plan covers the eleven issues added for the browser demonstration. It supplements the five branches and seventeen work packages in the original management WBS. Estimates are a planning exercise, not recorded time. Issue ownership indicates responsibility for review and delivery.

## Scope and change log

| Change | Reason and effect | Decision |
|---|---|---|
| CR-01 Add branch 6.0, browser demonstration | The charter focused on planning. The course now calls for a live demonstration. Add 22 estimated engineering hours across four packages. | Requested by the project manager. Instructor sign-off unverified. |
| CR-02 Use browser storage for rehearsals | No additional free Supabase slot was available. Each browser keeps an independent copy. Defer shared logins and concurrent updates. | Implemented for the demo. Shared access remains open. |
| CR-03 Add a permanent tooth chart | A dentist needs to isolate one tooth's history. Allocate six hours within 6.3 and test both role views. | Included in CR-01 at the project manager's request. |

The team uses a fixed WBS for planning and a GitHub board for incremental delivery. Keep only one active coding task per developer. Record follow-up changes in an issue with scope impact and a decision. For new features, open a linked pull request, run verification and request peer review. A merge alone cannot establish user acceptance.

## Acceptance and feasibility

Reception registers a patient with a name, a unique normalized phone number and a valid birth date. It can search by name, phone or ID. Reject intervals that overlap the same dentist or patient. Allow independent concurrent visits, adjacent appointments and reuse of a cancelled slot. A dentist selects one of 32 permanent teeth, records the procedure and retrieves it by patient and tooth. The receptionist view hides treatment details. Exclude real patient records, billing, public booking, multi-clinic access and clinical use.

| TELOS check | Decision for this demonstration |
|---|---|
| Technical | Serve static files in a desktop browser. Verify booking logic in Node and rehearse the workflow in Edge. |
| Economic | Require no paid cloud upgrade. Track student effort separately from hosting costs. |
| Legal | Use invented records exclusively. Require a separate privacy and security assessment before handling actual data. |
| Operational | Reception and dentist share a demonstration device. Separate workstations cannot yet share changes. |
| Schedule | Keep a local copy ready and rehearse without depending on connectivity. |

## Effort and critical path

Each row gives optimistic, most likely and pessimistic hours. The expected effort uses PERT, (O + 4M + P) / 6. For this model one person works on each item, so effort equals active duration. ES, EF, LS and LF use working hours from the start. All tasks must finish before the exercise ends. WBS references correspond to the board.

| Issue | Work package | Owner | Predecessors | O/M/P | Expected | ES | EF | LS | LF | Slack |
|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| #1 | 2.1 Workflow | Mahi | Charter | 2/3/4 | 3 | 0 | 3 | 0 | 3 | 0 |
| #2 | 2.3 Feasibility | Mahi | #1 | 1/2/3 | 2 | 3 | 5 | 19 | 21 | 16 |
| #3 | 3.3 Schedule | Mouaz | #1 | 2/4/6 | 4 | 3 | 7 | 19 | 23 | 16 |
| #4 | 3.4 Risks | Mouaz | #2 | 1/2/3 | 2 | 5 | 7 | 21 | 23 | 16 |
| #8 | 6.1 Directory | Tarek | #1 | 4/6/8 | 6 | 3 | 9 | 3 | 9 | 0 |
| #9 | 6.2 Booking | Tarek | #8 | 5/8/11 | 8 | 9 | 17 | 9 | 17 | 0 |
| #10 | 6.3 Chart | Tarek | #8 | 4/6/8 | 6 | 9 | 15 | 11 | 17 | 2 |
| #5 | 4.2 QA | Abdur | #9, #10 | 2/4/6 | 4 | 17 | 21 | 17 | 21 | 0 |
| #11 | 6.4 Hosting | Tarek | #9, #10 | 1/2/3 | 2 | 17 | 19 | 19 | 21 | 2 |
| #6 | 4.3 Audit | Abdur | #5, #11 | 1/2/3 | 2 | 21 | 23 | 21 | 23 | 0 |
| #7 | 5.2 Rehearsal coordination | Mahi | #3, #4, #6 | 1/2/3 | 2 | 23 | 25 | 23 | 25 | 0 |

The eleven estimates total 41 person-hours. The dependency-only path through #1, #8, #9, #5, #6 and #7 takes 25 working hours. It assumes unlimited staffing. With one engineer, schedule #10 after #9 and run #11 alongside QA. Mouaz finishes #3 before starting #4. This gives 31 elapsed working hours under the stated assumptions, excluding waiting for sign-in, reviews or external provisioning. This model excludes original charter effort and time spent by other speakers attending rehearsal.

### Resource-leveled schedule

| Owner | Working hour intervals |
|---|---|
| Tarek | 3–9 directory, 9–17 booking, 17–23 chart, 23–25 hosting |
| Mahi | 0–3 workflow, 3–5 feasibility, 29–31 rehearsal coordination |
| Mouaz | 3–7 schedule, 7–9 risks |
| Abdur | 23–27 QA, 27–29 audit |

## Risks and verification

Probability and impact are planning judgments on a 1–5 scale. Score = probability × impact.

| Trigger | P × I | Owner | Response |
|---|---|---|---|
| No free database slot | 5 × 4 = 20 | Tarek | Rehearse with local storage and disclose the limitation. |
| Live data appears in a rehearsal | 2 × 5 = 10 | Mahi | Stop the rehearsal and use only fictional fixtures. |
| Two bookings overlap | 3 × 4 = 12 | Abdur | Run both collision tests and check adjacent visits. |
| One developer holds two concurrent tasks | 4 × 3 = 12 | Mouaz | Sequence booking before chart work. |
| Venue Wi-Fi fails | 3 × 3 = 9 | Tarek | Open web/index.html on the presentation laptop. |

**Definition of done.** Provide the implementation or document, meet the acceptance checks in the issue, attach reproducible evidence, record outstanding limitations and distinguish local testing from peer approval. Keep rehearsal and deployment open until each actually occurs.

**Quality targets.** Reliability requires zero conflicting appointments across the seeded data and passing all 14 domain tests. Usability requires a new patient to be bookable directly from their profile without searching again. Privacy in the demonstration requires zero visible treatment records in receptionist view. Test these checks on every release. The demo role switch is not authentication.

**Observed checkpoint.** Node passed 14 of 14 local tests. Edge testing exposed a missing booking action on the patient profile. After correction, the rehearsal created a patient, rejected an occupied slot, accepted the adjacent slot, checked in the patient, saved a treatment for tooth 26 and confirmed that the receptionist view hid the chart. No independent sign-off is claimed.

**Progress accounting.** The three merged implementation packages represent 6 + 8 + 6 = 20 budgeted hours of implemented scope. The denominator is the 41-hour extension. At a review checkpoint, credit only accepted work as EV, use the baseline tasks due as PV and record actual hours as AC. Compute SV = EV − PV and CV = EV − AC. Report SPI = EV / PV and CPI = EV / AC only with positive denominators. The team has not supplied a dated baseline checkpoint or actual timesheets.

**Release notes for the browser demo.** The package supports three schedules, patient records, check-in, cancellation, a permanent tooth chart and a resettable example dataset. Shared storage, real authorization, cross-device conflict control and recovery remain future work. Keep the local copy as a fallback for the oral defense.

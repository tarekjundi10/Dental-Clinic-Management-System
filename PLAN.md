# DentalCare delivery plan

**Baseline and current release.** The eleven issues below describe the original local demo. The later staff workspace uses Firebase Authentication and Firestore alongside the independent local demo. On 23 December 2026, all 34 local tests passed. Multi-device cloud acceptance and team rehearsal remain open.

The proposed defense schedule covers 17 management packages (46 person-hours) and four original demo packages (22 person-hours). Its 54-hour critical path includes the resource constraint on the engineer. The issue estimates below overlap that 68-hour model. Do not add the two totals. Neither baseline includes the later Firebase and interface revisions.

This working plan covers the eleven issues added for the browser demonstration. It supplements the five branches and seventeen work packages in the original management WBS. Estimates are a planning exercise, not recorded time. Issue ownership indicates responsibility for review and delivery.

## Scope and change log

| Change | Reason and effect | Decision |
|---|---|---|
| CR-01 Add branch 6.0, browser demonstration | The charter focused on planning. The course now calls for a live demonstration. Add 22 estimated engineering hours across four packages. | Requested by the project manager. Instructor sign-off unverified. |
| CR-02 Use browser storage for rehearsals | Keep fictional rehearsals isolated from shared records. Each browser keeps its own copy. | Implemented. Firebase staff sign-in is separate. Two-account acceptance remains open. |
| CR-04 Shared clinic | Separate the staff workspace from local rehearsals. Use Firebase Authentication and Firestore with staff roles. | Implemented. Verify independently with both accounts. |
| CR-05 Interface and verification | Add alternative times, patient tabs, schedule views, chart states and regression checks. | See the revised work packages below. |
| CR-03 Add a permanent tooth chart | A dentist needs to isolate one tooth's history. Allocate six hours within 6.3 and test both role views. | Included in CR-01 at the project manager's request. |

The team uses a fixed WBS for planning and a GitHub board for incremental delivery. Keep only one active coding task per developer. Record follow-up changes in an issue with scope impact and a decision. For new features, open a linked pull request, run verification and request peer review. A merge alone cannot establish user acceptance.

## Acceptance and feasibility

Reception registers a patient with a name, a unique normalized phone number and a valid birth date. It can search by name, phone or ID. Reject intervals that overlap the same dentist or patient. Allow independent concurrent visits, adjacent appointments and reuse of a cancelled slot. A dentist selects one of 32 permanent teeth, records the procedure and retrieves it by patient and tooth. The receptionist view hides treatment details. Exclude real patient records, billing, public booking, multi-clinic access and clinical use.

| TELOS check | Decision for this demonstration |
|---|---|
| Technical | Serve static files in a desktop browser. Verify booking logic in Node and rehearse the workflow in Edge. |
| Economic | Require no paid cloud upgrade. Track student effort separately from hosting costs. |
| Legal | Use fictional records. Türkiye’s Personal Data Protection Authority (KVKK) oversees compliance with [Law No. 6698](https://www.kvkk.gov.tr/Icerik/6649/Personal-Data-Protection-Law). Review privacy and security before clinical use. |
| Operational | The local demo runs on one device. Verify the shared staff workspace with two separate accounts. |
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

**Earlier checkpoint.** Node passed 14 of 14 local tests. Edge testing exposed a missing booking action on the patient profile. After correction, the rehearsal created a patient, rejected an occupied slot, accepted the adjacent slot, checked in the patient, saved a treatment for tooth 26 and confirmed that the receptionist view hid the chart. No independent sign-off is claimed.

**Progress accounting.** The three merged implementation packages represent 6 + 8 + 6 = 20 budgeted hours of implemented scope. The denominator is the 41-hour extension. At a review checkpoint, credit only accepted work as EV, use the baseline tasks due as PV and record actual hours as AC. Compute SV = EV − PV and CV = EV − AC. Report SPI = EV / PV and CPI = EV / AC only with positive denominators. The team has not supplied a dated baseline checkpoint or actual timesheets.


## Revised work breakdown

The original plan has 17 management packages and four engineering packages. These total 68 person-hours with a 54-hour critical path. The issue-based estimate above is a separate view of overlapping work.

The proposed revision adds 6 hours for the shared workspace, 8 for the interface revision and 4 for independent verification. This yields 86 person-hours across 24 packages. The model assumes a single engineer, parallel deployment and QA, and no interruption. Its 72 working hours measure elapsed work, not the October to December calendar span. These figures are estimates. At an assumed hourly rate r, the incremental labor budget is 18r. The team has no verified timesheets or agreed rate.

The six branches retain their IDs for traceability. 1 covers initiation, 2 requirements, 3 planning, 4 change control and QA, 5 closure and 6 engineering. Earlier GitHub issues link related work. Their status does not establish approval of the new packages.

| ID | Deliverable | Owner | Hours | Depends on | ES | EF | LS | LF | Slack | Completion check | Related issue |
|---|---|---|---:|---|---:|---:|---:|---:|---:|---|---|
| 1.1 | Charter | Tarek | 4 | None | 0 | 4 | 0 | 4 | 0 | Identify the clinic, sponsor and project boundaries | [#1](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/1) |
| 1.2 | Stakeholders | Mahi | 3 | 1.1 | 4 | 7 | 4 | 7 | 0 | List stakeholders and their decision rights | [#1](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/1) |
| 1.3 | Project setup | Tarek | 2 | 1.1 | 4 | 6 | 8 | 10 | 4 | Identify a repository, board and owner | [#1](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/1) |
| 2.1 | Scope | Mahi | 3 | 1.2 | 7 | 10 | 7 | 10 | 0 | Separate staff workflows from all six exclusions | [#1](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/1) |
| 2.2 | Acceptance | Mahi | 2 | 2.1 | 10 | 12 | 12 | 14 | 2 | Link each requirement to a pass condition | [#1](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/1) |
| 2.3 | Feasibility | Mahi | 2 | 2.2 | 12 | 14 | 14 | 16 | 2 | Record a constraint for each TELOS dimension | [#2](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/2) |
| 3.1 | Lifecycle | Tarek | 2 | 2.1, 1.3 | 10 | 12 | 10 | 12 | 0 | Explain which deliverables use iterations | [#3](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/3) |
| 3.2 | WBS dictionary | Mouaz | 4 | 3.1 | 12 | 16 | 12 | 16 | 0 | Give each package an owner and completion rule | [#13](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/13) |
| 3.3 | Schedule | Mouaz | 4 | 3.2 | 16 | 20 | 56 | 60 | 40 | Reproduce the critical path from dependencies | [#3](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/3) |
| 3.4 | Risk register | Mouaz | 2 | 3.3, 2.3 | 20 | 22 | 60 | 62 | 40 | Record owners, triggers and responses | [#4](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/4) |
| 4.1 | Change review | Tarek | 2 | 2.3, 3.2 | 16 | 18 | 16 | 18 | 0 | Assess change impact against the baseline | [#6](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/6) |
| 6.1 | Directory | Tarek | 6 | 4.1 | 18 | 24 | 18 | 24 | 0 | Reject duplicate phones and allow direct booking | [#8](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/8) |
| 6.2 | Booking | Tarek | 8 | 6.1 | 24 | 32 | 24 | 32 | 0 | Reject an overlap and accept an adjacent slot | [#9](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/9) |
| 6.3 | Dental chart | Tarek | 6 | 6.2 | 32 | 38 | 32 | 38 | 0 | Display the correct history for the selected FDI tooth | [#10](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/10) |
| 6.5 | Staff workspace | Tarek | 6 | 6.3 | 38 | 44 | 38 | 44 | 0 | Resolve staff roles before reading clinical data | [#11](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/11) |
| 6.6 | Schedule and chart revision | Tarek | 8 | 6.5 | 44 | 52 | 44 | 52 | 0 | Show alternative slots, calendar views and tooth states | [#9](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/9) |
| 6.4 | Deployment | Tarek | 2 | 6.6 | 52 | 54 | 58 | 60 | 6 | Verify the hosted workspace and local fallback | [#11](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/11) |
| 4.2 | QA checks | Abdur | 4 | 6.6 | 52 | 56 | 52 | 56 | 0 | Pass the automated suite and local patient journey | [#5](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/5) |
| 4.5 | Access and sync tests | Abdur | 4 | 4.2 | 56 | 60 | 56 | 60 | 0 | Verify separate staff accounts and simultaneous edits | [#5](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/5) |
| 4.3 | Audit and EVM | Abdur | 2 | 4.5, 6.4 | 60 | 62 | 60 | 62 | 0 | Reconcile test results with the change record | [#6](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/6) |
| 4.4 | Status review | Mouaz | 2 | 3.4, 4.3 | 62 | 64 | 62 | 64 | 0 | Distinguish measured progress from examples | [#14](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/14) |
| 5.1 | Integration | Tarek | 4 | 4.4 | 64 | 68 | 64 | 68 | 0 | Match deck figures to the delivery plan | [#7](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/7) |
| 5.2 | Oral defense | Mahi | 2 | 5.1 | 68 | 70 | 68 | 70 | 0 | Time all four speakers and test the offline fallback | [#7](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/7) |
| 5.3 | Retrospective | Abdur | 2 | 5.2 | 70 | 72 | 70 | 72 | 0 | Record a lesson and allocate follow-up work | [#7](https://github.com/tarekjundi10/Dental-Clinic-Management-System/issues/7) |

## Scope and release evidence

Out of scope are online payments, insurance management, AI diagnosis, multi-branch management, public patient booking and native mobile apps.

On 20 December, 28 automated checks passed locally. On 23 December, all 34 checks passed, including six tests for the demo data. A fictional browser walkthrough covered registration, conflict rejection, adjacent booking, arrival, treatment and reception visibility. Separate-account testing, peer acceptance and a timed group rehearsal remain open. For the procedure see [Defense guide](DEFENSE.md).

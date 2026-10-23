# SCIENCE ON WHEEL
## Three-portal functional structure

**Implementation reference · October 2026**

> **Purpose**  This document records only the portal screens, account flows, permissions and learning workflows implemented in the current Science on Wheel project. It does not describe unimplemented regional administration, GPS fleet management, inventory operations or other future modules.

## PORTAL OVERVIEW

The current project contains one public website and three authenticated experiences:

```text
SCIENCE ON WHEEL
│
├── ADMIN PORTAL
│   ├── Dashboard
│   ├── Users & School Accounts
│   ├── Events & Visit Registrations
│   ├── Experiments
│   ├── Games & XP
│   ├── Quiz Bank
│   ├── Education Delivery
│   ├── Engagement & Certificates
│   ├── Feedback
│   ├── Insights
│   └── Reports
│
├── SCHOOL PORTAL
│   ├── Dashboard
│   ├── School Profile
│   ├── School Users
│   ├── Event Registration
│   ├── Visit History & Status
│   ├── Experiments
│   ├── Science Games
│   ├── Science Quiz
│   ├── Education & Attendance
│   ├── Learning Engagement
│   ├── Certificates
│   └── Feedback
│
└── STUDENT SPACE
    ├── Student Login
    ├── Student Account Creation
    ├── Student Home
    ├── Science Games
    ├── Science Quiz
    └── Experiments
```

> **Important boundary**  The database keeps the existing `USER` and `ADMIN` roles. A persisted account type distinguishes `SCHOOL` and `STUDENT` accounts. Students are learners only and cannot manage school profiles, school users, rosters, event operations or attendance.

# 1. ADMIN PORTAL

## Admin Portal — functional purpose

The Admin Portal is the programme-wide administration workspace. It gives authorized administrators visibility across school accounts, events, learning content, educational records, feedback and reports.

The implemented Admin Portal is organized around:

```text
MANAGE USERS → PREPARE CONTENT → OPERATE VISITS → REVIEW EVIDENCE → REPORT
```

The portal is accessed through `/login/admin` and protected by the `ADMIN` role. Ordinary school and student accounts cannot use admin operations.

## 1.1 Dashboard

The Admin Dashboard is the starting point for administrative work. It currently shows live data loaded from the API, including:

- registered account totals;
- school totals;
- visit/event totals;
- active experiment totals;
- quiz-question totals;
- feedback totals;
- event-registration totals;
- event counts by lifecycle status;
- report catch-up and snapshot information;
- live-sync connection status;
- shortcuts to the main workspaces.

The dashboard supports quick movement into users, events, experiments, games, education, engagement and reports.

## 1.2 Users & school accounts

The Admin Portal can create and review account records. The implemented account form supports:

- name and email;
- username and password;
- role selection between `USER` and `ADMIN`;
- school name and UDISE code;
- district, phone and related school/contact information;
- active account state.

The admin user list shows account profile data, account type, school information and event-registration history where available.

Admin-created school accounts are stored as `SCHOOL` accounts. Student accounts are created through the separate student registration flow and are stored as `STUDENT` accounts.

## 1.3 Events & visit registrations

Administrators can create and edit school visit events. The implemented event workflow includes:

```text
REQUESTED → CONFIRMED → SCHEDULED → IN_PROGRESS → COMPLETED
                         └──────────────→ CANCELLED
```

The Admin Portal can:

- create an event for a school;
- set date, arrival information, district, state and description;
- prepare experiments and learning materials;
- view registrations;
- approve or reject school registrations;
- update event status;
- preserve registration history when an event is cancelled;
- enforce safety/readiness checks before operational transitions.

## 1.4 Curriculum, experiments, games and quizzes

The Admin Portal maintains the implemented learning catalogue.

### Experiments

Administrators can maintain experiment information such as:

- subject and class range;
- experiment name and topic;
- description and objective;
- procedure;
- materials;
- learning information;
- safety notes;
- duration;
- active/inactive status.

### Games & XP

Administrators can manage the science-game catalogue and associated experiment links. The project includes tracked game attempts, server-verified scores, XP, levels, badges, streaks and replay protection.

### Quiz Bank

Administrators can maintain quiz questions and learning-catalogue links. Answer keys are not exposed before a learner submits a quiz attempt.

## 1.5 Education delivery

The Admin education workspace supports programme-wide educational records, subject to the API validation rules. Implemented records include:

- student and teacher participant profiles;
- event programmes;
- experiment sessions;
- attendance;
- readiness information;
- learning submissions;
- participant learning history;
- certificate eligibility records.

The API enforces school ownership, approved event registration, event status and valid score/attendance rules.

## 1.6 Engagement, certificates and feedback

The Admin Portal can manage the implemented engagement workflows:

- create and publish learning assignments;
- link approved learning resources;
- review learner submissions;
- issue participation certificates;
- revoke certificates with a reason;
- send in-app announcements or reminders;
- review school and learning feedback;
- view public certificate verification details.

Certificates require the implemented eligibility checks, such as completed events and present attendance where applicable.

## 1.7 Insights and reports

The Admin Portal includes implemented insights and reporting screens. Administrators can:

- view programme insights;
- inspect education evidence;
- generate daily or annual report snapshots;
- list saved snapshots;
- open a saved snapshot;
- download JSON or CSV exports;
- review report evidence, limitations and school-level summaries.

Report generation uses stored project records and applies the implemented date, sample-size, privacy and export-safety rules.

## 1.8 Admin journey

```text
Admin Login
    ↓
Admin Dashboard
    ↓
Users / Events / Experiments / Games / Quizzes
    ↓
Review registrations and educational records
    ↓
Feedback / Insights / Reports
```

# 2. SCHOOL PORTAL

## School Portal — functional purpose

The School Portal is the workspace for a registered school representative or coordinator. It is designed for school identity, school-scoped visit activity, learning content, participant records and feedback.

The portal is accessed through `/login/user`. School representatives use `SCHOOL` accounts under the existing `USER` role.

## 2.1 School registration and profile

The public school-registration flow is a four-step journey:

```text
School Details → Principal Details → Account Details → Review & Submit
```

The implemented fields include:

- official school name;
- UDISE code;
- school type, board and medium;
- state, district, city/village, PIN and address;
- established year;
- principal name, phone and email;
- representative name, email, phone, username and password.

The form supports visited-school suggestions and manual school/location entry. After successful registration, the account is signed in and the User Portal opens. Existing school accounts can update their profile through the same profile workspace.

## 2.2 School dashboard

The School Dashboard provides the school account with its current operational and learning summary, including:

- school identity;
- upcoming events;
- registration count;
- school-account count;
- available experiments;
- gamification/progress information;
- quick links into the school workspace.

The API scopes school information and records to the signed-in school account and approved event relationships.

## 2.3 School users and participant records

The portal supports school-account and education-record workflows with different boundaries:

- school accounts represent coordinators or school representatives;
- participant records represent students and teachers in education activities;
- participant records are owned by a school account;
- school accounts cannot forge another account’s school ownership;
- participant history can include attendance, sessions, submissions and certificates.

The school portal does not turn a participant record into a login automatically. A student login is created through the separate Student Space registration flow.

## 2.4 Events, visits and registration

School accounts can:

- view events available to their school scope;
- request/register for an event;
- view registration status;
- view visit history;
- view event status and operational updates;
- work with approved event records.

Event and education access requires the correct school ownership and, where required, an approved event registration.

## 2.5 Experiments, games and quiz

School users can access the implemented learning catalogue:

- browse experiment details;
- read objectives, procedures, materials and safety notes;
- play tracked science games;
- earn verified XP and badges;
- view levels and streaks;
- take quizzes;
- view scores and explanations after submission.

## 2.6 Education and attendance

The school education workspace can work with school-owned records for:

- participants;
- event programmes;
- attendance;
- experiment sessions;
- learning submissions;
- participant history.

The API prevents access to records belonging to another school and applies event-readiness and ownership checks before mutation.

## 2.7 Engagement, certificates and feedback

School users can use the implemented learning-engagement workflows available to their scope:

- view published assignments and resources;
- submit learning work for participants they coordinate;
- view submission status;
- view certificates associated with owned participants;
- submit event and learning feedback;
- view school-facing information and progress.

Certificate issuance and revocation remain administrative operations.

## 2.8 School journey

```text
Landing Page
    ↓
Register Your School
    ↓
Complete school and account details
    ↓
Review & Submit
    ↓
School Portal
    ↓
Events → Registration → Visit Status / History
    ↓
Education → Experiments → Games → Quiz → Feedback
```

# 3. STUDENT SPACE

## Student Space — functional purpose

The Student Space is the learner-facing experience. It gives students a direct login and account-creation path without giving them school-management privileges.

The Student Space is accessed through `/login/student` and `/register/student`. Student accounts use the existing `USER` role with `accountType = STUDENT`.

## 3.1 Student login and account creation

Students can:

1. choose **Student Login** from the public login selector;
2. choose **Create a student account**;
3. enter name, username, email and password;
4. create the account through `/auth/register-student`;
5. sign in automatically and open `/student`.

The API rejects duplicate usernames or email addresses and rejects injected role/account-type fields. Student sessions use the same token-based authentication foundation while receiving a learner-specific account type.

## 3.2 Student home

The Student Space home screen provides direct learner cards for:

- Science Games;
- Science Quiz;
- Experiments.

It also explains that school profiles, rosters and attendance are controlled by school accounts.

## 3.3 Science games

Students can open the game centre and use the implemented tracked game flow:

- start an eligible game attempt;
- complete a short science challenge;
- submit an answer;
- receive server-verified scoring;
- earn XP where the attempt qualifies;
- view levels, badges, streaks and personal results.

The server keeps replay protection and does not trust a client-supplied score as the final result.

## 3.4 Science quiz

Students can:

- open available quiz questions;
- submit answers;
- receive a score after submission;
- review explanations where provided;
- retain their own quiz-attempt history through the implemented learning flow.

Answer keys are not sent to the browser before submission.

## 3.5 Experiments

Students can explore the experiment library and read:

- subject and class range;
- topic;
- objective;
- procedure;
- materials;
- learning information;
- safety guidance;
- duration where available.

## 3.6 Student restrictions

Student accounts are explicitly denied access to school-management operations, including:

- school profile management;
- school-account/coordinator management;
- participant roster creation and editing;
- attendance management;
- event-management operations;
- school-scoped education administration;
- administrative catalogue management;
- programme reports and certificate issuance.

These restrictions are enforced by the API as well as by the web navigation. A student account is not automatically attached to a school roster or attendance record.

## 3.7 Student journey

```text
Landing Page
    ↓
Login Selection
    ↓
Student Login
    ↓
Create Student Account
    ↓
Student Space
    ↓
Games / Quiz / Experiments
```

# ACCESS COMPARISON

| Capability | Student | School account | Admin |
|---|:---:|:---:|:---:|
| Sign in | Yes | Yes | Yes |
| Create own account | Yes | Yes | Created/managed administratively |
| Maintain school profile | No | Own school | Programme administration |
| Manage school users | No | No | Yes |
| Manage participant rosters | No | School-scoped | Programme-wide |
| Manage attendance | No | School/event-scoped | Programme-wide |
| Browse experiments | Yes | Yes | Maintain catalogue |
| Play science games | Yes | Yes | Maintain catalogue |
| Take science quizzes | Yes | Yes | Maintain quiz bank |
| Register a school visit | No | Yes, school-scoped | Review/manage |
| Submit feedback | Learner activities | School activities | Review all |
| Issue/revoke certificates | No | No | Yes |
| Generate programme reports | No | No | Yes |

# IMPLEMENTED LIMITATIONS

The following items are not claimed as implemented in this project:

- separate Super Admin, Regional Administrator and Field Staff roles;
- regions, geography hierarchy, blocks or regional data scopes;
- mobile-laboratory fleet, GPS, routes, utilization or maintenance management;
- equipment master, inventory transactions or resource history;
- system-health dashboards and organization-wide operational alerts;
- student-to-school automatic roster linkage;
- password reset and email verification;
- a production-complete Android synchronization workflow.

These are intentionally excluded from the implemented portal description so the document reflects the current project accurately.

## Source of truth

This document is reconciled with the current route table, web pages, authentication provider, account-type model, API route guards, integration tests and report/game services. Regenerate the Word document with:

```text
python scripts/make_portal_roles_doc.py
```

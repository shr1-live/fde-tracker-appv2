# FDE Tracker: every feature

A plain-English list of everything the app does today. It is written for people who use or run the app, not for developers. Technical detail lives in [ARCHITECTURE.md](ARCHITECTURE.md).

Status marks used below:

- **Live**: working on the site now.
- **In the open pull request**: built and tested, goes live when the pull request is merged.
- **Built, not shown**: exists in the code but no screen uses it.

## Contents

1. [What the app is](#1-what-the-app-is)
2. [Who can do what](#2-who-can-do-what)
3. [Getting in](#3-getting-in)
4. [Finding your way around](#4-finding-your-way-around)
5. [Choosing and managing programs](#5-choosing-and-managing-programs)
6. [The feed](#6-the-feed)
7. [The plan and the study notes](#7-the-plan-and-the-study-notes)
8. [Daily status: the daily form and the hours log](#8-daily-status-the-daily-form-and-the-hours-log)
9. [Program status](#9-program-status)
10. [Reports and Excel downloads](#10-reports-and-excel-downloads)
11. [Manage and invite](#11-manage-and-invite)
12. [Notifications](#12-notifications)
13. [Sample data for demos](#13-sample-data-for-demos)
14. [Look, feel and accessibility](#14-look-feel-and-accessibility)
15. [Behind the scenes: security and safety](#15-behind-the-scenes-security-and-safety)
16. [Behind the scenes: how it runs](#16-behind-the-scenes-how-it-runs)
17. [How it is built and checked](#17-how-it-is-built-and-checked)
18. [Known limits and things to know](#18-known-limits-and-things-to-know)
19. [Built but not shown](#19-built-but-not-shown)

---

## 1. What the app is

An invite-only web app for running several learning programs (for example FDE and DevOps) in one place.

- Each program has a **plan** (weeks, days, topics, a practical task), a **daily log**, a **per-day status**, **reports** and its own **feed**.
- Coordinators see how everyone in their program is doing. Members see their own work.
- Reports download as Excel in the same layout as the training sheets.
- It works on a phone, a tablet and a desktop.

## 2. Who can do what

| | Admin | Coordinator (per program) | Member (per program) |
|---|---|---|---|
| Create programs | Yes | No | No |
| See every program | Yes | Only their own | Only their own |
| Edit the plan, forms and program details | Yes | Yes, in their program | No |
| Invite people, change roles, remove people | Yes | Yes, in their program | No |
| See everyone's daily log, status and reports | Yes | Yes, in their program | No, only their own |
| Fill in their own log and status | No (the admin has none) | Yes | Yes |
| Tick days as completed | No | Yes | Yes |
| Post, like and comment in the feed | Yes | Yes | Yes |
| Delete any post or comment | Yes | Only their own | Only their own |
| Load or remove sample data | Yes | No | No |
| Get told when someone saves, completes or submits | Yes | Yes (about their members) | No |

One person can be a member of one program and a coordinator of another. The server checks every one of these rules; hiding a button is only a convenience.

## 3. Getting in

**Live**

- **Invite only.** Nobody gets in alone. The admin or a coordinator invites an email address; the person then signs in with that address.
- **Sign in with an email link.** Type your office email and press "Email me a sign-in link". The link signs you in on that device.
- **Sign in with a password.** If the email does not arrive, "Sign in with a password" shows a password box. This works only if a password has been set for the account.
- **Company addresses only.** Addresses outside the company domain are refused with a clear message.
- **Clear waiting screens.** After signing in without an invite you see "You have not been invited yet". If access was removed you see "Access not granted". If the server is asleep you see "We could not check your access" with a "Check again" button.
- **Session expired page** with "Sign in again", shown whenever the sign-in runs out.
- **Sign out** from the account menu.
- **First screen is always "Choose a program"** after each sign-in. A link to one exact page (a post, a reminder) still opens that page.
- **Continue as guest** (this browser only) is shown on the sign-in card.

## 4. Finding your way around

**Live**

- **Side panel** with the app name, a program switcher, "My programs", and for the current program: Feed, Daily status, Plan, Program status, Reports and (for coordinators and the admin) "Manage and invite". Admins also get "Administration > All programs".
- **Program switcher.** A box at the top left shows the current program and your role. Click it to switch. It has arrow-key navigation and a check on the current program. A search box appears when there are six or more programs. Admins also get an "All programs" link. *Fixed in the open pull request: choosing another program used to jump back to the old one.*
- **Collapse the side panel** to a narrow rail on tablets and desktops. The choice is remembered. Labels become tooltips.
- **On a phone:** a menu button opens a drawer, and a bottom tab bar gives one-tap access to Feed, Plan, Status, Reports and More. The Back button closes drawers, menus and dialogs first.
- **Breadcrumbs** at the top ("Choose a program", "Programs", "Program / Page", "Feed / Post").
- **"View as"** switch. An admin can see the app as a coordinator or a member; a coordinator can see it as a member. Members do not see it. It changes what is shown only; the server still checks your real role.
- **Classic or 55 look.** "Classic" is the app's own design. "55" is the FiftyFive design system (navy, square corners, Plus Jakarta Sans).
- **Light, dark or system theme.** Set from the account menu or the landing page, and applied before the page draws so there is no flash.
- **Guide.** A switch turns on numbered tip cards for each page and role (Back, Next, Done, Turn guide off). Each page's tips show once; turning the switch back on restarts them.
- **Notification bell** (see section 12).
- **Skip link and focus handling.** "Skip to content", and focus moves to the new page after you navigate, so screen readers announce it.
- **Unsaved-changes guard.** If a form has unsaved text and you click another link, a dialog asks "Leave without saving?". The browser also warns if you close the tab.
- **Confirmation dialogs** for destructive actions, with red buttons and Esc to cancel.
- **Toasts** for success, information and errors (up to four at once, each with a dismiss button).
- **Page not found** screen with "Go to the feed" and "Go back".
- **Loading, empty and error states** on every page: skeletons shaped like the real page, a helpful sentence and button when there is nothing yet, and "Try again" when something failed.

## 5. Choosing and managing programs

**Live**

- **Choose a program** (home page). A card for each program with your role, start date, description and people count. Buttons: "Open program", "Plan", "Daily status" and (for coordinators and the admin) "Reports". Summary numbers at the top: programs, people, next start.
- **All programs** (admin only). A table of every program with role, people, start date, a "Reports" link and a "Manage" button.
- **New program** (admin only). Name, optional start date and optional description. After creating, the toast tells you to open Manage and invite a coordinator.
- **Program details** (coordinators and the admin, in Manage). Change the name, the start date (Day 1; reports count from it) and the description.

## 6. The feed

Each program has its own feed. Only people in that program (and the admin) see it.

**Live**

- **Post** text, a link, or both. Up to 2,000 characters, with a counter that warns near the end.
- **Add a link** (https only, up to 500 characters). The first https address typed in the text is picked up automatically and shown as a preview.
- **YouTube plays in place.** A video link shows a thumbnail; one tap plays it on the page (privacy-friendly player) with an "Open on YouTube" link.
- **Other links** show a card with the site name that opens in a new tab.
- **Instant feel.** Your new post, like or comment appears at once. If saving fails, it is taken back and your text is restored.
- **Like** with a heart. **Double-tap** (or double-click) a post's picture to like it, with a small heart animation (switched off for people who prefer reduced motion).
- **Comment.** Up to 1,000 characters. The latest two comments show on the post; "View all comments" expands them, and the post's own page shows every comment.
- **Edit your own post** (text and link). It then shows "edited".
- **Delete** your own post or comment (the admin can delete anyone's), with a confirmation.
- **Copy link / Open post** from each post's menu, plus a paper-plane button that copies the link.
- **Long posts fold** to three lines with "more". Times are relative ("2 h ago") with the full date on hover.
- **Search** posts (text and links), **sort** by Newest, Most liked or Most discussed, and **filter** by All, Videos, Links, Text or "My posts". The choices live in the address bar, so a filtered feed can be bookmarked or shared.
- **Endless scrolling** with a "Show more posts" button as a fallback, and "You are all caught up" at the end.
- **New posts pill.** While you read, a "N new posts" pill appears with the authors' faces; tap it to load them without losing your place.
- **Unread badge** on "Feed" in the side panel (and a dot on the phone tab) counting other people's newer posts.
- **Daily limits** to stop spam: 30 posts and 200 comments per person per day.
- **Post page** for a single post with all its comments and a "Back to your programs" link.

## 7. The plan and the study notes

**Live**

- **Weeks and days.** The plan is shown by week. Only the week you are on starts open; the others fold away. Each week shows "N days" and a chip: "Week completed" or "X of Y days done".
- **Progress card** for members and coordinators: "N of M days completed" with a percentage and a bar.
- **Day card.** Week and day number, the topic, a status chip (Completed, In progress, Not started), and a tick box to mark the day completed.
- **Open a day** to see: the **topics to cover**, the **practical task**, and **resources** (links are clickable).
- **My status for this day.** A form built from the fields the coordinator chose (for example "What You Learn", "Proof of Evidence", a 1 to 5 rating). Buttons: "Save and mark completed", "Save as in progress", "Save", "Mark not completed". Required fields are only enforced when you mark the day completed.
- **Edit the plan** (coordinators and the admin). "Edit plan" turns on "Add a day", "Edit day" and "Delete day". A day has a week (1 to 52), a day number (1 to 7), a topic, "Topics to cover" (one per line), a practical task and resources. New days default to the next free slot.
- **Study notes for topics.** A topic line that has a note opens to show a plain explanation, an example, and "Read or watch" links (they open in a new tab). A short intro sits above each day's topics.
  - **FDE program: live.** Week 1 (LLM engineering, 50 topics) and week 2 (RAG, 55 topics), every link checked.
  - **DevOps program: in the open pull request.** 102 topics over 30 days, with 205 links, every one checked.
  - A note shows when its topic wording matches the plan line. If a coordinator rewrites a topic line, its note stops showing until the wording matches again.
- **The FDE plan for weeks 1 and 2** is the training sheet's wording, kept in the database. **Live** after the earlier release.
- **The DevOps plan (30 days).** Linux, Bash, networking and NGINX in week 1; Docker and Compose in week 2; CI/CD, cloud and Terraform in week 3; Kubernetes and Helm in week 4; the capstone as week 5. **In the open pull request.** It fills in on its own for the program named "Devops" when the API is updated.

## 8. Daily status: the daily form and the hours log

The Daily status page has two tabs: the **daily form** (the default) and the **hours log**.

### The daily form (like a Google Form)

**In the open pull request**

- **Members and coordinators fill it in.** Pick a day (any day up to tomorrow), answer the questions your coordinator set, and press "Save daily status". Required questions are enforced, the answers can be changed later, and a "Filled in" or "Not filled in yet" chip shows where you stand.
- **A week strip** shows which days are done and which working days are missing, so a missed day is one click away.
- **Reminder links open the right day.** A missed-day reminder opens the form on that day.
- **Coordinators and the admin build the form here.** The "Edit form" button opens the form builder (moved here from Manage): add questions, rename them, choose the type (short text, long text, number, rating 1 to 5, link), add a description shown on the (i) button, make them required, reorder or remove them. Change it whenever you want; answers already given are kept. A preview shows how members see it.
- **"Responses" for coordinators and the admin.** Pick a day and see every person's answers in one table, with "N of M filled in" and a "Not filled in" marker for the people who did not. Older days and the Excel download are in Reports.
- **The admin** has no daily answers of their own, so they see Responses and Edit form only. Coordinators get all three: Fill in, Responses and Edit form.
- **Saving settles the day's missed-day reminder** and tells the coordinators and the admin (see section 12).

### The hours log (the timesheet)

**Live**

- **A weekly timesheet.** Tasks are rows and Monday to Sunday are columns. Each cell has hours and a short note (up to 500 characters). Row totals, a weekly total and a total per day.
- **A day view** with a strip of days showing hours, and larger boxes for "What you did".
- **Move around** by week or day, pick a date, or press "Today". You cannot go beyond tomorrow.
- **Tasks.** "Add task" (for example "Day 5 theory"), remove a task, or "Copy last week" to bring last week's tasks and hours forward.
- **Typing hours is forgiving.** 2, 2.5, 2,5, 2:30 or 230 all work and show as h:mm. More than 24 hours in a day is blocked. Every task needs a name.
- **Totals bar.** "hh:mm / target" (8 hours per working day since the program started), days filled, tasks, and a chip: Submitted, "N days missing" or Draft. Working days before today with nothing in them are flagged as missing.
- **Save and Submit week.** Submitting with gaps asks "Submit with days missing?". Submitting tells your coordinators. Changing a submitted week makes it a draft again. An "Unsaved changes" marker and a leave-page prompt protect your work.
- **Coordinators and the admin** can pick "Whose daily log" and read anyone's, read-only ("Only they can change it").
- **Deep links.** A reminder opens the right day; a "week submitted" notice opens that person's week.
- **Hours settle reminders.** Saving hours for a day clears that day's missed-day reminder.

## 9. Program status

**Live**

- **My program status.** One row per plan day: week, topic, one column per field of the day form, a Completed chip (Yes, In progress, No) and an "Edit" or "Fill in" link to that day on the Plan. A summary line shows "N of M days completed".
- **Admin** sees a note that the admin has no program status of their own, with a link to Reports.

## 10. Reports and Excel downloads

**Live**

- **Two reports:** "Daily status" and "Program status". Coordinators and the admin see everyone in the program; members see only themselves.
- **Daily status report.** Choose a From and To date (default: the last 14 days, or since the start). A grid of people by dates; "View" on a filled cell shows the answers. Unfilled cells show "-".
- **Program status report.** A summary table per person (days completed with a small bar, in progress), and a "Person" picker for the full table: week, topic, practical task, the form columns and Completed.
- **Download Excel** for each report, in the layout of the training sheets:
  - Daily: a "Summary" sheet and a "Status" sheet (a column per working day with a weekly-rating column after every five days).
  - Program: a "Readiness Guide" sheet and one sheet per person.
  - The daily report covers at most 120 days per download.
- **Nobody yet** shows a friendly empty state.

## 11. Manage and invite

**Live** (coordinators and the admin only)

- **Invite** by email with a role (Member or Coordinator). If the person already has an account they are added at once; otherwise the invite waits and turns into a membership when they first sign in. The app does not send the invite email; you share the site link.
- **People list.** Avatar, name, email, a role dropdown (not for yourself) and "Remove" (their entries are kept).
- **Invited, not signed in yet** list with "Cancel invite".
- **Form editor** for the "Program status form (per day)". (The daily status form is built on the Daily status page.) Up to 20 fields. Each field has a name, a type (Short text, Long text, Number, Rating 1 to 5, Link), an optional description shown on an (i) button, a Required tick, move up and down, and Remove. Removing a field hides it but keeps old answers. Saving shows the new fields to everyone at once.
- **Program details** (name, start date, description).
- **Safety rules.** Nobody can change or remove themselves, and the admin account cannot be removed. An invite never lifts a rejection made by the admin.

## 12. Notifications

**Live**: an in-app bell.

- **The bell** shows an unread count ("9+"), refreshes every five minutes and when you return to the tab, and shows each item with its title, text and time. Click an item to mark it read and open the right page. "Mark all read" clears the list.
- **Missed day reminder.** At 10:00 company time on working days, anyone who filled in nothing for the previous working day gets one reminder per program (Monday reminds about Friday). It is never sent twice for the same day.
- **Week submitted.** When someone submits their week, the program's coordinators and the admin are told (never the person themselves).
- **Daily status saved.** When someone saves a daily status, their coordinators and the admin are told, once per person and day.
- **Day completed.** When someone marks a plan day completed, their coordinators and the admin are told. A draft is not announced. *In the open pull request, the message also names the day ("completed week 1 day 1").*
- **Up the chain only.** A member's entries reach the coordinators and the admin; a coordinator's reach the other coordinators and the admin. Other members are never told.
- **No spam.** Saving the same thing again refreshes one notification instead of adding more.
- **Desktop alerts** (optional). A button asks the browser for permission, then a new missed-day reminder also appears as a desktop alert and an on-screen banner with "Fill it in" and "Dismiss".
- **Email reminders** are **built but off**. They switch on when a Resend email key is set on the server.

## 13. Sample data for demos

**Live** (admin only, under "All programs")

- **Load sample data** creates two demo programs with people, plans, daily logs, week 1 answers, feed posts and reminders. *In the open pull request, the daily form is filled in too, for every demo person and working day, with answers worded like the real 30-day training sheet ("Day 2 completed - prompt engineering, few-shot prompting and prompt injection", project hours, leave days, "in progress" days). The wording is copied in style only: no real people or client names.* So Responses and Reports show something real to look at. The people are named like "Shivanshu 1", "Shivanshu Coordinator" and "Shivanshu Admin", with a few other names mixed in.
- **Kept apart from real data.** Demo programs are marked "(Demo)", demo people cannot sign in and never get email, and nobody outside a demo program can see it.
- **Use the training sheets (optional).** Upload the program status sheet and the 30-day status sheet (.xlsx) to fill the demo FDE program with the real names, plan and status from them.
- **Remove sample data** deletes exactly the demo programs and people, with their posts and logs, after a confirmation. Real data is never touched.

## 14. Look, feel and accessibility

**Live**

- **Calm design.** One indigo accent, neutral greys, the Inter font and a consistent spacing scale. The design rules are in [DESIGN.md](../DESIGN.md).
- **Two looks** (Classic and 55) and **three themes** (system, light, dark).
- **Contrast** meets the WCAG 2.2 AA level in both themes.
- **Keyboard friendly.** Visible focus rings everywhere, arrow keys in menus, Esc closes popups, focus returns to where you were.
- **Screen reader friendly.** One main area, labelled navigation, text for icon-only buttons, and live announcements for counts and new-post pills.
- **Touch friendly.** Large tap targets and text fields that stop phones from zooming. Safe-area spacing for notched phones.
- **Reduced motion** is respected: animations and smooth scrolling switch off.
- **Print.** Printing hides the side panel, top bar, toolbars and composer.
- **Wide tables** scroll inside their own frame, so the page itself never scrolls sideways.

## 15. Behind the scenes: security and safety

- **Sign-in** uses Supabase. The API checks every request's token (issuer and signing keys).
- **Invite-only** is enforced by the server, not just the page. Unknown emails stay "pending".
- **Roles are checked on the server** for every program action. A member asking for someone else's data gets "403"; a person outside a program cannot even tell it exists.
- **The database is locked** to the public key. Row-level security is on and public roles are revoked on every table, so all data goes through the API.
- **Input checks** on every field: types, lengths, ranges, https-only links and dates between 2020 and tomorrow. *In the open pull request: text that cannot be stored (a NUL character) is refused with a clear message instead of a server error.*
- **Safe database access.** Only parameterised queries.
- **Rate limits.** 240 requests a minute per address, and 40 changes a minute per person. Large requests are refused (64 KB normally; 2.8 MB only for the sample-data sheets).
- **Security headers.** The web app sends a strict Content-Security-Policy and the other standard headers; the API sends its own set (nosniff, frame deny, no referrer, HSTS in production).
- **Errors never leak.** Failures return a short message with no internal detail.
- **An audit log** records reviews and admin actions.
- **Secrets stay out of the code.** They live only in the host settings. A hook stops the AI agents from writing secrets into files, and the continuous checks scan every pull request for secrets.

## 16. Behind the scenes: how it runs

- **Web app:** React, Vite and TypeScript, hosted on Vercel. It never talks to the database.
- **API:** ASP.NET Core on .NET 10 (controllers, services, repositories), hosted on Render in Docker. Lives at `fde-tracker-apiv2.onrender.com`.
- **Database:** Postgres on Supabase, with 19 migrations that apply by themselves when the API starts (the last one, the DevOps plan, is in the open pull request).
- **Excel files** are built on the server so everyone gets the same layout.
- **Background job.** A timer creates the missed-day reminders at 10:00 company time. If the free server was asleep, the first visit catches up.
- **Free-tier note.** The API sleeps when idle; the first request after a pause can take about half a minute.
- **Health check** at `/health`.
- **Settings** include the allowed web address (CORS), the admin email, the allowed email domain, reminder hour and time zone, and the optional email key.

## 17. How it is built and checked

- **Tests.** 276 automated API tests (including those in the open pull request) run against a real throwaway Postgres, covering permissions, validation, edge cases, Excel files, notifications and the plan migrations.
- **Real-browser checks.** A script drives a real browser through the program switch, the plan, the study notes and every other page.
- **Continuous checks** on every pull request: type-check and build for the web app; build, tests, package-vulnerability scan and secret scan for the API.
- **AI-assisted development** with ten project agents, reusable commands (`/verify`, `/release-check`, `/notify-review`), reviewer agents that read every change, and documented guardrails. See [AI-DEVELOPMENT.md](AI-DEVELOPMENT.md).
- **Documentation** in the `docs` folder: product, architecture, standards, QA, security, delivery, decisions and disclosure of earlier work.

## 18. Known limits and things to know

These are real gaps, listed so nobody is surprised.

- **Reports and the Excel "Daily status" file read the daily form, not the hours log.** Now that people fill in the daily form, the reports have answers to show. Hours logged in the hours log do not appear in those reports yet.
- **One daily form per program.** A coordinator or the admin edits it whenever they want, and the new questions apply to everyone from then on. There is no separate form for each date yet.
- **No invite emails.** Invites are shared by link. The empty "Choose a program" page says "You get an email when they do", which is not true yet.
- **Email reminders are off** until a Resend key is added.
- **Free-tier sleep.** The first request after the API has been idle can take about 30 seconds.
- **One admin account.** There is no screen to hand over the admin role.
- **Feed posts take links only.** There are no image or file uploads.
- **Notes need matching wording.** If a plan topic is reworded, its study note hides until the wording matches.
- **A plan week holds at most 7 days.** The DevOps capstone is therefore week 5.
- **No password reset screen.** Passwords are set in Supabase. Sign-in emails also share Supabase's low hourly limit until a company email provider is connected.
- **Guest mode** saves nothing to the database. Because the data screens need a real sign-in, a guest most likely ends at "session expired" (not tested).
- **No load test** has been run on the feed.

## 19. Built but not shown

Pieces that exist in the code but no screen uses:

- **The old tracker** (assistants, task assistant, practice lab, submission review, batches and plans) still exists in the API. The web app no longer shows it. See [DISCLOSURE.md](DISCLOSURE.md).
- **A personal Gemini key helper** for the old assistants.
- **Old progress storage** in the browser, replaced by the database.
- **The "Week 1" sheet data and rating guide** kept as static files and used only to compute a progress percentage.
- **A dev-only test-account switcher** for developers, never present on the live site.

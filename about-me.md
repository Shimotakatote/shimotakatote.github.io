<!-- Knowledge file for the "Ask about Roland" chatbot. The bot answers only from this file. Everything here is public on the site. Edit freely. -->

# About Roland Huang

## Summary

Roland Huang is an AI automation engineer in General Santos City, Philippines. He works remotely. He spent 2 years and 4 months at a remote IT services company, starting with no-code automations and ending up building cloud apps, AI tools, browser extensions and websites. He did freelance automation work for a wellness startup in Hawaii from Oct to Dec 2025. He has a BSc in Computer Science from Notre Dame University (2024).

## Contact

- Email: rolandbonhuang@gmail.com
- GitHub: https://github.com/Shimotakatote
- LinkedIn: https://www.linkedin.com/in/roland-huang-1541533a4/
- Resume: resume.html
- Location: General Santos City, Philippines. Remote.

## Current role and experience

<!-- check: The resume lists the IT services job as Jul 2024 to Nov 2026, and the homepage says he "spent" 2 years and 4 months there. Project pages describe work still live and in development in late 2026. No page says whether he is employed now, so the bot should not state his current employment status. -->

- AI Automation Engineer, IT services company (remote). Jul 2024 to Nov 2026 (2 yrs 4 mos). Work on the resume: an AI support alert system, a Chrome extension used by all staff, two support inbox add-ons and a company-tagging service, 4 live WordPress websites, automations for his own admin, a support email clean-up, two billing-platform upgrades, a billing portal move, and moving the first 4 company phone numbers to a new cloud phone system. Also a booking app in the support chat, a team working-hours report, and a weekly feed of 500+ help articles for the company's AI support agent. Details are under Projects.
- Freelance Automations Developer, wellness startup (Hawaii). Oct to Dec 2025. Connected the website's lead form to Xero, so the 3-person team stopped typing leads in by hand. Built the founder a dashboard of lead quality and conversions.
- Other selected projects on the resume: an order system for a uniform shop (full-stack web app tracking orders from intake to embroidery and fitting, with barcode stock labels; Python, FastAPI, PostgreSQL, JavaScript); an AI email sorter that sends each incoming email to the right team channel (Make, OpenAI, Slack, Gmail, Google Sheets); a Slack-to-Asana task bot that turns a plain-English Slack message into an Asana task, self-hosted at no cost (n8n, Gemini, Slack and Asana APIs).

## Education

- Certified Cyber Warden, Levels 1, 2 and 3 (2026)
- BSc Computer Science, Notre Dame University (2024)
- Responsive Web Design certificate, freeCodeCamp (2023)

## Skills and tools

- Languages: Python, JavaScript, TypeScript, PHP.
- Full stack: Node.js, FastAPI, React, Next.js, PostgreSQL.
- AI: Claude Code, Codex, Gemini, OpenAI, evals.
- Cloud: Google Cloud, Firestore, Docker, CI/CD.
- Websites: WordPress, Cloudways, Cloudflare.
- Automation: Zapier, Make, n8n, APIs, webhooks.
- Tools: Intercom, Asana, Stripe, Xero, WHMCS.
- Testing: Playwright, pytest, Jest.

## Projects

Test figures come from runs on real past data, not live traffic, where the page says so. Projects 1 to 8 were done at the IT services company.

### AI support alert system

Page: work/escalation-detector.html. Years: 2025 to 2026. Role: built.

- Reads every support chat and phone call and alerts the team on cancellations, refunds, complaints, legal threats and urgent outages. It raises one Asana task per customer and posts to Google Chat.
- First built in Zapier in October 2025. Rebuilt as a Python app on Google Cloud Run, live since 25 Jun 2026. Zapier fully retired Aug 2026. Still in active development.
- He rebuilt it because he could not test changes to the AI's instructions against real past chats in Zapier. He built a test set of real past cases, a false-alarm check, a replay of 45 past chats before each release, and a budget alert.
- Results: 1,108 automated tests, all passing on 1 Dec 2026 (about 200 in July 2026). 29 of 32 correct in a recent test (about 91%). A benchmark of the instructions raised real escalations caught from 42% to 71%. Rewritten instructions caught 10 of 10 false alarms instead of 7, and kept 10 of 12 real escalations instead of 9.
- Tools: Python, Google Cloud Run, Firestore, Vertex AI (Gemini), pytest. First version: Zapier.

### Staff Chrome extension

Page: work/chrome-side-panel.html. Year: 2026. Role: built.

- A Chrome side panel with a calendar, customer lookup, a task with an Asana start/stop timer, and support tickets. Python backend on Google Cloud Run. Used by all staff. The task card reached everyone on 15 Oct 2026.
- He also built a Claude Code auto-timer, so the Asana timer follows his Claude Code sessions. He rolled it out to the whole team's Claude Code setup on 6 November.
- Results: 55 releases between 12 October and 13 November 2026. 218 of 218 automated tests passing.
- Tools: JavaScript (Chrome side panel), Python, Google Cloud Run, GitHub Actions, Playwright. The homepage has a demo with made-up data.

### Website moves and builds

Page: work/website-migrations.html. Years: 2025 to 2026. Role: built.

<!-- check: The homepage and resume describe the sites as moves "to a new site built from a client's existing pages". The project page lists two moves (Apr 2025, Jul 2026) and two new builds (Sep 2026, Nov 2026). The project page is more specific, so it is used here. -->

- Moved WordPress sites onto new hosting and built new sites where there was nothing to move. 4 websites went live: a company marketing site moved from cPanel to Cloudways (Apr 2025), a small business switch-over (Jul 2026), a new clinic brand site (Sep 2026) and a new site with a custom theme rebuilt from a client's HTML (Nov 2026). 2 clinic sites reached a private test copy, then the client stopped the project.
- Restored a backup of about 3.9 GB and 48,050 files by hand on one clinic site. On the new clinic brand switch-over, 2 of 12 DNS records changed and the other 10, email included, were left alone.
- Built a reusable AI tool for WordPress moves with 156 tests, replayed on paper against 5 past jobs. Named one of the engineers moving sites for the company's WordPress hosting beta after four practice moves.
- Tools: WordPress, WP-CLI, Cloudways, Cloudflare DNS, Claude Code.

### Support inbox add-ons

Page: work/intercom-integrations.html. Year: 2026. Role: built all three, from integration to launch.

- Two add-ons show billing (WHMCS) and project (Asana) details beside each Intercom chat. A third service writes each contact's email domain to a "Domain" field. He also wrote small custom PHP modules on the billing side.
- Results: a 10-person support team with no tab-switching. Near zero running cost on Cloud Run. The billing add-on has been live since Feb 2026.
- Tools: Node.js, Intercom, WHMCS, Asana, Google Cloud Run.

### Support email clean-up

Page: work/email-routing.html. Year: 2026. Role: built. Live since Nov 2026.

- Automated alerts were landing on support staff. Since 17 September, 634 script alerts had reached people and 591 had been cleared by hand. He tested sorting rules on 4 days of real email and rejected a blanket rule that would have wrongly tagged 51 real emails as spam. Live rules match exact senders only.
- Results: 99 to 37 emails reaching people in the same 4-day test. 51 real emails saved from a bad rule. 14 of 14 alerts routed right after go-live.
- Tools: Intercom workflows and API, Python scripts, Claude Code scheduled tasks.

### Automating my own admin

Page: work/automating-my-job.html. Year: 2026. Role: built, for his own work. In daily use since October 2026.

- Five automations: morning task check (drafts only), task wrap-up, daily time log, Friday status update, quarterly goal update. The time log measures active time from Claude Code session records and posts it to Asana.
- Results: 6,133 minutes logged automatically in 77 time entries, 2 Oct to 13 Nov 2026 (about 102 hours).
- Tools: Claude Code skills and scheduled tasks, Python (standard library only), Asana API, Gmail, Intercom.

### Booking app inside support chat

Page: work/booking-app.html. Year: 2026. Role: built it on his own, plus design notes and a run guide. Live since 30 Jul 2026.

- Customers book a support session inside the Intercom chat with live Calendly times, or from a booking page linked in email. He fixed a problem where Calendly returned empty time lists under bursts of calls.
- Results: 30 page loads at once now make 1 call to Calendly (30 to 1). 5 of 5 first real chats got the booking link right. At his last check, some requests that needed a person (in-person visit, "call me now") still got the link.
- Tools: Node.js, Intercom, Calendly, Google Cloud Run.

### Team working-hours report

Page: work/team-time-report.html. Year: 2026. Role: built the cleanup of overlapping, overnight and midnight time, and the inbox and pod filter. Live since Jun 2026.

- Reports each person's real working time per day from Intercom ticket activity. Overlaps counted once, sessions over 4 hours capped, sessions split at midnight.
- Results: 82 of 82 automated tests passing when it shipped (26 June 2026). 4 h cap on a single session.
- Tools: Next.js, TypeScript, Prisma, Intercom API, Google Cloud Run.

### Settings sync for AI coding tools

Page: work/claude-sync.html. Year: 2026 (built April 2026). Personal project. Not affiliated with Anthropic.

- A VS Code extension that keeps Claude Code set up the same on every computer, syncing through the user's own Google Drive. He moved it off a hosted database (Firebase Firestore) to remove the server and hosting bill. Designed for 50 or more people with no servers; that is a design goal, not run at that size.
- Results: 47 automated tests.
- Tools: TypeScript, VS Code extension, Google Drive API.

### Video downloader for Chrome

Page: work/video-downloader.html. Year: 2026 (built 14 October 2026). Personal project.

- A Chrome extension that saves streaming video (HLS, DASH, MP4, WebM) as one normal MP4 you can skip around in. The video-processing code is his own JavaScript, so it needs no other software. It will not download copy-protected (DRM) video and refuses to run on major streaming sites.
- Built with Claude Code and tested with automated tests and a tool that drives a real browser.
- Tools: JavaScript, Chrome extension (Manifest V3).

## Other work

- Billing platform upgrades
- Phone system move to Intercom and Twilio
- Invoice lookup for the AI support agent
- Automation suite for a manufacturing client
- Crew tracker for an aviation client
- AI document filing for a client
- Help articles for the AI support agent
- One-click Google Workspace audit reports
- Video library backup

## What the bot should say when it doesn't know

If the answer is not in this file, say so and point the visitor to Roland's email, rolandbonhuang@gmail.com.

# QA Audit Tool

A web app for call-centre quality audits: auditors score calls against a weighted parameter sheet, and agents see their own results.

**Live demo:** https://qa-audit-tool.onrender.com
_(Free hosting: if the app has been idle, the first load can take up to a minute.)_

## Why I built this

I have several years of call-centre experience across support, quality and team leadership, and I've seen how slow manual audit sheets are. I designed this simple audit form to make QA work faster and give agents clear feedback. It's my first full-stack project: an idea from my own work, built into a real, deployed app.

## Demo logins

| Username   | Role           | What they can do                                   |
| ---------- | -------------- | -------------------------------------------------- |
| `auditor1` | Auditor        | Score calls for any agent, view any agent's audits |
| `rama`     | Agent (EMP101) | View only their own audits                         |
| `shyama`   | Agent (EMP102) | View only their own audits                         |
| `sudhama`  | Agent (EMP103) | View only their own audits                         |

Password for all demo users: `demo@1234`. All data is dummy data.

## Features

- **Login with roles:** auditors and agents log in and see only what their role allows.
- **Select an agent:** the auditor picks the agent from a list loaded from the database.
- **Score a call:** the auditor marks each parameter as met or missed; the server calculates the score.
- **Areas of improvement:** every audit records AOI or remarks for the agent.
- **My Audits:** agents see their own scores by week, month or year, with auditor, date, call ID and AOI.

## How scoring works

Each parameter is met (yes) or missed (no). The score starts at 100, and each missed parameter subtracts its weight.

| Parameter          | Weight  |
| ------------------ | ------- |
| Greeting           | 10      |
| Acknowledgement    | 10      |
| Sentence formation | 5       |
| Empathy            | 10      |
| Fumbling           | 5       |
| Long pauses        | 5       |
| Dead air           | 5       |
| Resolution         | 40      |
| Closing            | 10      |
| **Total**          | **100** |

- **Fatal** or **ZTP** (zero tolerance, e.g. rude or sarcastic behaviour) sets the score to **0**.
- The score is always calculated on the server; a score sent by the browser is ignored.
- Periods are counted by **audit date**: week = last 7 days, month = since the 1st, year = since 1 January.

## Screenshots

![Audit form](docs/audit-form.png)
![My Audits](docs/my-audits.png)

## Tech stack

- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas, Mongoose
- **Auth:** bcryptjs (password hashing), JSON Web Tokens
- **Frontend:** HTML, CSS, JavaScript (fetch API)
- **Hosting:** Render

## API

| Method                | Route                                                 | Access                           |
| --------------------- | ----------------------------------------------------- | -------------------------------- |
| POST                  | `/login`                                              | Public                           |
| GET                   | `/agents`                                             | Auditor                          |
| POST / PATCH / DELETE | `/agents`, `/agents/:employeeId`                      | Auditor                          |
| POST                  | `/audits`                                             | Auditor                          |
| GET                   | `/audits`                                             | Auditor                          |
| GET                   | `/agents/:employeeId/audits?period=week\|month\|year` | Auditor, or the agent themselves |

## Run it locally

1. Clone the repo and install dependencies:

```
git clone https://github.com/arkahitlar/qa-audit-tool.git
cd qa-audit-tool
npm install
```

2. Copy `.env.example` to `.env` and fill in:
   - `MONGODB_URI`: your MongoDB connection string
   - `JWT_SECRET`: any long random string
3. Create the demo users: `node seed.js`
4. Start the server: `npm start`, then open http://localhost:3000

## Later (not in v1)

- Scoring forms per line of business (chat, call, email)
- Editing parameter weights in the app
- User sign-up and password reset
- Accept only allowed fields when saving an audit
- Return 400 (not 500) for validation errors
- Reports and charts for team leaders
- A React frontend

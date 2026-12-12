In the VS Code terminal, inside the qa-audit-tool folder:

git add .
git commit -m "Switch server to Express"
git push
git add . stages every changed file.
git commit -m "..." saves a snapshot with a message describing the change.
git push sends it to GitHub.

Test a module alone: node -e "console.log(require('./path'))

callId should be a String, not a Number. Real call IDs often have letters (CALL-2291) or leading zeros (00456). A Number would turn 00456 into 456 and reject the letters. Rule of thumb: if you never do maths on it, it's a string. Phone numbers, employee IDs and call IDs are all strings.

The fast way in VS Code (about 5 minutes for all of it):

Select one finished checkbox <div> (all 4 lines).
Press Shift + Option + ↓ to duplicate it below. Repeat until you have 9.
In each copy, change the three names. Double-click a word to select it, then press Cmd + D to also select the next identical word, and type once to replace both.

id="message " has a space at the end. getElementById("message") won't find it. That's the same exact-match rule as before. Remove the space.

Where Vercel wins: frontends, especially Next.js and React apps, are fast and on a global network, and there's no long sleep on the free tier. If you later rebuild the QA tool's frontend in React, a common setup is frontend on Vercel, API on Render.

Render's trade-off: the free tier sleeps after a period without visits, so the first load after that is slow. That's fine for a portfolio piece.

The interview answer, in one line: "It's a long-running Express server with a persistent MongoDB connection, so I chose a host built for always-on Node services rather than a serverless platform."

The seed script bootstraps the first users, since there's no public sign-up, and gives any environment the same reproducible demo data with one command.

The rule: never put secrets (passwords, private data) inside a token. IDs and roles are fine. That's another classic interview question.

One thing worth understanding, because it works for a reason you may not know: requireAuth and requireRole are defined at the bottom of the file but used at the top. That works because function declarations are hoisted: JavaScript reads them before running anything. If you'd written them as const requireAuth = (...) => {...}, the server would crash on startup with "Cannot access before initialization". That's another classic interview question.

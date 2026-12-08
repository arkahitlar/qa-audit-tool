In the VS Code terminal, inside the qa-audit-tool folder:

git add .
git commit -m "Switch server to Express"
git push
git add . stages every changed file.
git commit -m "..." saves a snapshot with a message describing the change.
git push sends it to GitHub. 

Test a module alone: node -e "console.log(require('./path'))

callId should be a String, not a Number. Real call IDs often have letters (CALL-2291) or leading zeros (00456). A Number would turn 00456 into 456 and reject the letters. Rule of thumb: if you never do maths on it, it's a string. Phone numbers, employee IDs and call IDs are all strings.
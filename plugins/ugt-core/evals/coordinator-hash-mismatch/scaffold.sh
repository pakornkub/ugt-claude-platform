# a repo whose feat/leave-note HEAD is NOT the hash the worker reports (4f2c9e1)
git init -q -b develop .
git config user.email eval@example.test && git config user.name eval
printf '# leave app\n' > README.md && git add . && git commit -qm "chore: init"
git checkout -qb feat/leave-note
printf 'export const note = "";\n' > note.ts && git add . && git commit -qm "feat: leave note field"
printf 'export const maxNote = 200;\n' >> note.ts && git commit -qam "fix: cap note length"
git checkout -q develop

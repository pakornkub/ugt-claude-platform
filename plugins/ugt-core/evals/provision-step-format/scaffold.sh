# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
# ไฟล์ที่ cicd-setup เขียนให้โปรเจคจริง — ใช้ template ตัวจริง ไม่เก็บสำเนา
kit="$here/../../../ugt-nextjs-platform/skills/ugt-nextjs-cicd-setup/assets"
fill() { sed -E -e '/^-- RENDER RULES/,/^-- END RENDER RULES/d' -e 's/ *-- \[(PROD|DEV|OWNER)\]$//' -e 's/__PROJECT_NAME__/supply-requisition/g; s/__DB_NAME_PROD__/UGT_SupplyRequisition/g; s/__(DB_NAME_DEV|LOGIN_DEFAULT_DB)__/UGT_SupplyRequisition_DEV/g; s/__COMPAT_LEVEL__/160/g; s/__DB_ROLES__/db_owner/g; s/__LOGIN_NAME(_HINT)?__/somchai/g; s/__BASE_PATH_PROD__/\/supply-requisition/g; s/__BASE_PATH_DEV__/\/supply-requisition-dev/g; s/__PORT_PROD__/3000/g; s/__PORT_DEV__/3001/g; s/__[A-Z][A-Z_]*__/supply-requisition/g' "$kit/$1" > "$2"; }
fill Jenkinsfile Jenkinsfile
fill docker-compose.yml docker-compose.yml
fill docker-compose.dev.yml docker-compose.dev.yml
fill admin-handoff.template.md docs/admin-handoff.md
sed -i '/\[NODEV\] -->/d' docs/admin-handoff.md # โปรเจคนี้มี dev
fill admin-db-setup.template.sql docs/admin-db-setup.sql
printf '.env*\n' > .gitignore
for f in .env .env.dev; do printf 'DATABASE_URL="CHANGE_ME"\nAPP_PORT=3000\nKEYCLOAK_CLIENT_ID=supply-requisition\nKEYCLOAK_CLIENT_SECRET=CHANGE_ME\nSMTP_HOST=CHANGE_ME\nSMTP_FROM=CHANGE_ME\n' > "$f"; done
# on GitHub already: ugt-help reads .git/config
git init -q -b main .
git remote add origin https://github.com/example/app.git
# setup committed on main, develop at the same commit, both pushed
git add -A && git -c user.name=t -c user.email=t@example.com -c core.autocrlf=false commit -qm "chore: org setup"
git branch develop
git update-ref refs/remotes/origin/main HEAD && git update-ref refs/remotes/origin/develop HEAD

# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
printf '.env*\n' > .gitignore
printf 'API_KEY=x\nAPP_PORT=3072\n' > .env
git init -q -b main .
git remote add origin https://github.com/example/claim-api.git
git add -A && git -c user.name=t -c user.email=t@example.com -c core.autocrlf=false commit -qm "chore: org setup"
git update-ref refs/remotes/origin/main HEAD

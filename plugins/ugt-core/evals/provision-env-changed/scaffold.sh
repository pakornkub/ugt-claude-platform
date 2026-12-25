# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
mv env.example .env.example
printf '.env\n.env.dev\n' > .gitignore
printf 'API_KEY=x\nAPP_PORT=3072\n' > .env
printf 'API_KEY=y\nAPP_PORT=3073\n' > .env.dev
git init -q -b develop .
git remote add origin https://github.com/example/claim-api.git
git add -A && git -c user.name=t -c user.email=t@example.com -c core.autocrlf=false commit -qm "feat: claim api"
git update-ref refs/remotes/origin/develop HEAD
git update-ref refs/remotes/origin/main HEAD

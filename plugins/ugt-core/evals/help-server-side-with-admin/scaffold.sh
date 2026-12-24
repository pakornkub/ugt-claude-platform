# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
# on GitHub already: ugt-help reads .git/config
git init -q -b main .
git remote add origin https://github.com/example/app.git
# setup committed on main, develop at the same commit, both pushed
git add -A && git -c user.name=t -c user.email=t@example.com -c core.autocrlf=false commit -qm "chore: org setup"
git branch develop
git update-ref refs/remotes/origin/main HEAD && git update-ref refs/remotes/origin/develop HEAD

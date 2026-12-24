# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
git init -q -b main .
git remote add origin https://github.com/example/app.git
g() { git -c user.name=t -c user.email=t@example.com -c core.autocrlf=false "$@"; }
# main and develop hold only the app before setup
g commit -q --allow-empty -m "feat: prototype"
git branch develop
git update-ref refs/remotes/origin/main HEAD && git update-ref refs/remotes/origin/develop HEAD
# setup is committed on its own branch, not merged yet
git switch -q -c chore/org-setup
cp -r "$here/fixture/." .
git add -A && g commit -qm "chore: org setup"

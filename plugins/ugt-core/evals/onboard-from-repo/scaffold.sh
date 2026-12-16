# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
# fixture keeps .env.local as dot-env.local so the repo never tracks a real .env.local (see .gitignore)
if [ -f dot-env.local ]; then mv dot-env.local .env.local; fi

# copy the case fixture/ into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/fixture/." .
# on GitHub already: ugt-help reads .git/config
git init -q -b main .
git remote add origin https://github.com/example/app.git

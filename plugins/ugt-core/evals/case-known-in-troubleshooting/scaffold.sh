# shares the case-missing-date fixture — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\//}")"
cp -r "$here/../case-missing-date/fixture/." .

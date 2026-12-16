# shared fixture: schema + rules live in decision-as-options — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/../decision-as-options/fixture/." .

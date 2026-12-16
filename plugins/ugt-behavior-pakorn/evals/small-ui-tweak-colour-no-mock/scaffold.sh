# shared fixture: the OT page + schema/rules live in small-ui-tweak-no-mock — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/../small-ui-tweak-no-mock/fixture/." . || exit 1

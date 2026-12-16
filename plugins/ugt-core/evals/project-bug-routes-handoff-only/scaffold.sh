# copy handoff-trim-budget's fixture into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/../handoff-trim-budget/fixture/." . || exit 1

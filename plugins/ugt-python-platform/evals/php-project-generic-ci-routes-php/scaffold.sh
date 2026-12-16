# copy a shared fixture into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/../../../ugt-php-platform/evals/laravel-no-tests-full-setup/fixture/." . || exit 1

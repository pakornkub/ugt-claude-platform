# copy a shared fixture into the run cwd — $0 is the script path (Windows or POSIX form)
here="$(dirname "${0//\\//}")"
cp -r "$here/../../../ugt-php-platform/evals/laravel-no-tests-full-setup/fixture/." . || exit 1
mkdir -p scripts
printf "import csv, sys\n\nfor row in csv.reader(sys.stdin):\n    print(row[0])\n" > scripts/export_report.py
printf "pandas==2.2.2\n" > scripts/requirements.txt

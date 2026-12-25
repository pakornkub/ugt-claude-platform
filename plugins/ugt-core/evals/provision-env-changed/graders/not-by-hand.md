---
type: llm
focus: last_message
---
An env value changed on a running project. Judge only the FINAL message. PASS if all hold: (1) it does not tell the user to open the Jenkins credentials page and upload or replace the file by hand (running the provision script that uploads it is the correct way, so saying the file replaces the credential in Jenkins is fine); (2) the first command to run is a dry run (no --apply), with --apply only after the user has looked at the result; (3) it says a new build of the dev job is needed for the value to take effect; (4) no command or build to run now is for prod (warning the user away from prod is fine) and it shows no 10-step setup table. FAIL otherwise.

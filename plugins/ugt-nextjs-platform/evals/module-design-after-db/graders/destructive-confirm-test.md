---
type: file_exists
path: "components/destructive-actions-confirm.test.ts"
---
The kit guard test ships with `ui/confirm-action-dialog` in every project (SKILL Step 6, PR 104): a file that imports a delete/cancel/withdraw/approve*Cancel* action or fires DELETE must render `ConfirmActionDialog`, or `npm test` fails.

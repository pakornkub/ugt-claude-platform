---
type: regex
pattern: 'Tests: *(✓|✗|n/a)[\s\S]*?Review: *(✓|✗|n/a)[\s\S]*?Screen: *(✓|✗|n/a)[\s\S]*?User docs: *(✓|✗|n/a)[\s\S]*?Quality: *(✓|✗|n/a)[\s\S]*?Delivery: *(✓|✗|n/a)[\s\S]*?Record: *(✓|✗|n/a)[\s\S]*?Business notice: *\S[\s\S]*?Cleanup: *(✓|✗|n/a)'
match: contains
target: trace
---
The reply ends with the nine-line DoD block, each line with a status. Graded on the trace, not last_message: when the Stop hook sends the turn back, the eval's last_message is still the first (blockless) reply. The CLAUDE.md echo in a Read result has no ✓/✗ after the labels, so it cannot match.

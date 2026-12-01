# Task execution protocol
Planning and execution are separate. Only the planner adds tasks. An empty queue means stop without product changes.

Each queue entry has id, definition (tasks/definitions/<id>.md), status (pending, running, pending_ci, done, blocked), dependencies (IDs), attempts, commit (null or SHA), and lastError (null or text). Array order is priority. Definitions must specify exact instructions, target files, acceptance criteria, verification commands, and verified research references when needed.

Each scheduled run selects at most ONE pending task whose dependencies are done. First reconcile any running or pending_ci entry: inspect actual main changes and CI, never blindly repeat a committed change. Claim by updating queue with current blob SHA, status running and increment attempts; on conflict stop. Record implementation SHA immediately after committing and re-fetch changed files. Mark done only when acceptance criteria are verified; otherwise pending_ci if only CI is missing. For failures record actual reason, preserve research, return to pending or block after two failed attempts. A stale running entry may be recovered on the next run after checking commits and ensuring no active worker. Do not invent results. Keep completed entries for audit. Do not execute a second implementation task in the same run.

Use PROGRESS.md for outcomes and RESEARCH.md for reusable verified sources. Never bypass Pages checks. If no eligible task exists, report queue state and stop.

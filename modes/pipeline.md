# Mode: pipeline -- Process pending URLs from the inbox

`data/pipeline.md` is the inbox. Each line: a URL with optional context.

## Steps

1. Read `data/pipeline.md`.
2. For each URL: run `auto-pipeline` mode.
3. After each: move the line from `pipeline.md` to `data/submissions.md` with the assigned report number.
4. Output a summary table: Org | Archetype | Score | Decision | File.
5. Ask: "Process [N] opportunities -- send all scoring 4.0+? Review one by one?"

Default cadence: batch of 10 max in one session, to stay within context budget.

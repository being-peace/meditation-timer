# Timer tests

Run the automated timer-logic tests from the repository root with:

```sh
node --test tests/*.test.js
```

The tests use Node's built-in test runner and need no installed dependencies.

## Manual browser checks

- Load `?60/4`; confirm four equal sections and three interval bells.
- Load `?60*^1|30m|1`; confirm 15, 30, and 15-minute sections.
- Add sections with the slider; confirm the page stays top-aligned, quick-duration buttons remain under the duration slider, Start stays above the editor table, and the editor is at the bottom.
- Confirm each relative input starts blank with placeholder `1`; blank inputs behave as weight one. Entering minutes clears the relative value and shows `---` in its place.
- Enter zero or explicit minutes above the sit total; confirm the error is readable and Start does not begin the timer.
- Press Enter while settings are visible; confirm it starts a valid session.
- Start a multi-section session, pause and resume, and confirm elapsed time is preserved.
- Simulate or wait through a background-tab wake that crosses multiple section boundaries; confirm all missed interval bells are played and the section statuses update.

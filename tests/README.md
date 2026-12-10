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
- Set a relative weight to `12`, change the section count, and confirm the value remains visible and the calculated duration still uses that weight.
- Confirm displayed non-integer durations and section weights round to one decimal place while integer displays have no decimal; calculations and generated URLs retain precision.
- Enter zero or explicit minutes above the sit total; confirm the error is readable and Start does not begin the timer.
- Press `Enter` to start, `+`/`-` to change the section count, `Left`/`Right` to change duration by one minute, and `Up`/`Down` to change it by ten minutes. Enter digits in a quick sequence to set a multi-digit duration; verify a leading `0` sets half a minute. Confirm shortcuts do not interfere with typing in fields.
- Start a multi-section session, pause and resume, and confirm elapsed time is preserved.
- Verify `Space` pauses and resumes both the beginning countdown and meditation, with the button label tracking the state; verify `Esc` aborts and returns to settings.
- On iPhone Safari, tap Start and verify the first beginning bell and subsequent interval and ending bells play without interruptions. Confirm a new bell cuts off any previous ring. Confirm the meditation action buttons stay on one row and their keyboard hints are hidden on mobile.
- Simulate or wait through a background-tab wake that crosses multiple section boundaries; confirm all missed interval bells are played and the section statuses update.

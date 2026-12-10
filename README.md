# Meditation Timer

Yet another meditation timer ... 

- browser-based, 
- with optional beginning and ending bells, 
- configurable interval bells, section lengths, 
- and probably the only one asking you to meditate with a flashing neon sign that says: "ENJOY." 😊

## Timer URLs

The timer settings are encoded in the query string:

- `?60/4` creates a 60-minute sit split into four equal sections (three interval bells).
- `?60*^1|1|1|1` is the same schedule, expressed as relative section weights.
- `?60*^1|30m|1` assigns 30 minutes to the middle section and divides the remaining 30 minutes equally between the others.
- `?60*^15m|30m|15m` explicitly sets all section lengths.

In the detailed form, values without `m` are relative weights; values ending in `m` are explicit minutes. Decimal values are supported. Explicit minutes cannot exceed the total, and if all sections are explicit they must add up to it. Relative sections share whatever time remains in proportion to their weights.

The section slider selects one to five sections. URL links can specify more than five. While meditating, the timer shows each section's length, interval-bell time, and whether it is past, current, or upcoming. Elapsed time is calculated from the meditation start time, so background-tab timer throttling does not shift bell times.

Displayed decimal values are rounded to one decimal place; whole numbers are shown without a decimal. Calculations and URL values retain their full precision.

## Keyboard shortcuts

While the settings are visible, press `Enter` to start, `+`/`-` to add or remove a section, `←`/`→` to subtract or add one minute, and `↑`/`↓` to add or subtract ten minutes. Digits set the duration; consecutive digits typed within one second append to the current number (`1`, `2`, `3` sets 123 minutes). A leading `0` sets half a minute. `Space` pauses or resumes both the beginning countdown and meditation; `Esc` aborts. Shortcuts are ignored while typing in form fields. A new bell interrupts any bell still ringing.

## Testing

Run the dependency-free timer logic tests with `node --test tests/*.test.js`. See [tests/README.md](tests/README.md) for manual browser checks.

const assert = require('node:assert/strict');
const test = require('node:test');
const {
    allocateSectionSeconds,
    applyDurationDigit,
    collectCrossedBells,
    formatDisplayNumber,
    getHotkeyAction,
    parseTimerURL,
    relativeInputValue,
    resizeSections,
    validateSections
} = require('../timer-logic.js');

test('parses equal sections, including counts beyond the slider range', () => {
    const timer = parseTimerURL('?60/8');

    assert.equal(timer.duration, 60);
    assert.equal(timer.sections.length, 8);
    assert.deepEqual(allocateSectionSeconds(3600, timer.sections), Array(8).fill(450));
});

test('parses weighted and explicit-minute section lengths', () => {
    const timer = parseTimerURL('?60*^1|30m|1');

    assert.deepEqual(timer.sections, [
        { relative: 1, minutes: null },
        { relative: null, minutes: 30 },
        { relative: 1, minutes: null }
    ]);
    assert.deepEqual(allocateSectionSeconds(3600, timer.sections), [900, 1800, 900]);
});

test('rejects malformed, zero, and unprefixed detailed URLs', () => {
    assert.equal(parseTimerURL('?60*1|2|1'), null);
    assert.equal(parseTimerURL('?60*^1|0m|1'), null);
    assert.equal(parseTimerURL('?60/0'), null);
    assert.equal(parseTimerURL('?not-a-timer'), null);
});

test('treats a blank relative field as weight one and rejects zero', () => {
    const blankRelative = [{ relative: null, minutes: null }];

    assert.equal(validateSections(60, blankRelative), '');
    assert.deepEqual(allocateSectionSeconds(60, blankRelative), [60]);
    assert.notEqual(validateSections(60, [{ relative: 0, minutes: null }]), '');
    assert.notEqual(validateSections(60, [{ relative: null, minutes: 0 }]), '');
});

test('validates explicit minutes against the total', () => {
    assert.equal(validateSections(3600, [
        { relative: null, minutes: 15 },
        { relative: null, minutes: 30 },
        { relative: null, minutes: 15 }
    ]), '');
    assert.notEqual(validateSections(3600, [
        { relative: null, minutes: 15 },
        { relative: null, minutes: 30 },
        { relative: null, minutes: 10 }
    ]), '');
    assert.notEqual(validateSections(3600, [
        { relative: 1, minutes: null },
        { relative: null, minutes: 60 }
    ]), '');
});

test('collects each bell crossed since the previous timer wake only once', () => {
    const sections = [15, 15, 15, 15];

    assert.deepEqual(collectCrossedBells(sections, 46, 0), {
        bellCount: 3,
        nextBellIndex: 3
    });
    assert.deepEqual(collectCrossedBells(sections, 46, 3), {
        bellCount: 0,
        nextBellIndex: 3
    });
});

test('preserves section settings when the active section count shrinks and grows', () => {
    const sections = [
        { relative: 1, minutes: null },
        { relative: null, minutes: 20 },
        { relative: 3, minutes: null },
        { relative: null, minutes: 10 },
        { relative: 5, minutes: null }
    ];

    resizeSections(sections, 1);
    resizeSections(sections, 5);

    assert.deepEqual(sections, [
        { relative: 1, minutes: null },
        { relative: null, minutes: 20 },
        { relative: 3, minutes: null },
        { relative: null, minutes: 10 },
        { relative: 5, minutes: null }
    ]);
});

test('displays saved non-default relative weights when section rows are rebuilt', () => {
    assert.equal(relativeInputValue({ relative: 1, minutes: null }), '');
    assert.equal(relativeInputValue({ relative: 12, minutes: null }), '12');
    assert.equal(relativeInputValue({ relative: 1.234, minutes: null }), '1.2');
    assert.equal(relativeInputValue({ relative: null, minutes: 20 }), '');
});

test('formats displayed numbers as integers or one decimal place', () => {
    assert.equal(formatDisplayNumber(12), '12');
    assert.equal(formatDisplayNumber(12.04), '12.0');
    assert.equal(formatDisplayNumber(12.05), '12.1');
    assert.equal(formatDisplayNumber(12.34), '12.3');
});

test('maps timer keyboard shortcuts to their expected actions', () => {
    assert.equal(getHotkeyAction('Enter'), 'start');
    assert.equal(getHotkeyAction('+'), 'add-section');
    assert.equal(getHotkeyAction('-'), 'remove-section');
    assert.equal(getHotkeyAction('ArrowRight'), 'increase-duration');
    assert.equal(getHotkeyAction('ArrowLeft'), 'decrease-duration');
    assert.equal(getHotkeyAction('ArrowUp'), 'increase-duration-10');
    assert.equal(getHotkeyAction('ArrowDown'), 'decrease-duration-10');
    assert.equal(getHotkeyAction('Escape'), 'abort');
    assert.equal(getHotkeyAction(' '), 'pause');
    assert.equal(getHotkeyAction('PageUp'), null);
    assert.equal(getHotkeyAction('PageDown'), null);
    assert.equal(getHotkeyAction('a'), null);
});

test('builds a duration from digits entered within one second', () => {
    assert.deepEqual(applyDurationDigit('1', '', 5000), { digits: '1', duration: 1 });
    assert.deepEqual(applyDurationDigit('2', '1', 500), { digits: '12', duration: 12 });
    assert.deepEqual(applyDurationDigit('3', '12', 1000), { digits: '3', duration: 3 });
});

test('uses half a minute for a leading zero and appends following digits', () => {
    assert.deepEqual(applyDurationDigit('0', '', 5000), { digits: '0', duration: 0.5 });
    assert.deepEqual(applyDurationDigit('5', '0', 500), { digits: '05', duration: 5 });
    assert.deepEqual(applyDurationDigit('0', '0', 500), { digits: '00', duration: 0.5 });
});

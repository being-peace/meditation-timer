(function (root, factory) {
    const timerLogic = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = timerLogic;
    } else {
        root.TimerLogic = timerLogic;
    }
}(globalThis, function () {
    function parseTimerURL(search) {
        if (!search || search === '?') return null;
        const value = new URLSearchParams(search).keys().next().value || '';
        const uniform = value.match(/^(\d+(?:\.\d+)?|\.\d+)\/(\d+)$/);
        if (uniform) {
            const minutes = Number(uniform[1]);
            const count = Number(uniform[2]);
            if (Number.isFinite(minutes) && minutes > 0 && Number.isSafeInteger(count) && count > 0) {
                return {
                    duration: minutes,
                    sections: Array.from({ length: count }, () => ({ relative: 1, minutes: null }))
                };
            }
        }

        const detailed = value.match(/^(\d+(?:\.\d+)?|\.\d+)\*\^(.+)$/);
        if (!detailed) return null;
        const minutes = Number(detailed[1]);
        const sections = detailed[2].split('|').map(token => {
            const match = token.match(/^(\d+(?:\.\d+)?|\.\d+)(m?)$/);
            if (!match || !Number.isFinite(Number(match[1])) || Number(match[1]) <= 0) return null;
            return match[2]
                ? { relative: null, minutes: Number(match[1]) }
                : { relative: Number(match[1]), minutes: null };
        });
        if (!Number.isFinite(minutes) || minutes <= 0 || sections.length === 0 || sections.some(section => section === null)) {
            return null;
        }
        return { duration: minutes, sections };
    }

    function allocateSectionSeconds(totalSeconds, sections) {
        const explicitSeconds = sections.reduce(
            (sum, section) => sum + (section.minutes === null ? 0 : section.minutes * 60),
            0
        );
        const relativeSections = sections.filter(section => section.minutes === null);
        const weightTotal = relativeSections.reduce((sum, section) => sum + (section.relative ?? 1), 0);
        const remainingSeconds = totalSeconds - explicitSeconds;
        return sections.map(section => section.minutes === null
            ? (weightTotal > 0 ? remainingSeconds * (section.relative ?? 1) / weightTotal : NaN)
            : section.minutes * 60
        );
    }

    function resizeSections(sections, count) {
        while (sections.length < count) sections.push({ relative: 1, minutes: null });
        return sections;
    }

    function relativeInputValue(section) {
        return section.minutes === null && section.relative !== null && section.relative !== 1
            ? formatDisplayNumber(section.relative)
            : '';
    }

    function formatDisplayNumber(value) {
        return Number.isInteger(value) ? String(value) : value.toFixed(1);
    }

    function getHotkeyAction(key) {
        if (key === 'Enter') return 'start';
        if (key === '+' || key === '=') return 'add-section';
        if (key === '-') return 'remove-section';
        if (key === 'ArrowRight') return 'increase-duration';
        if (key === 'ArrowLeft') return 'decrease-duration';
        if (key === 'ArrowUp') return 'increase-duration-10';
        if (key === 'ArrowDown') return 'decrease-duration-10';
        if (key === 'Escape') return 'abort';
        if (key === ' ') return 'pause';
        return null;
    }

    function applyDurationDigit(digit, previousDigits, elapsedMilliseconds) {
        const digits = elapsedMilliseconds >= 0 && elapsedMilliseconds < 1000
            ? previousDigits + digit
            : digit;
        const parsedDuration = Number(digits);
        return {
            digits,
            duration: parsedDuration === 0 ? 0.5 : parsedDuration
        };
    }

    function validateSections(totalSeconds, sections) {
        const explicitSeconds = sections.reduce(
            (sum, section) => sum + (section.minutes === null ? 0 : section.minutes * 60),
            0
        );
        const relativeSections = sections.filter(section => section.minutes === null);
        if (sections.length === 0) return 'At least one section is required.';
        if (sections.some(section =>
            section.minutes !== null
                ? !(Number.isFinite(section.minutes) && section.minutes > 0)
                : !(Number.isFinite(section.relative ?? 1) && (section.relative ?? 1) > 0)
        )) return 'Every section must have a positive relative weight or minute length.';
        if (!Number.isFinite(totalSeconds) || !Number.isFinite(explicitSeconds)) {
            return 'Section lengths must be finite numbers.';
        }
        if (!Number.isFinite(relativeSections.reduce((sum, section) => sum + (section.relative ?? 1), 0))) {
            return 'The sum of relative weights is too large.';
        }
        if (explicitSeconds > totalSeconds + 1e-7) return 'Section minutes cannot exceed the total sit length.';
        if (relativeSections.length && explicitSeconds >= totalSeconds - 1e-7) {
            return 'Relative sections need some of the total sit length.';
        }
        if (!relativeSections.length && Math.abs(explicitSeconds - totalSeconds) > 1e-7) {
            return 'Explicit section minutes must add up to the total sit length.';
        }
        return '';
    }

    function collectCrossedBells(sectionSeconds, elapsedSeconds, nextBellIndex) {
        let crossedCount = 0;
        let sectionEnd = 0;
        for (let index = 0; index < sectionSeconds.length - 1; index++) {
            sectionEnd += sectionSeconds[index];
            if (index >= nextBellIndex && elapsedSeconds >= sectionEnd) {
                crossedCount++;
                nextBellIndex = index + 1;
            }
        }
        return { bellCount: crossedCount, nextBellIndex };
    }

    return {
        allocateSectionSeconds,
        applyDurationDigit,
        collectCrossedBells,
        formatDisplayNumber,
        getHotkeyAction,
        parseTimerURL,
        relativeInputValue,
        resizeSections,
        validateSections
    };
}));

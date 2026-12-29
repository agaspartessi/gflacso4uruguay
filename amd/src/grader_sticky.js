// This file is part of Moodle - http://moodle.org/
// GNU GPL v3 or later: http://www.gnu.org/copyleft/gpl.html

/**
 * Measure grader header rows; positioning and scrolling remain in SCSS.
 *
 * @module theme_gflacso4uruguay/grader_sticky
 * @copyright 2026 FLACSO Uruguay
 * @license http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
define([], function() {
    'use strict';

    const init = function() {
        if (!document.body.classList.contains('path-grade-report-grader')) {
            return;
        }
        const container = document.querySelector('.gradeparent');
        if (!container || container.dataset.uyGraderSticky) {
            return;
        }
        container.dataset.uyGraderSticky = 'true';
        const navbar = document.querySelector('.navbar.fixed-top');
        const footer = document.querySelector('.stickyfooter');
        let frame = 0;
        let observedRows = [];

        const update = function() {
            frame = 0;
            const table = container.querySelector('.gradereport-grader-table');
            const rows = table ? Array.from(table.rows) : [];
            const headingIndex = rows.findIndex(row => row.classList.contains('heading'));
            if (headingIndex < 0) {
                container.classList.remove('uy-grader-sticky');
                return;
            }
            // Moodle calls these heading_name_row, but some versions output class="".
            // Take all category levels preceding the activity headings, with no depth limit.
            const headers = rows.slice(0, headingIndex + 1);
            let offset = 0;
            const measurements = headers.map(row => {
                const top = offset;
                offset += row.getBoundingClientRect().height;
                return {row: row, top: top};
            });
            measurements.forEach(({row, top}, index) => {
                row.classList.add('uy-grader-heading');
                row.style.setProperty('--uy-grader-row-top', top + 'px');
                row.style.setProperty('--uy-grader-row-layer', String(5 + headers.length - index));
            });
            container.style.setProperty('--uy-grader-headers-height', offset + 'px');
            container.style.setProperty('--uy-grader-navbar-height',
                (navbar ? navbar.getBoundingClientRect().height : 0) + 'px');
            container.style.setProperty('--uy-grader-footer-height',
                (footer ? footer.getBoundingClientRect().height : 0) + 'px');
            container.classList.add('uy-grader-sticky');
            // Make the scroll region keyboard reachable without touching input tab order.
            if (!container.hasAttribute('tabindex')) {
                container.setAttribute('tabindex', '0');
            }
            if (resizeObserver) {
                observedRows.filter(row => !headers.includes(row)).forEach(row => resizeObserver.unobserve(row));
                headers.filter(row => !observedRows.includes(row)).forEach(row => resizeObserver.observe(row));
            }
            observedRows = headers;
        };
        const schedule = function() {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };
        const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
        if (resizeObserver) {
            resizeObserver.observe(container);
            [navbar, footer].filter(Boolean).forEach(element => resizeObserver.observe(element));
        }
        // Grader edits can replace cells/rows. Ignore our own style/class attribute writes.
        new MutationObserver(schedule).observe(container, {childList: true, subtree: true});
        window.addEventListener('resize', schedule);
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(schedule);
        }
        update();
    };

    return {init: init};
});

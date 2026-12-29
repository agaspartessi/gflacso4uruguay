// Run: node tools/check_grader_sticky.cjs
// Exercise real AMD source with synthetic DOM geometry; not a browser/SCSS test.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'amd/src/grader_sticky.js'), 'utf8');
const built = fs.readFileSync(path.join(root, 'amd/build/grader_sticky.min.js'), 'utf8');
assert.equal(built, source.replace('define([],', 'define("theme_gflacso4uruguay/grader_sticky", [],'));

function element(classes = [], height = 0) {
    const names = new Set(classes);
    const properties = new Map();
    const attributes = new Map();
    return {
        height, dataset: {},
        classList: {contains: n => names.has(n), add: n => names.add(n), remove: n => names.delete(n)},
        style: {setProperty: (n, v) => properties.set(n, v)},
        get: n => properties.get(n),
        getBoundingClientRect() { return {height: this.height}; },
        hasAttribute: n => attributes.has(n), setAttribute: (n, v) => attributes.set(n, v),
    };
}

function fixture(depth, active = true) {
    const rows = Array.from({length: depth}, (_, i) => element(i % 2 ? ['heading_name_row'] : [], 31.25 + i));
    rows.push(element(['heading'], 82.5), element(['userrow'], 90));
    const table = {rows};
    const container = element();
    container.querySelector = () => table;
    const navbar = element([], 62);
    const footer = element([], 70);
    let module, resize, mutation, pending;
    const context = {
        document: {
            body: element(active ? ['path-grade-report-grader'] : []),
            querySelector: s => ({'.gradeparent': container, '.navbar.fixed-top': navbar, '.stickyfooter': footer})[s],
        },
        window: {requestAnimationFrame: callback => { pending = callback; return 1; }, addEventListener() {}},
        ResizeObserver: class { constructor(callback) { resize = callback; } observe() {} unobserve() {} },
        MutationObserver: class { constructor(callback) { mutation = callback; } observe() {} },
        define: (...args) => { module = args.at(-1)(); },
    };
    vm.runInNewContext(source, context);
    module.init();
    return {table, container, navbar, footer, module, resize: () => resize(), mutation: () => mutation(),
        flush: () => { const callback = pending; pending = null; callback(); }};
}

for (const depth of [0, 1, 2, 5, 20]) {
    const f = fixture(depth);
    let offset = 0;
    for (const row of f.table.rows.slice(0, -1)) {
        assert.equal(row.get('--uy-grader-row-top'), offset + 'px');
        assert.ok(row.classList.contains('uy-grader-heading'));
        offset += row.height;
    }
    assert.equal(f.container.get('--uy-grader-headers-height'), offset + 'px');
    assert.ok(!f.table.rows.at(-1).classList.contains('uy-grader-heading'));
    assert.ok(f.container.hasAttribute('tabindex'));
    // Wrapping, zoom or editing changes real row heights; offsets must follow.
    f.table.rows[0].height += 47.5;
    f.navbar.height = 80;
    f.resize(); f.flush();
    assert.equal(f.container.get('--uy-grader-headers-height'), (offset + 47.5) + 'px');
    assert.equal(f.container.get('--uy-grader-navbar-height'), '80px');
    // Replacement/addition of category rows must not require a page/course-specific rule.
    f.table.rows.unshift(element(['heading_name_row'], 28));
    f.mutation(); f.flush();
    assert.equal(f.table.rows[1].get('--uy-grader-row-top'), '28px');
    f.module.init(); // Idempotent.
}
assert.ok(!fixture(2, false).container.classList.contains('uy-grader-sticky'));
console.log('PASS: 0/1/2/5/20 category levels, fractional heights, resizing, row replacement, idempotence and page scope.');

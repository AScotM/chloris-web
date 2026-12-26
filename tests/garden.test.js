/* Chloris Web — SPDX-License-Identifier: GPL-3.0-or-later */
const test = require("node:test");
const assert = require("node:assert/strict");
const { WIDTH, HEIGHT, BATCH_SIZE, INTERVAL_MS, createGarden, Growth, Scheduler } = require("../assets/garden.js");

function fakeClock() {
    let next = 0;
    const pending = new Map();
    return {
        pending,
        setTimeout(callback, delay) {
            assert.equal(delay, INTERVAL_MS);
            pending.set(++next, callback);
            return next;
        },
        clearTimeout(id) { pending.delete(id); },
        tick() {
            const entry = pending.entries().next().value;
            if (!entry) return false;
            const [id, callback] = entry;
            pending.delete(id);
            callback();
            return true;
        }
    };
}

test("same seed creates the same finite drawing plan", () => {
    assert.deepEqual(createGarden(42), createGarden(42));
    assert.notDeepEqual(createGarden(42), createGarden(43));
});

test("geometry and operation order are finite and bounded", () => {
    const operations = createGarden(2026);
    assert.ok(operations.length < 3000);
    for (let i = 0; i < operations.length; i++) {
        const op = operations[i];
        assert.ok(Number.isFinite(op.time));
        if (i > 0) assert.ok(op.time >= operations[i - 1].time);
        if (op.type === "stem") {
            assert.ok([op.x1, op.y1, op.x2, op.y2, op.width].every(Number.isFinite));
        } else {
            assert.ok([op.x, op.y, op.angle, op.radius].every(Number.isFinite));
        }
    }
    assert.equal(WIDTH * HEIGHT, 500000);
});

test("growth draws each operation exactly once and then stops", () => {
    const operations = createGarden(7);
    const growth = new Growth(operations);
    const seen = [];
    while (!growth.complete) {
        const count = growth.step(op => seen.push(op));
        assert.ok(count > 0 && count <= BATCH_SIZE);
    }
    assert.deepEqual(seen, operations);
    assert.equal(growth.step(() => assert.fail("Unexpected draw")), 0);
});

test("scheduler pauses, resumes, and has no mature timer", () => {
    const operations = createGarden(19);
    const growth = new Growth(operations);
    const clock = fakeClock();
    let draws = 0, finished = 0;
    const scheduler = new Scheduler(growth, () => draws++, () => finished++, clock);
    scheduler.resume();
    scheduler.resume();
    assert.equal(clock.pending.size, 1);
    clock.tick();
    assert.equal(draws, BATCH_SIZE);
    scheduler.pause();
    assert.equal(clock.pending.size, 0);
    assert.equal(clock.tick(), false);
    scheduler.resume();
    while (clock.tick()) assert.ok(clock.pending.size <= 1);
    assert.equal(draws, operations.length);
    assert.equal(finished, 1);
    scheduler.resume();
    assert.equal(clock.pending.size, 0);
});

/* Chloris Web — SPDX-License-Identifier: GPL-3.0-or-later
 * The entire garden is a finite list of incremental drawing operations.
 * No per-frame geometry, particles, ecosystem simulation or animation loops.
 */
(function (root) {
    "use strict";

    const WIDTH = 1000;
    const HEIGHT = 500;
    const GROUND = 420;
    const INTERVAL_MS = 200;
    const BATCH_SIZE = 4;
    const PLANTS = 11;
    const MAX_DEPTH = 5;

    function randomGenerator(seed) {
        let state = seed >>> 0;
        return function () {
            state = (state + 0x6D2B79F5) >>> 0;
            let value = state;
            value = Math.imul(value ^ (value >>> 15), value | 1);
            value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
            return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
        };
    }

    function createGarden(seed) {
        const rng = randomGenerator(seed);
        const operations = [];
        const stems = ["#6e966b", "#87ad74", "#557d60", "#a0b982"];
        const foliage = ["#a9cf83", "#759e68", "#c1dba0", "#8db775"];

        for (let plant = 0; plant < PLANTS; plant++) {
            const x = (plant + 0.5 + (rng() - 0.5) * 0.5) * WIDTH / PLANTS;
            const size = 68 + rng() * 67;
            const stem = stems[plant % stems.length];
            const leaf = foliage[plant % foliage.length];
            const spread = 0.42 + rng() * 0.50;
            const offset = rng() * 0.8;
            const initialAngle = (rng() - 0.5) * 0.28;

            function branch(x1, y1, angle, length, depth, width, time) {
                const x2 = x1 + Math.sin(angle) * length;
                const y2 = y1 - Math.cos(angle) * length;
                // Split long stems into three strokes so growth is visible.
                const segments = depth < 2 ? 3 : 1;
                for (let i = 0; i < segments; i++) {
                    const a = i / segments;
                    const b = (i + 1) / segments;
                    operations.push({
                        type: "stem", time: time + a * 0.8, color: stem, width,
                        x1: x1 + (x2 - x1) * a, y1: y1 + (y2 - y1) * a,
                        x2: x1 + (x2 - x1) * b, y2: y1 + (y2 - y1) * b
                    });
                }

                if (depth >= MAX_DEPTH) {
                    // A tiny pair of leaves; no expensive shadows or particles.
                    for (const sign of [-1, 1]) {
                        operations.push({
                            type: "leaf", time: time + 0.9 + rng() * 0.15,
                            x: x2 + sign * (1.7 + rng() * 2.5), y: y2 - rng() * 4,
                            angle: angle + sign * 0.65, radius: 1.6 + rng() * 2,
                            color: leaf
                        });
                    }
                    return;
                }

                const nextTime = time + 1.05 + rng() * 0.35;
                const nextLength = length * (0.63 + rng() * 0.12);
                branch(x2, y2, angle + (rng() - 0.5) * 0.22, nextLength,
                    depth + 1, width * 0.72, nextTime);
                const side = rng() < 0.5 ? -1 : 1;
                branch(x2, y2, angle + side * (spread + rng() * 0.20),
                    nextLength * 0.84, depth + 1, width * 0.64, nextTime + 0.18);
                if (depth === 0) {
                    branch(x2, y2, angle - side * spread, nextLength * 0.77,
                        depth + 1, width * 0.60, nextTime + 0.3);
                }
            }

            branch(x, GROUND, initialAngle, size, 0, 2.1, offset);
        }

        // Every parent precedes its children; the sorted stream interleaves plants.
        return operations.sort((a, b) => a.time - b.time);
    }

    class Growth {
        constructor(operations) {
            this.operations = operations;
            this.position = 0;
        }
        get complete() { return this.position >= this.operations.length; }
        step(draw) {
            let count = 0;
            while (!this.complete && count < BATCH_SIZE) {
                draw(this.operations[this.position++]);
                count++;
            }
            return count;
        }
    }

    // One scheduled callback at a time; no timer while hidden, paused or mature.
    class Scheduler {
        constructor(growth, draw, onComplete, clock = globalThis) {
            this.growth = growth;
            this.draw = draw;
            this.onComplete = onComplete;
            this.clock = clock;
            this.timer = null;
        }
        resume() {
            if (this.timer !== null || this.growth.complete) return;
            this.timer = this.clock.setTimeout(() => {
                this.timer = null;
                this.growth.step(this.draw);
                if (this.growth.complete) this.onComplete();
                else this.resume();
            }, INTERVAL_MS);
        }
        pause() {
            if (this.timer !== null) {
                this.clock.clearTimeout(this.timer);
                this.timer = null;
            }
        }
    }

    const api = { WIDTH, HEIGHT, GROUND, INTERVAL_MS, BATCH_SIZE, PLANTS,
        createGarden, Growth, Scheduler };
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    else root.Chloris = api;
})(typeof globalThis !== "undefined" ? globalThis : this);

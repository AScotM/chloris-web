/* Chloris Web — SPDX-License-Identifier: GPL-3.0-or-later */
(function (root) {
    "use strict";

    function start(seed) {
        const { WIDTH, HEIGHT, GROUND, createGarden, Growth, Scheduler } = Chloris;
        const canvas = document.getElementById("garden");
        const ctx = canvas.getContext("2d", { alpha: false });
        const status = document.getElementById("status");
        const pause = document.getElementById("pause");
        const fullscreen = document.getElementById("fullscreen");
        const panel = document.querySelector(".garden");

        // A fixed 0.5 megapixel backing store, regardless of DPR or fullscreen.
        // CSS handles display scaling, so resizing does not redraw the garden.
        const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
        sky.addColorStop(0, "#0b1510");
        sky.addColorStop(1, "#203628");
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, WIDTH, GROUND);
        ctx.fillStyle = "#0b150f";
        ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
        ctx.strokeStyle = "#46664d";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, GROUND + 0.5);
        ctx.lineTo(WIDTH, GROUND + 0.5);
        ctx.stroke();
        ctx.lineCap = "round";

        function draw(operation) {
            if (operation.type === "stem") {
                ctx.strokeStyle = operation.color;
                ctx.lineWidth = Math.max(0.55, operation.width);
                ctx.beginPath();
                ctx.moveTo(operation.x1, operation.y1);
                ctx.lineTo(operation.x2, operation.y2);
                ctx.stroke();
            } else {
                ctx.fillStyle = operation.color;
                ctx.beginPath();
                ctx.ellipse(operation.x, operation.y, operation.radius * 0.55,
                    operation.radius * 1.3, operation.angle, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        const growth = new Growth(createGarden(seed));
        const scheduler = new Scheduler(growth, draw, () => {
            status.textContent = "Garden mature";
            pause.hidden = true;
        });

        let userPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        function update() {
            if (growth.complete) return;
            if (userPaused || document.hidden) scheduler.pause();
            else scheduler.resume();
            pause.textContent = userPaused ? "Resume" : "Pause";
            status.textContent = userPaused ? "Paused" : "Growing";
        }
        pause.addEventListener("click", () => {
            userPaused = !userPaused;
            update();
        });
        document.addEventListener("visibilitychange", update);
        window.addEventListener("pagehide", () => scheduler.pause());
        window.addEventListener("pageshow", update);
        if (!document.fullscreenEnabled) fullscreen.hidden = true;
        fullscreen.addEventListener("click", async () => {
            try {
                if (document.fullscreenElement) await document.exitFullscreen();
                else await panel.requestFullscreen();
            } catch {
                fullscreen.hidden = true;
            }
        });
        document.addEventListener("fullscreenchange", () => {
            fullscreen.textContent = document.fullscreenElement ? "Exit fullscreen" : "Fullscreen";
        });
        update();
    }

    root.ChlorisApp = { start };
})(globalThis);

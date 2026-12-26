# Chloris — Web Edition 2.0.0

A quiet, low-power procedural garden.

Chloris grows a finite set of eleven seeded plants on a dark emerald canvas.
Slowly watch the stems branch and leaves appear. When the garden matures,
the drawing stays on the screen and all application animation timers stop.

## Changes from 1.0

- No continuous ecosystem simulation, wind, particles, seasons, soil or metrics.
- One fixed-resolution Canvas 2D surface (1000 × 500 pixels).
- Paint the background once, then add a maximum of four new strokes every 200 ms.
- No full-canvas repaint, animation frame loop, resize redraw, or high-DPI backing store.
- Growth automatically suspends in a hidden browser tab or when paused.
- Mature gardens perform no further application drawing.
- Manual restart, new seed and fullscreen.
- PHP entry point, responsive local Bootstrap CSS, and no external network requests.

The plant-growth sequence is procedural art rather than a biological simulation.
A typical garden takes roughly two minutes to develop; timer delays and pauses
can extend that time. The previous edition's palettes and ecosystems are not
included in this deliberately simplified release.

## Requirements

PHP 8.0+, Apache with PHP-FPM (or PHP's development server), and a modern
JavaScript-enabled browser with Canvas 2D. No database or package manager
is needed.

## Deploy on Fedora (Apache / PHP-FPM)

If not already installed:

```bash
sudo dnf install httpd php-fpm php-cli
sudo systemctl enable --now httpd php-fpm
```

From the extracted directory, deploy to a new path for a side-by-side test:

```bash
sudo install -d -m 0755 /var/www/html/chloris-lite
sudo cp -r index.php assets /var/www/html/chloris-lite/
sudo restorecon -RFv /var/www/html/chloris-lite
```

Open `http://SERVER_ADDRESS/chloris-lite/`. A repeatable garden can be
opened at `http://SERVER_ADDRESS/chloris-lite/?seed=42`.
No write access to the document root is needed. No SELinux exceptions.

For local testing:

```bash
php -S 127.0.0.1:8080
```

Use the development server for local testing only.

## Tests

```bash
node --test tests/garden.test.js
node --check assets/garden.js
node --check assets/app.js
php -l index.php
```

The automated model tests verify seeded repeatability, finite geometry, the
bounded drawing batch, one pending timer at most, pause/resume and complete
timer shutdown after maturity.

## Resource comparison

This is a count of plant drawing primitives derived from the two
implementations, not a CPU, GPU, power or temperature measurement.

For seed 42 with the default initial population in each release:

| Metric | Version 1.0 | Version 2.0 |
| --- | ---: | ---: |
| Plants | 13 initially | 11 |
| Plant draw operations per mature frame | 10,132 | No repaint |
| Nominal plant draw operations per second | 303,960 at 30 FPS | At most 20 while growing |
| Operations after growth finishes | Continuous redraw | 0 application draws/s |
| Canvas backing size | Viewport size × up to 2 DPR | Fixed 500,000 pixels |

The old count assumes all branches and leaves are fully visible;
actual frame rates, plant counts and work vary. The comparison excludes
background, root and particle drawing in the previous edition.
A drawing operation is not a unit of CPU time. Browser composition and
display refresh still occur.

To compare on a ThinkPad, close other busy browser tabs and keep the same
display size, power profile, brightness and background workload. Run the
following on the host running the browser (not the PHP server):

```bash
watch -n 2 sensors
```

In a second terminal:

```bash
top
```

Observe browser CPU and temperatures at idle, then with the old garden
and new garden separately. Let temperatures settle between trials.
After the new garden matures, compare its CPU load against an idle tab.
Firefox's `about:processes` is also useful for identifying tab workloads.

## License

GNU GPLv3 or later. Separately licensed Bootstrap 5.3.8 CSS is included
with its MIT license.

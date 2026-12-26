<?php
declare(strict_types=1);
// Chloris Web — SPDX-License-Identifier: GPL-3.0-or-later
$input = $_GET['seed'] ?? null;
$seed = is_string($input) ? filter_var($input, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1, 'max_range' => 2147483647]
]) : false;
$seed = $seed === false ? random_int(1, 2147483647) : $seed;
?>
<!doctype html>
<html lang="en" data-bs-theme="dark">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Chloris — a quiet procedural garden.">
    <title>Chloris</title>
    <link rel="stylesheet" href="assets/vendor/bootstrap/bootstrap.min.css">
    <link rel="stylesheet" href="assets/style.css">
</head>
<body>
<main class="container-fluid py-3 px-3 px-md-4">
    <header class="d-flex align-items-center justify-content-between gap-3 mb-3">
        <h1 class="m-0">Chloris<span>.</span></h1>
        <div class="text-end small-label">Web edition / 2.0</div>
    </header>
    <section class="garden" aria-label="Procedural botanical garden">
        <canvas id="garden" width="1000" height="500" aria-label="Slowly growing emerald plants">
            Your browser needs Canvas support.
        </canvas>
        <div class="garden-controls d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div class="small-label" id="status" role="status">Growing</div>
            <div class="d-flex flex-wrap gap-2 align-items-center">
                <button id="pause" class="btn btn-sm btn-outline-secondary" type="button">Pause</button>
                <a class="btn btn-sm btn-outline-secondary" href="?seed=<?= $seed ?>">Restart</a>
                <a class="btn btn-sm btn-outline-secondary" href="index.php">New garden</a>
                <button id="fullscreen" class="btn btn-sm btn-outline-secondary" type="button">Fullscreen</button>
            </div>
        </div>
    </section>
    <footer class="d-flex justify-content-between flex-wrap gap-2 mt-3 small-label">
        <span>Seed <?= $seed ?></span><span>GPLv3</span>
    </footer>
</main>
<script src="assets/garden.js"></script>
<script src="assets/app.js"></script>
<script>
    ChlorisApp.start(<?= $seed ?>);
</script>
</body>
</html>

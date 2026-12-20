<?php

declare(strict_types=1);
require_once __DIR__ . '/config/env.php';
require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/cors.php';
require_once __DIR__ . '/middleware/RateLimit.php';
foreach (['Auth', 'Stats', 'Rooms', 'Queue', 'Matches'] as $m) require_once __DIR__ . "/models/$m.php";
function out(array $d, int $code = 200): never
{
    http_response_code($code);
    header('Content-Type: application/json');
    echo json_encode($d);
    exit;
}
function body(): array
{
    static $b;
    return $b ??= (json_decode(file_get_contents('php://input') ?: '{}', true) ?: []);
}
function must(string $m): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $m) out(['error' => 'Method not allowed'], 405);
}
function limit(string $action, int $max, int $win): void
{
    if (!RateLimit::check($action . '|' . ($_SERVER['REMOTE_ADDR'] ?? '?'), $max, $win)) out(['error' => 'Too many requests. Please wait a moment.'], 429);
}
function loadout(): array
{
    $l = Rooms::validLoadout(body()['loadout'] ?? null);
    if (!$l) out(['error' => 'Invalid loadout.'], 422);
    return $l;
}
cors();
set_exception_handler(function (Throwable $e) {

    out(['error' => 'Server error.'], 500);
});

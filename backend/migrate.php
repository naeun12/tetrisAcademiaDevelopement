<?php
// php migrate.php : applies migrations/*.sql in order.
require __DIR__ . '/config/env.php';
require __DIR__ . '/config/database.php';
foreach (glob(__DIR__ . '/migrations/*.sql') as $f) {
    foreach (array_filter(array_map('trim', explode(";\n", file_get_contents($f)))) as $sql) db()->exec($sql);
    echo 'applied ' . basename($f) . "\n";
}

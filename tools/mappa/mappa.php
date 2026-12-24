<?php
// La mappa di Ste e Gnagno: the map software of the Gallarate chapter, and it really runs.
// It reads strade.geojson (OpenStreetMap roads, opens in QGIS too), snaps the crossings of the
// chapter to the road network, finds the road between them with Dijkstra and writes
//   js/data/mappa.js         the map traced on the PC inside the game
//   tools/mappa/percorsi.geojson   crossings and routes, to be opened in QGIS over strade.geojson
// usage: php tools/mappa/mappa.php

const BOX = [8.735, 45.6225, 8.825, 45.6635];   // lon min, lat min, lon max, lat max
const W = 2000;                                 // map width in game units; the height follows
const CLASSES = ['motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'pedestrian', 'rail'];

// crossings: id => [lon, lat, label, kind]; kind: start, survey point (only once planted in the game), goal
const NODES = [
  'officina'    => [8.79224, 45.66253, 'Officina di Vero', 'start'],
  'mornera'     => [8.78243, 45.65900, '', ''],
  'cotonificio' => [8.78270, 45.65404, 'Cotonificio', 'punto'],
  'piazza'      => [8.79944, 45.65246, 'Piazza', 'punto'],
  'est'         => [8.80817, 45.65038, '', ''],
  'raccordo'    => [8.78648, 45.64397, '', ''],
  'svincolo'    => [8.79314, 45.64346, '', ''],
  'cavalcavia'  => [8.77325, 45.64239, '', ''],
  'ponte'       => [8.76785, 45.64220, '', ''],
  'ovest'       => [8.76587, 45.65322, '', ''],
  'brughiera'   => [8.76380, 45.63276, 'Brughiera', 'punto'],
  'campi'       => [8.76272, 45.63049, '', ''],
  'verghera'    => [8.79152, 45.63748, '', ''],
  'cascina'     => [8.79800, 45.63339, '', ''],
  'bivio'       => [8.78135, 45.62942, '', ''],
  'samarate'    => [8.78027, 45.62678, 'Samarate', 'goal'],
];
const EDGES = [
  ['officina', 'mornera'], ['officina', 'piazza'], ['mornera', 'cotonificio'], ['cotonificio', 'ovest'], ['cotonificio', 'raccordo'],
  ['cotonificio', 'piazza'], ['piazza', 'svincolo'], ['piazza', 'est'], ['raccordo', 'svincolo'], ['raccordo', 'cavalcavia'],
  ['svincolo', 'verghera'], ['ponte', 'ovest'], ['ponte', 'brughiera'], ['brughiera', 'campi'],
  ['campi', 'bivio'], ['verghera', 'bivio'], ['verghera', 'cascina'], ['bivio', 'samarate'],
];

$root = dirname(__DIR__, 2);
$strade = json_decode(file_get_contents(__DIR__ . '/strade.geojson'), true, 512, JSON_THROW_ON_ERROR)['features'];

// metres on a local plane: enough for a map eight kilometres wide
$cos = cos(deg2rad((BOX[1] + BOX[3]) / 2));
$xy = fn(array $p): array => [($p[0] - BOX[0]) * 111320 * $cos, (BOX[3] - $p[1]) * 110574];
[$mx, $my] = $xy([BOX[2], BOX[1]]);
$k = W / $mx; $H = (int) round($my * $k);
$dist = fn(array $a, array $b): float => hypot($a[0] - $b[0], $a[1] - $b[1]);

// ---- the road network: every vertex is a node, crossings share their coordinates ----
$pos = []; $net = [];
$COST = ['motorway' => 50, 'trunk' => 3, 'primary' => 1, 'secondary' => 1, 'tertiary' => 1.05, 'unclassified' => 1.4, 'residential' => 1.8];
foreach ($strade as $s) {
  $cost = $COST[$s['properties']['class']] ?? null;
  if ($cost === null) continue;
  $prev = null;
  foreach ($s['geometry']['coordinates'] as $c) {
    $id = sprintf('%.6f,%.6f', $c[0], $c[1]);
    $pos[$id] ??= $xy($c);
    if ($prev !== null && $prev !== $id) {
      $d = $dist($pos[$prev], $pos[$id]) * $cost;
      $net[$prev][$id] = min($d, $net[$prev][$id] ?? INF);
      $net[$id][$prev] = min($d, $net[$id][$prev] ?? INF);
    }
    $prev = $id;
  }
}

function dijkstra(array $net, string $from, string $to): array {
  $best = [$from => 0.0]; $prev = []; $done = [];
  $q = new SplPriorityQueue(); $q->insert($from, 0);
  while (!$q->isEmpty()) {
    $u = $q->extract();
    if (isset($done[$u])) continue;
    $done[$u] = true;
    if ($u === $to) break;
    foreach ($net[$u] as $v => $d) {
      $n = $best[$u] + $d;
      if ($n < ($best[$v] ?? INF)) { $best[$v] = $n; $prev[$v] = $u; $q->insert($v, -$n); }
    }
  }
  if (!isset($best[$to])) throw new RuntimeException("no road from $from to $to");
  for ($path = [$to]; $path[0] !== $from;) array_unshift($path, $prev[$path[0]]);
  return $path;
}

// Douglas-Peucker: drops the vertices nobody would see
function simplify(array $pts, float $tol): array {
  $n = count($pts);
  if ($n < 3) return $pts;
  [$ax, $ay] = $pts[0]; [$bx, $by] = $pts[$n - 1];
  $len = hypot($bx - $ax, $by - $ay); $far = 0; $at = 0;
  for ($i = 1; $i < $n - 1; $i++) {
    [$x, $y] = $pts[$i];
    $d = $len > 0 ? abs(($bx - $ax) * ($ay - $y) - ($ax - $x) * ($by - $ay)) / $len : hypot($x - $ax, $y - $ay);
    if ($d > $far) { $far = $d; $at = $i; }
  }
  if ($far <= $tol) return [$pts[0], $pts[$n - 1]];
  return array_merge(array_slice(simplify(array_slice($pts, 0, $at + 1), $tol), 0, -1), simplify(array_slice($pts, $at), $tol));
}
$unit = fn(array $p): array => [(int) round($p[0] * $k), (int) round($p[1] * $k)];
$flat = fn(array $pts): array => array_merge(...array_map($unit, $pts));

// ---- crossings on the nearest vertex of the main roads, routes between them ----
$snap = [];
foreach (NODES as $id => [$lon, $lat]) {
  $p = $xy([$lon, $lat]); $bd = INF;
  foreach ($pos as $v => $q) if (count($net[$v]) > 1 && ($d = $dist($p, $q)) < $bd) { $bd = $d; $snap[$id] = $v; }
  if ($bd > 120) throw new RuntimeException("$id is $bd m away from the nearest road");
}
$ids = array_keys(NODES); $edges = []; $features = [];
foreach (EDGES as [$a, $b]) {
  $path = dijkstra($net, $snap[$a], $snap[$b]);
  $pts = array_map(fn($v) => $pos[$v], $path);
  $m = 0; for ($i = 1; $i < count($pts); $i++) $m += $dist($pts[$i - 1], $pts[$i]);
  $edges[] = ['a' => array_search($a, $ids), 'b' => array_search($b, $ids), 'm' => (int) round($m), 'p' => $flat(simplify($pts, 6))];
  $features[] = ['type' => 'Feature', 'properties' => ['da' => $a, 'a' => $b, 'metri' => (int) round($m)],
    'geometry' => ['type' => 'LineString', 'coordinates' => array_map(fn($v) => array_map('floatval', explode(',', $v)), $path)]];
}
$nodes = [];
foreach (NODES as $id => [, , $label, $kind]) {
  $nodes[] = ['id' => $id, 'x' => $unit($pos[$snap[$id]])[0], 'y' => $unit($pos[$snap[$id]])[1], 'label' => $label, 'kind' => $kind];
  $features[] = ['type' => 'Feature', 'properties' => ['nome' => $label ?: $id, 'tipo' => $kind ?: 'incrocio'],
    'geometry' => ['type' => 'Point', 'coordinates' => array_map('floatval', explode(',', $snap[$id]))]];
}

// ---- the background roads, grouped by class ----
$roads = array_fill_keys(CLASSES, []);
foreach ($strade as $s) {
  $c = $s['properties']['class'];
  $minor = in_array($c, ['unclassified', 'residential', 'living_street', 'pedestrian'], true);
  $pts = simplify(array_map($xy, $s['geometry']['coordinates']), $minor ? 16 : 7);
  $in = array_filter($pts, fn($p) => $p[0] > -100 && $p[1] > -100 && $p[0] < $mx + 100 && $p[1] < $my + 100);
  $len = 0; for ($i = 1; $i < count($pts); $i++) $len += $dist($pts[$i - 1], $pts[$i]);
  if (!$in || ($minor && $len < 45)) continue;
  $roads[$c][] = $flat($pts);
}
$roads = array_filter($roads);

$json = fn($v) => json_encode($v, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
$js = "// Generated by tools/mappa/mappa.php: do not edit.\n"
  . "// Roads between Gallarate and Samarate: © OpenStreetMap contributors, Overture Maps Foundation (ODbL 1.0).\n"
  . "export const MAPPA = {\n  w:" . W . ", h:$H, credit:'© OpenStreetMap contributors',\n  roads:{\n"
  . implode("\n", array_map(fn($c) => "    $c:" . $json($roads[$c]) . ',', array_keys($roads)))
  . "\n  },\n  nodes:[\n" . implode("\n", array_map(fn($n) => '    ' . $json($n) . ',', $nodes))
  . "\n  ],\n  edges:[\n" . implode("\n", array_map(fn($e) => '    ' . $json($e) . ',', $edges)) . "\n  ],\n};\n";
file_put_contents("$root/js/data/mappa.js", $js);
file_put_contents(__DIR__ . '/percorsi.geojson', json_encode(['type' => 'FeatureCollection', 'name' => 'percorsi', 'features' => $features], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) . "\n");
printf("%d strade, %d incroci, %d percorsi, %d KB\n", count($strade), count($nodes), count($edges), strlen($js) / 1024);

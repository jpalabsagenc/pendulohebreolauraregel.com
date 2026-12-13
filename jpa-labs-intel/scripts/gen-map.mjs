// Genera src/data/europeMap.json: puntos de una cuadrícula sobre tierra firme de Europa
// y las coordenadas proyectadas de las ciudades usadas en la demo. Se ejecuta una vez (node scripts/gen-map.mjs).
import { readFileSync, writeFileSync } from 'node:fs';
import { feature } from 'topojson-client';
import { geoMercator, geoContains } from 'd3-geo';

const topo = JSON.parse(readFileSync(new URL('../node_modules/world-atlas/countries-50m.json', import.meta.url)));
const land = feature(topo, topo.objects.land);
const W = 1000, H = 640;
const proj = geoMercator().center([7, 48.6]).scale(1150).translate([W / 2, H / 2]);
const step = 9;
const dots = [];
for (let y = step / 2; y < H; y += step) {
  for (let x = step / 2; x < W; x += step) {
    const ll = proj.invert([x, y]);
    if (ll && geoContains(land, ll)) dots.push([Math.round(x), Math.round(y)]);
  }
}
const cities = {
  Zurich: [8.54, 47.37], Geneva: [6.14, 46.2], Basel: [7.59, 47.56], Bern: [7.45, 46.95], Lausanne: [6.63, 46.52],
  Lugano: [8.95, 46.0], Lucerne: [8.31, 47.05], 'St. Gallen': [9.38, 47.42], Zug: [8.52, 47.17], 'St. Moritz': [9.84, 46.5],
  Madrid: [-3.7, 40.42], Barcelona: [2.17, 41.39], Valencia: [-0.38, 39.47], Munich: [11.58, 48.14], Vienna: [16.37, 48.21],
  Milan: [9.19, 45.46], Paris: [2.35, 48.86], London: [-0.13, 51.51], Amsterdam: [4.9, 52.37], Stuttgart: [9.18, 48.78],
};
const city = Object.fromEntries(Object.entries(cities).map(([k, v]) => [k, proj(v).map((n) => Math.round(n))]));
writeFileSync(new URL('../src/data/europeMap.json', import.meta.url), JSON.stringify({ w: W, h: H, step, dots, city }));
console.log('dots', dots.length, city.Zurich, city.Madrid, city.London);

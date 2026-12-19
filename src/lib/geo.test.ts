import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { countryAt, HOME, km, toCountries } from "./geo.ts";

const countries = toCountries(JSON.parse(readFileSync("node_modules/world-atlas/countries-110m.json", "utf8")));

test("finds the country under a point", () => {
  assert.equal(countryAt(countries, -10, 20), "Mauritania");
  assert.equal(countryAt(countries, 2.35, 48.85), "France");
  assert.equal(countryAt(countries, 100, 62), "Russia");
  assert.equal(countryAt(countries, -35, 30), undefined);
});

test("distance from Nouakchott", () => {
  assert.equal(km(HOME, HOME), 0);
  const paris = km(HOME, [2.35, 48.85]);
  assert.ok(paris > 3600 && paris < 3900, String(paris));
});

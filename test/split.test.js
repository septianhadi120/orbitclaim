import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseXlmToStroops,
  splitByWeight,
  stroopsToXlm,
  validateRecipients,
} from "../lib/split.js";

test("parse/format round-trips at stroop precision", () => {
  assert.equal(parseXlmToStroops("1"), 10_000_000n);
  assert.equal(parseXlmToStroops("0.0000001"), 1n);
  assert.equal(stroopsToXlm(parseXlmToStroops("12.3456789")), "12.3456789");
  assert.throws(() => parseXlmToStroops("1.00000001"));
  assert.throws(() => parseXlmToStroops("-5"));
});

test("equal split sums exactly to the total", () => {
  const parts = splitByWeight(parseXlmToStroops("100"), [1, 1, 1]);
  assert.equal(parts.reduce((a, b) => a + b, 0n), parseXlmToStroops("100"));
  assert.deepEqual(parts.map(stroopsToXlm), ["33.3333334", "33.3333333", "33.3333333"]);
});

test("weighted split respects weights and sums exactly", () => {
  const parts = splitByWeight(parseXlmToStroops("90"), [2, 1]);
  assert.deepEqual(parts.map(stroopsToXlm), ["60.0000000", "30.0000000"]);
});

test("rejects impossible splits", () => {
  assert.throws(() => splitByWeight(2n, [1, 1, 1]));
  assert.throws(() => splitByWeight(100n, [0]));
  assert.throws(() => splitByWeight(0n, [1]));
});

test("recipient validation catches duplicates and caps batch size", () => {
  assert.throws(() => validateRecipients([{ name: "Ana" }, { name: "ana" }]));
  assert.throws(() =>
    validateRecipients(Array.from({ length: 21 }, (_, i) => ({ name: `R${i}` }))),
  );
  assert.deepEqual(validateRecipients([{ name: " Ana ", weight: 2 }]), [
    { name: "Ana", weight: 2 },
  ]);
});

import { test } from "vitest";

// Each benchmark runs its operation over a batch of objects, so the timings
// measure the method rather than the harness. Results are batches per second;
// multiply by BATCH for operations per second.
export const BATCH = 1000;

// A deterministic spread of values, so every run sees the same inputs
let seed = 1;
export const random = (min = -2, max = 2) => {
  seed = (seed * 16807) % 2147483647;
  return min + (seed / 2147483647) * (max - min);
};

export const batch = <T>(make: () => T): T[] => Array.from({ length: BATCH }, make);

// Results are written here so the JIT can't skip work whose result is unused
export let sink: unknown;

/**
 * Register one benchmark as its own test, so each gets its own result row.
 * Return a value that depends on the work, or change objects in place.
 */
export const measure = (name: string, fn: () => unknown) =>
  test(name, async ({ bench }) => {
    await bench(name, () => {
      sink = fn();
    }).run();
  });

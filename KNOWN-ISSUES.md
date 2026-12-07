# Known issues

Bugs and allocation problems found while documenting the library, to fix in later releases. The TSDoc comments describe what the code does today, and the guides avoid the broken parts. Fixing one is a behaviour change, so each needs a changeset, a test, and an update to the comment that describes the current behaviour.

## Performance

The in-place methods don't allocate, and every per-frame operation has an in-place form (see the "In a render loop" guide). wtc-gl can replace its own allocation-free copies in `packages/wtc-gl/src/core/matrix.ts` with them. `npm run bench` benchmarks the built bundle.

### Field access (measure first)

Every component read goes through a getter that does `this.#x || 0`, and every write through a setter that type-checks and can throw. That isn't allocation, but it is the cost on every operation. Plain public fields, or a `Float32Array`/`Float64Array` backing store (which would also make `toArray` a single `set`), would be faster. This changes behaviour, though: NaN would be visible, bad values wouldn't throw, and a typed array changes precision or what `.array` returns. Measure it with `npm run bench` first; it probably needs a major version.

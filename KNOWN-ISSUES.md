# Known issues

Bugs and allocation problems found while documenting the library, to fix in later releases. The TSDoc comments describe what the code does today, and the guides avoid the broken parts. Fixing one is a behaviour change, so each needs a changeset, a test, and an update to the comment that describes the current behaviour.

## Allocation in per-frame methods

The in-place methods no longer allocate. What's missing is a way to do the common per-frame operations into an object you already have, so a render loop still ends up calling `New` variants and getters that allocate. wtc-gl works around this with its own allocation-free copies in `packages/wtc-gl/src/core/matrix.ts`; once the API below exists it can drop that file. `npm run bench` benchmarks the built bundle; add a benchmark for each new method.

### New allocation-free API (additive)

- **Writing to a typed array:** `toArray(out, offset = 0)` on vectors, quaternions, matrices and `Color`, so uniforms can be filled without making a new array each frame (wtc-gl's `writeMat4` and `writeMat3`).
- **Multiplying two matrices into this one:** `multiplyMatrices(a, b)` (or a static `Mat4.multiply(out, a, b)`), for model-view-projection and parent-child chains without `multiplyNew`.
- **Composing in place:** `Mat4.compose(q, position, scale)`, the in-place counterpart of `fromRotationTranslationScale` (wtc-gl's `composeMat4`).
- **Decomposing into existing objects:** `getTranslation(out)`, `getScaling(out)` and `getRotation(out)`, since the `translation`, `scaling` and `rotation` getters allocate.
- **In-place interpolation:** `lerp(v, t)` on vectors and `slerp(q, t)` on Quat, since `Vec*.lerp` and `Quat.slerp` are static and allocate. `Color` already has an in-place `lerp`.
- **Setting from loose values without allocating:** a `set(x, y, z)` / `copy(v)` pair (`reset` and `resetToVector` exist, but `resetToVector` silently ignores anything that isn't the same class), and `Quat.setFromAxisAngle` and `setFromEuler` (wtc-gl's `quatFromEuler`).
- **A normal matrix into an existing Mat3:** `Mat3.normalFromMat4(m)`, the in-place counterpart of `fromMat4` (wtc-gl's `normalMatrix`).
- **Inverting with a result:** a static `invert(out, m)` on Mat2, Mat3 and Mat4 that returns `false` for a singular matrix and leaves `out` unchanged. The instance `invert` keeps leaving a singular matrix unchanged.

### Field access (measure first)

Every component read goes through a getter that does `this.#x || 0`, and every write through a setter that type-checks and can throw. That isn't allocation, but it is the cost on every operation. Plain public fields, or a `Float32Array`/`Float64Array` backing store (which would also make `toArray` a single `set`), would be faster. This changes behaviour, though: NaN would be visible, bad values wouldn't throw, and a typed array changes precision or what `.array` returns. Measure it with `npm run bench` first; it probably needs a major version.

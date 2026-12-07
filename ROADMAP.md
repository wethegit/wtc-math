# Roadmap

Planned work on wtc-math, roughly in the order it should happen. Known bugs and performance work are listed separately in [KNOWN-ISSUES.md](KNOWN-ISSUES.md).

## Order of work

1. **Tests first.** Add a failing regression test for each item in [KNOWN-ISSUES.md](KNOWN-ISSUES.md) before fixing it. Done for the items fixed so far (`test/*.regressions.test.ts`), with benchmarks for the hot paths in `bench/` (`npm run bench`).
2. **Bug fixes and allocation work** from [KNOWN-ISSUES.md](KNOWN-ISSUES.md). Done, apart from the field-access change, which needs a major version.
3. **New features**, below. They should follow the library's allocation-free pattern: methods that change `this` and return it, `New` variants that return a new object, and `resetTo…` methods for setting an object you already have from something else (`resetToEuler`, `resetToRotationTranslationScale`). Statics such as `from…` always return a new object; give each one that's likely to run every frame a `resetTo…` counterpart, and add a benchmark for it.
4. **Package and tooling** updates can happen any time, each in its own PR.

Each change to the published package needs a changeset (`npm run changeset`) and docs: TSDoc on every new export (the docs build fails without it) and a guide page or section for anything a reader would look for.

## Package and tooling

### Code style

- **Add Prettier and ESLint**, configured as in wtc-gl, with lint-staged in the pre-commit hook. `src/` mixes `var`, double quotes and tabs. Reformat everything in one PR of its own, before or after the bug fixes but not mixed in with them, so the fix diffs stay readable. Add the commit to `.git-blame-ignore-revs`.
- **Remove `degreesToRadian` and `radianToDegrees` from `src/common.ts`.** They duplicate `degToRad` and `radToDeg` in `Utils.ts`; switch `Vec2` to those. `common.ts` keeps the internal matrix-element helpers.
- **Trim `tsdoc.json`.** The `@chainable`, `@constructor` and `@static` tag definitions are no longer used.

### CI

- **Bring `docs.yml` in line with `release.yml`**: `npm ci` with the npm cache instead of `npm install`, and current versions of the checkout, setup-node and Pages actions.
- **Check `dependabot.yml`'s `reviewers` setting**, which GitHub may have deprecated in favour of a `CODEOWNERS` file, and switch to `CODEOWNERS` if so.

### wtc-gl

- **Point wtc-gl's API links at the new reference.** Its TypeDoc `externalSymbolLinkMappings` send every wtc-math type to the site root; map them to the class pages instead, such as `https://wethegit.github.io/wtc-math/api/wtc-math/classes/Vec3`. Its `api/wtc-math.md` page could link to the [conventions](https://wethegit.github.io/wtc-math/getting-started/conventions) guide.
- **Delete `core/matrix.ts`** once wtc-math is released with the allocation-free API, and use wtc-math's methods instead:

  | wtc-gl               | wtc-math                                         |
  | -------------------- | ------------------------------------------------ |
  | `multiplyMat4(out, a, b)` | `out.resetToMat4(a).multiply(b)` (`out` mustn't be `b`) |
  | `invertMat4(out, m)` | `if (m.determinant) out.resetToMat4(m).invert()` |
  | `determinantMat4(m)` | `m.determinant`                                  |
  | `composeMat4(out, q, p, s)` | `out.resetToRotationTranslationScale(q, p, s)` |
  | `normalMatrix(out, m)` | `out.resetToNormalMatrix(m)`, checking `m.determinant` where the boolean result is used |
  | `quatFromEuler(out, v)` | `out.resetToEuler(v)`                          |
  | `writeMat4`, `writeMat3` | `m.toArray(out)`                             |

## New features

### From wtc-gl

wtc-gl implements these itself. Moving them here lets it delete the code, and makes them available to projects that don't use wtc-gl.

- **`Frustum`**: six planes from a view-projection matrix, with `setFromMatrix(m)`, `intersectsSphere(centre, radius)`, `intersectsBox(min, max)` and `containsPoint(p)`. Replaces `Camera.updateFrustum`, `setPlane`, `planeDistance` and `frustumIntersectsSphere` in wtc-gl.
- **`Box3` and `Sphere` bounds**: build from points, `expandByPoint`, `containsPoint`, `intersectsBox` and `intersectsSphere`, centre and size, and `applyMat4(m)`. Replaces wtc-gl's `core/bounds.ts` (`worldBoundingSphere`) and `Raycast`'s private `boxDistance`.
- **A fuller `Ray`**:
  - Return the hit distance `t` as well as the point, or add `intersect…Distance` methods, since sorting hits needs the distance. wtc-gl's `Raycast` returns distances.
  - `intersectTriangle(a, b, c, cullBackFaces)` using Möller–Trumbore, as wtc-gl's `Raycast` does.
  - `applyMat4(m)`, to take a ray into a model's local space.
  - `Ray.fromCamera(ndc, inverseViewProjection)`. The [Ray guide](docs/geometry/ray.md#picking-with-the-pointer) currently has readers write this by hand.
- **`Vec3.project(viewProjection)` and `Vec3.unproject(inverseViewProjection)`**, matching wtc-gl's `Camera.project` and `Camera.unproject`.
- **sRGB and linear colour**: `Color.toLinear()` and `Color.fromLinear(r, g, b, a)`. `Color` already converts internally for OKLab, and wtc-gl does it again in `loaders/gltf/colour.ts`. Lighting maths and shaders work in linear colour.
- **Curve evaluation**: point and derivative at `t` for quadratic and cubic Béziers and Catmull-Rom splines, as plain functions. wtc-gl's `path/segments.ts` has its own. Its `Path` class, with tilt and frames, is renderer-specific and stays in wtc-gl.

### Creative coding

- **Frame-rate-independent damping**: `damp(a, b, lambda, dt)`, with `Vec2`, `Vec3`, `Vec4` and `Quat` versions that work in place, and a critically damped spring like Unity's `SmoothDamp` that keeps a velocity. Once it exists, update the docs that suggest `lerp(x, target, 0.1)` or `slerp(target, 0.1)` each frame ([Vec2](docs/vectors/vec2.md#interpolation), [scalar functions](docs/utilities/scalars.md#lerp), [quaternions](docs/rotation/quaternions.md#interpolating), [In a render loop](docs/guides/render-loops.md#make-once-update-in-place)), which settle faster on a 120 Hz screen than a 60 Hz one.
- **Noise**: seeded simplex noise in 2D, 3D and 4D, and fractal (fBm) noise built on it.
- **Seeded randomness**: a small seeded generator (such as mulberry32), `randomRange`, and random points in and on a circle and a sphere.
- **Easing functions**: in, out and in-out forms of quad, cubic, quart, expo, sine, back and elastic.
- **More scalar functions**:
  - `inverseLerp(a, b, v)`.
  - A `mod` that's always positive, as `pingpong` already works out inline.
  - `fract`, `step`, `wrap(v, min, max)` and `approxEqual(a, b, epsilon)`.
  - `lerpAngle` and `angleDelta`, which take the shortest way around the circle, so a turn from 350° to 10° doesn't go the long way.
- **Vector operations GLSL has and wtc-math lacks**:
  - `reflect(normal)` and `refract(normal, eta)`.
  - Component-wise `min`, `max`, `clamp` and `abs`.
  - `equals(v, epsilon)`.
  - `projectOnto(v)` and `projectOnPlane(normal)`.
  - `Vec2.fromAngle(angle, length)`.
  - Spherical and cylindrical conversion. Today `radius`, `phi` and `theta` are only other names for x, y and z.
- **Quaternions**:
  - `Quat.fromUnitVectors(a, b)`, the rotation that turns one direction into another, for aligning an object to a normal or a velocity.
  - `Quat.lookRotation(forward, up)`.
  - `toEuler(order)` and `toAxisAngle()`.
  - `rotateTowards(q, maxAngle)`.

### Web

- **CSS transforms**: `Mat4.toCSS()` giving `matrix3d(…)` and `Mat3.toCSS()` giving `matrix(…)`, for driving DOM elements from a camera or a 2D transform.
- **CSS colours**:
  - `toCSS('oklch')` and the other modern formats.
  - `oklch()` and `oklab()` in `Color.fromCSS`, which reads hex, `rgb()` and `hsl()` today, and perhaps the named colours, which it throws on.
- **Accessibility**: WCAG `luminance()` and `Color.contrastRatio(a, b)`, for checking text against a background.
- **Palette adjustments in OKLCH**: `lighten`, `darken`, `saturate`, `desaturate` and `withAlpha`.
- **Gamut mapping**: bring out-of-gamut OKLCH colours into sRGB by reducing chroma rather than clipping each channel, so `fromOklch` stops shifting hue at the extremes. The [colour spaces guide](docs/colour/colour-spaces.md#oklab-and-oklch) warns about this today.
- **Reading from typed arrays**: `resetToArray(array, offset)` on vectors, quaternions, matrices and `Color`, the counterpart of `toArray(out, offset)`, with a static `fromArray` that returns a new object. For reading geometry attributes and buffers.

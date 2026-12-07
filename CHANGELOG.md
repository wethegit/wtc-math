# wtc-math

## 1.5.0

### Minor Changes

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`e2de02a`](https://github.com/wethegit/wtc-math/commit/e2de02aa08fcb432e4ef15b01f9f30f31ce820f7) Thanks [@liamegan](https://github.com/liamegan)! - Add in-place forms of the operations that render loops run every frame, so they can write into objects you already have instead of making new ones. Each gives the same numbers as the form it replaces. A new guide, "In a render loop", covers them.
  
  - `toArray(out, offset = 0)` on Vec2, Vec3, Vec4, Quat, Mat2, Mat3, Mat4 and Color writes the values into an existing array, such as a `Float32Array` for a uniform, in the same order as `.array`. It is 6–15× faster than copying `.array` into the buffer.
  - `Mat4.resetToRotationTranslationScale(q, v, s)` is the in-place form of `Mat4.fromRotationTranslationScale`, about 10× faster.
  - `Mat4.getTranslation(out)`, `getScaling(out)` and `getRotation(out)` write into a Vec3 or Quat instead of making one, as the `translation`, `scaling` and `rotation` getters do.
  - `Mat3.resetToNormalMatrix(m)` is the in-place form of `Mat3.fromMat4`. When `m` can't be inverted it leaves the matrix unchanged instead of returning null.
  - `Quat.resetToEuler(angles, order)` and `Quat.resetToAxisAngle(axis, radians)` are the in-place forms of `Quat.fromEuler` and `Quat.fromAxisAngle`. `fromAxisAngle` now accepts any `Vec3Like` axis in its type, as it already did at runtime.
  - `lerp(v, t)` and `lerpNew(v, t)` on Vec2, Vec3 and Vec4, and `slerp(q, t)` and `slerpNew(q, t)` on Quat, interpolate from this object towards another. The static `lerp` and `slerp` are unchanged.
  - **Behaviour change:** `resetToVector` on Vec2, Vec3 and Vec4 accepts an `{x, y, z}` object or an array as well as an instance. Vec3 and Vec4 used to ignore anything that wasn't an instance of their class, and Vec2 threw a `TypeError` for an array.
  - `Mat3.determinant` and `Mat4.determinant` no longer build an object, so checking `if (m.determinant) inverse.resetToMat4(m).invert()` before inverting is cheap. The TSDoc for `invert` on Mat2, Mat3 and Mat4 shows this pattern.

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`7a270ba`](https://github.com/wethegit/wtc-math/commit/7a270ba2fc8d3e244f298715af5d68e61e52d026) Thanks [@liamegan](https://github.com/liamegan)! - Fix colour bugs listed in KNOWN-ISSUES.md:
  
  - `Color.fromHSV` wraps any hue, so a negative hue no longer throws.
  - `Color.fromHex` reads alpha from 4- and 8-digit hex. **Behaviour change:** it throws an `Error` for a string that isn't hex, which used to give black.
  - New `Color.fromCSS` reads hex, `rgb()`/`rgba()` and `hsl()`/`hsla()`, in the comma or space syntax. `Color.interpolate`, and so any `ColorLike` string, uses it, so CSS strings now work wherever a colour is accepted.
  - `toHex` and `toCSS` clamp each channel (and `toCSS` alpha) to 0–1, so they always give a valid string.

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`64ac47a`](https://github.com/wethegit/wtc-math/commit/64ac47aab2e731d5f256832678074432ad61a988) Thanks [@liamegan](https://github.com/liamegan)! - Fix plane, ray and scalar function bugs listed in KNOWN-ISSUES.md:
  
  - `Ray.intersectBox` returns the exit point when the ray starts inside the box, as `intersectSphere` does, instead of null. A ray parallel to a face whose origin lies exactly on that face's plane no longer computes 0/0.
  - **Behaviour change:** the `Plane` constructor normalises the normal, scaling the constant by the same factor so the plane stays in place. `distanceTo` and `projectPoint` are now right for a plane built from a non-unit normal. `normalize` leaves a zero normal unchanged instead of storing `Infinity`.
  - `pingpong` stays in `[0, length]` for a negative `t`.
  - `map` returns `outMin` when `inMin === inMax`, instead of dividing by zero.
  - `smoothstep` and `smootherstep` act as a step when `edge0 === edge1`, instead of returning NaN.

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`5a17dbf`](https://github.com/wethegit/wtc-math/commit/5a17dbfcbc7cd0ccd185bf861b81a1f57140f2a7) Thanks [@liamegan](https://github.com/liamegan)! - Fix matrix and quaternion bugs listed in KNOWN-ISSUES.md:
  
  - **Behaviour change:** `Mat2.fromAngle` and `Mat3.fromAngle` now turn counter-clockwise, the same way as `rotate` and `Vec2.rotate`. They used to turn clockwise. Negate the angle to keep the old result.
  - **Behaviour change:** `Mat3.fromQuat` now rotates the same way as the quaternion, and equals the upper 3×3 of `Mat4.fromQuat`. It used to rotate by the inverse.
  - **Behaviour change:** `Mat2.columnArray` and `Mat3.columnArray` now return column-major order, the same as `array`, and are deprecated. The new `rowArray` gives the row-major order they used to return.
  - **Behaviour change:** `Quat.inverse` and `Quat.inverseNew` are now the quaternion inverse, the same as `invert` and `invertNew`, instead of the reciprocal of each component.
  - `Mat4.transformToNew` sets the translation instead of adding to it.
  - `Mat4.rotation` is right for a non-uniform scale.
  - `Quat.lerp` and `Quat.interpolate` return a `Quat` instead of a `Vec4`.
  - `Mat3.translate` accepts a `Vec2Like`, and there's a new `Mat3.translateNew`. `Mat4.fromRotation` types its axis as `Vec3Like`.

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`c17b3eb`](https://github.com/wethegit/wtc-math/commit/c17b3ebffad533baa5519e711f51404915063514) Thanks [@liamegan](https://github.com/liamegan)! - Fix vector bugs listed in KNOWN-ISSUES.md:
  
  - Swizzle setters now write components in the order the name gives. `yzx`, `zxy` and `zy` (Vec3, Vec4) wrote the wrong components, and `xx`, `yy`, `zz` and `ww` took their value from the second component instead of the first.
  - The `lengthSquared` setter now sets the squared length (Vec2, Vec3, Vec4). Setting `length` or `lengthSquared` on a zero vector leaves it at zero.
  - **Behaviour change:** `Vec3.cross` and `Vec4.cross` now change the vector in place, like every other method without the `New` suffix. Use `crossNew` to keep the old behaviour.
  - **Behaviour change:** `Vec4.getAngle` now returns the angle between two 4D vectors. The rotation angle between two quaternions moves to the new `Quat.getAngle`, which `Quat` used to inherit from `Vec4`. Neither returns `NaN` from rounding any more.
  - `inverse` turns a zero component into 0, as `divide` does, instead of `Infinity`.
  - The `Vec2.slope` setter no longer flips a vector that points left.
  - The x, y, z and w setters store `NaN` as 0.

### Patch Changes

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`5cc3c79`](https://github.com/wethegit/wtc-math/commit/5cc3c79133f3d2bc1885b9c253b54773b297b332) Thanks [@liamegan](https://github.com/liamegan)! - Remove the temporary objects from methods that change an object in place, so they no longer allocate. Per-call speed-ups in the new benchmarks (`npm run bench`) range from about 1.7× (`Ray.intersectPlane`) to over 20× (`Quat.rotateX`). Most are 4–15×. Results are unchanged except for the two fixes below.
  
  - Scalar arithmetic (`addScalar`, `subtractScalar`, `multiplyScalar`, `divideScalar`, and `scale`, `negate` and `normalise`, which use them) on Vec2, Vec3 and Vec4.
  - `transformByMat2`, `transformByMat3` and `transformByMat4` read a matrix's elements directly instead of building its `.array`. `transformByQuat`, `rotateX`, `rotateY`, `rotateZ` and `distance` work on local numbers.
  - Matrix `multiply`, `rotate`, `invert` and `adjoint`, and Quat `multiply`, `rotateX`, `rotateY` and `rotateZ`, no longer clone.
  - `Plane` and `Ray` read points without copying them into a new Vec3, and allocate only the Vec3 they return.
  - `Vec2.getAngle` divides the dot product by the lengths instead of normalising copies of both vectors.
  
  Two bugs that the temporary objects caused are fixed:
  
  - **Behaviour change:** `multiplyScalar`, `scale`, `negate` and the `length` and `lengthSquared` setters now work on a `Quat`. They multiplied by a temporary `Vec4(s, s, s, s)`, and on a Quat `multiply` is the quaternion product, so `q.scale(2)` gave a different rotation instead of scaling each component.
  - **Behaviour change:** `m.multiply(m)` squares the matrix. Mat2, Mat3, Mat4 and Quat read `m` after they had started overwriting `this`, so multiplying a matrix or quaternion by itself gave the wrong result.

- [#113](https://github.com/wethegit/wtc-math/pull/113) [`fa9d04c`](https://github.com/wethegit/wtc-math/commit/fa9d04c5c3bf0c021ec0df27f39ef9570abefd34) Thanks [@liamegan](https://github.com/liamegan)! - Tidy the package:
  
  - `typescript` moves from `dependencies` to `devDependencies`, so installing wtc-math no longer installs TypeScript.
  - `"sideEffects": false`, so bundlers can drop the parts of wtc-math a project doesn't import.
  - The description and keywords now cover colours, planes, rays and the scalar functions, and `homepage` points at the docs site.

## 1.4.0

### Minor Changes

- [#108](https://github.com/wethegit/wtc-math/pull/108) [`d102a39`](https://github.com/wethegit/wtc-math/commit/d102a3930137e15cd2443affa7779438567fbb9a) Thanks [@liamegan](https://github.com/liamegan)! - Add OKLab, OKLCH and HSV support to `Color`: `toOklab`, `toOklch`, `toHSV`, `fromOklab`, `fromOklch`, `fromHSV`, plus perceptual interpolation with `Color.lerpOklab` and `Color.lerpOklch`.

### Patch Changes

- [#108](https://github.com/wethegit/wtc-math/pull/108) [`d102a39`](https://github.com/wethegit/wtc-math/commit/d102a3930137e15cd2443affa7779438567fbb9a) Thanks [@liamegan](https://github.com/liamegan)! - Ship TypeScript declarations. 1.3.0 published no `.d.ts` files, so imports were untyped. Declarations now sit next to the JS in `dist/`, every `exports` entry resolves its types, and the package works under both `bundler` and `node16` module resolution. The tarball also no longer includes the demos, site build or config files.

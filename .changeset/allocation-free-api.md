---
"wtc-math": minor
---

Add in-place forms of the operations that render loops run every frame, so they can write into objects you already have instead of making new ones. Each gives the same numbers as the form it replaces. A new guide, "In a render loop", covers them.

- `toArray(out, offset = 0)` on Vec2, Vec3, Vec4, Quat, Mat2, Mat3, Mat4 and Color writes the values into an existing array, such as a `Float32Array` for a uniform, in the same order as `.array`. It is 6–15× faster than copying `.array` into the buffer.
- `Mat4.resetToRotationTranslationScale(q, v, s)` is the in-place form of `Mat4.fromRotationTranslationScale`, about 10× faster.
- `Mat4.getTranslation(out)`, `getScaling(out)` and `getRotation(out)` write into a Vec3 or Quat instead of making one, as the `translation`, `scaling` and `rotation` getters do.
- `Mat3.resetToNormalMatrix(m)` is the in-place form of `Mat3.fromMat4`. When `m` can't be inverted it leaves the matrix unchanged instead of returning null.
- `Quat.resetToEuler(angles, order)` and `Quat.resetToAxisAngle(axis, radians)` are the in-place forms of `Quat.fromEuler` and `Quat.fromAxisAngle`. `fromAxisAngle` now accepts any `Vec3Like` axis in its type, as it already did at runtime.
- `lerp(v, t)` and `lerpNew(v, t)` on Vec2, Vec3 and Vec4, and `slerp(q, t)` and `slerpNew(q, t)` on Quat, interpolate from this object towards another. The static `lerp` and `slerp` are unchanged.
- **Behaviour change:** `resetToVector` on Vec2, Vec3 and Vec4 accepts an `{x, y, z}` object or an array as well as an instance. Vec3 and Vec4 used to ignore anything that wasn't an instance of their class, and Vec2 threw a `TypeError` for an array.
- `Mat3.determinant` and `Mat4.determinant` no longer build an object, so checking `if (m.determinant) inverse.resetToMat4(m).invert()` before inverting is cheap. The TSDoc for `invert` on Mat2, Mat3 and Mat4 shows this pattern.

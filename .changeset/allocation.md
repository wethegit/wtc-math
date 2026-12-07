---
"wtc-math": patch
---

Remove the temporary objects from methods that change an object in place, so they no longer allocate. Per-call speed-ups in the new benchmarks (`npm run bench`) range from about 1.7× (`Ray.intersectPlane`) to over 20× (`Quat.rotateX`). Most are 4–15×. Results are unchanged except for the two fixes below.

- Scalar arithmetic (`addScalar`, `subtractScalar`, `multiplyScalar`, `divideScalar`, and `scale`, `negate` and `normalise`, which use them) on Vec2, Vec3 and Vec4.
- `transformByMat2`, `transformByMat3` and `transformByMat4` read a matrix's elements directly instead of building its `.array`. `transformByQuat`, `rotateX`, `rotateY`, `rotateZ` and `distance` work on local numbers.
- Matrix `multiply`, `rotate`, `invert` and `adjoint`, and Quat `multiply`, `rotateX`, `rotateY` and `rotateZ`, no longer clone.
- `Plane` and `Ray` read points without copying them into a new Vec3, and allocate only the Vec3 they return.
- `Vec2.getAngle` divides the dot product by the lengths instead of normalising copies of both vectors.

Two bugs that the temporary objects caused are fixed:

- **Behaviour change:** `multiplyScalar`, `scale`, `negate` and the `length` and `lengthSquared` setters now work on a `Quat`. They multiplied by a temporary `Vec4(s, s, s, s)`, and on a Quat `multiply` is the quaternion product, so `q.scale(2)` gave a different rotation instead of scaling each component.
- **Behaviour change:** `m.multiply(m)` squares the matrix. Mat2, Mat3, Mat4 and Quat read `m` after they had started overwriting `this`, so multiplying a matrix or quaternion by itself gave the wrong result.

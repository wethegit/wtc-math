# In a render loop

Code that runs every frame should reuse its vectors and matrices rather than make new ones. Every class has in-place methods for this. {.lead}

Each `new`, each `…New` method, each static constructor such as `Mat4.fromQuat`, and getters such as `.array` and `translation` make a new object. One is cheap, but a scene that makes a few for every object on every frame leaves the garbage collector a lot to clear, and its pauses show up as dropped frames. Make the objects you need once, outside the loop, and write into them each frame.

## Make once, update in place

```js
import { Mat3, Mat4, Quat, Vec3 } from 'wtc-math'

// Made once
const angles = new Vec3()
const rotation = new Quat()
const position = new Vec3()
const scale = new Vec3(1, 1, 1)
const model = new Mat4()
const modelView = new Mat4()
const normalMatrix = new Mat3()

function frame(time) {
  angles.reset(0, time * 0.001, 0)
  rotation.resetToEuler(angles)
  position.lerp(target, 0.1)

  model.resetToRotationTranslationScale(rotation, position, scale)
  modelView.resetToMat4(view).multiply(model)
  normalMatrix.resetToNormalMatrix(modelView)
}
```

Nothing in `frame` makes an object. Methods that set an object from something else are named `resetTo…`, like `resetToMat4` and `resetToVector`, and change the object they're called on.

## In-place forms

Each of these gives the same numbers as the form it replaces:

| Instead of                                  | Use                                          |
| ------------------------------------------- | -------------------------------------------- |
| `Vec3.lerp(a, b, t)`                        | `a.lerp(b, t)`                               |
| `Quat.slerp(a, b, t)`                       | `a.slerp(b, t)`                              |
| `Quat.fromEuler(angles)`                    | `q.resetToEuler(angles)`                     |
| `Quat.fromAxisAngle(axis, radians)`         | `q.resetToAxisAngle(axis, radians)`          |
| `Mat4.fromRotationTranslationScale(q, v, s)` | `m.resetToRotationTranslationScale(q, v, s)` |
| `Mat3.fromMat4(m)`                          | `n.resetToNormalMatrix(m)`                   |
| `a.multiplyNew(b)`                          | `out.resetToMat4(a).multiply(b)`             |
| `m.invertNew()`                             | `out.resetToMat4(m).invert()`                |
| `m.translation`, `m.scaling`, `m.rotation`  | `m.getTranslation(v)`, `m.getScaling(v)`, `m.getRotation(q)` |
| `Vec3.interpolate([x, y, z])`               | `v.resetToVector([x, y, z])`                 |
| `m.array`                                   | `m.toArray(buffer, offset)`                  |

`lerp` works on `Vec2`, `Vec3`, `Vec4` and `Color`. `resetToVector` takes an instance, an `{ x, y, z }` object or an array, like the other `…Like` parameters (see [conventions](/getting-started/conventions#like-types)).

## Combining matrices

`multiply` changes the matrix it's called on, so copy the left-hand matrix into one you keep for the result, then multiply:

```js
const mvp = new Mat4()

function frame() {
  mvp.resetToMat4(projection).multiply(view).multiply(model)
}
```

The result can't be the right-hand matrix: `out.resetToMat4(a).multiply(out)` overwrites `out` before `multiply` reads it. It can be the left-hand one, so `a.multiply(b)` on its own is fine when you don't need the old `a`.

## Inverting

`invert()` leaves a matrix it can't invert unchanged, and doesn't say so. When you need to know, check `determinant` first. It's 0 for a matrix that can't be inverted, and reading it doesn't make any objects:

```js
const view = new Mat4()

function frame() {
  if (camera.determinant) {
    view.resetToMat4(camera).invert()
  }
  // otherwise, keep last frame's view
}
```

`resetToMat4` copies the matrix first, so `camera` is left as it is. The same works on `Mat2` and `Mat3`, with `resetToMat2` and `resetToMat3`. `resetToNormalMatrix` behaves like `invert`: it leaves the `Mat3` unchanged when the `Mat4` can't be inverted, so check the `Mat4`'s `determinant` if that matters.

## Filling buffers

`toArray(out, offset)` writes into an array you already have, such as a `Float32Array` for a uniform or an instanced attribute, and returns it:

```js
const matrixBuffer = new Float32Array(16)
gl.uniformMatrix4fv(modelLocation, false, model.toArray(matrixBuffer))

// One Vec3 per particle, packed into one buffer
const offsets = new Float32Array(particles.length * 3)
particles.forEach((p, i) => p.position.toArray(offsets, i * 3))
```

Every vector, matrix, `Quat` and `Color` has it, in the same order as `.array`.

## What still allocates

These make a new object every time, so keep them out of per-frame and per-object loops:

- the `…New` methods and the static constructors (`from…`, `identity`, `interpolate`, `lerp`, `slerp`, `perspective`, `lookAt` and so on),
- `.array`, `translation`, `scaling` and `rotation`,
- swizzle getters such as `v.xy` and `v.zxy`,
- `clone()`.

## Related

- [Conventions](/getting-started/conventions)
- [With WebGL and wtc-gl](/guides/webgl)
- [3D transforms](/matrices/3d-transforms)
- API: [Mat4](/api/wtc-math/classes/Mat4), [Mat3](/api/wtc-math/classes/Mat3), [Quat](/api/wtc-math/classes/Quat), [Vec3](/api/wtc-math/classes/Vec3)

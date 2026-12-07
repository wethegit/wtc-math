import { describe } from "vitest";
import { Vec3, Mat3, Mat4, Quat } from "wtc-math";
import { Color } from "wtc-math/color";
import { batch, measure, random } from "./helpers";

// Each in-place method next to the allocating form it replaces.

const randomQuat = () =>
  Quat.fromAxisAngle(new Vec3(random(), random(), random()).normalise(), random(0, 6));

const qs = batch(randomQuat);
const positions = batch(() => new Vec3(random(), random(), random()));
const scales = batch(() => new Vec3(random(0.5, 2), random(0.5, 2), random(0.5, 2)));
const eulers = batch(() => new Vec3(random(-3, 3), random(-3, 3), random(-3, 3)));
const m4s = batch(() => new Mat4());
const others = batch(() => new Mat4().resetToRotationTranslationScale(randomQuat(), [random(), random(), random()], [1, 1, 1]));
m4s.forEach((m, i) => m.resetToRotationTranslationScale(qs[i], positions[i], scales[i]));

const projection = Mat4.perspective(Math.PI / 4, 16 / 9, 0.1, 100);
const view = Mat4.lookAt([0, 2, 6], [0, 0, 0], [0, 1, 0]);
const outM4 = new Mat4();
const outM3 = new Mat3();
const outV3 = new Vec3();
const outQ = new Quat();
const target = new Vec3(1, 2, 3);
const targetQ = randomQuat();
const vs = batch(() => new Vec3(random(), random(), random()));
const colours = batch(() => new Color(random(0, 1), random(0, 1), random(0, 1), 1));
const buffer = new Float32Array(16 * 1000);

// wtc-gl's allocation-free multiply (packages/wtc-gl/src/core/matrix.ts), to
// see what writing straight into `out` would gain over resetToMat4 + multiply
function multiplyMat4(out: Mat4, a: Mat4, b: Mat4): Mat4 {
  const a11 = a.a11, a12 = a.a12, a13 = a.a13, a14 = a.a14;
  const a21 = a.a21, a22 = a.a22, a23 = a.a23, a24 = a.a24;
  const a31 = a.a31, a32 = a.a32, a33 = a.a33, a34 = a.a34;
  const a41 = a.a41, a42 = a.a42, a43 = a.a43, a44 = a.a44;
  const b11 = b.a11, b12 = b.a12, b13 = b.a13, b14 = b.a14;
  const b21 = b.a21, b22 = b.a22, b23 = b.a23, b24 = b.a24;
  const b31 = b.a31, b32 = b.a32, b33 = b.a33, b34 = b.a34;
  const b41 = b.a41, b42 = b.a42, b43 = b.a43, b44 = b.a44;
  out.a11 = b11 * a11 + b12 * a21 + b13 * a31 + b14 * a41;
  out.a12 = b11 * a12 + b12 * a22 + b13 * a32 + b14 * a42;
  out.a13 = b11 * a13 + b12 * a23 + b13 * a33 + b14 * a43;
  out.a14 = b11 * a14 + b12 * a24 + b13 * a34 + b14 * a44;
  out.a21 = b21 * a11 + b22 * a21 + b23 * a31 + b24 * a41;
  out.a22 = b21 * a12 + b22 * a22 + b23 * a32 + b24 * a42;
  out.a23 = b21 * a13 + b22 * a23 + b23 * a33 + b24 * a43;
  out.a24 = b21 * a14 + b22 * a24 + b23 * a34 + b24 * a44;
  out.a31 = b31 * a11 + b32 * a21 + b33 * a31 + b34 * a41;
  out.a32 = b31 * a12 + b32 * a22 + b33 * a32 + b34 * a42;
  out.a33 = b31 * a13 + b32 * a23 + b33 * a33 + b34 * a43;
  out.a34 = b31 * a14 + b32 * a24 + b33 * a34 + b34 * a44;
  out.a41 = b41 * a11 + b42 * a21 + b43 * a31 + b44 * a41;
  out.a42 = b41 * a12 + b42 * a22 + b43 * a32 + b44 * a42;
  out.a43 = b41 * a13 + b42 * a23 + b43 * a33 + b44 * a43;
  out.a44 = b41 * a14 + b42 * a24 + b43 * a34 + b44 * a44;
  return out;
}

describe("writing to an array", () => {
  measure("Mat4 .array into a buffer", () => {
    for (let i = 0; i < m4s.length; i++) buffer.set(m4s[i].array, i * 16);
    return buffer;
  });
  measure("Mat4 toArray", () => {
    for (let i = 0; i < m4s.length; i++) m4s[i].toArray(buffer, i * 16);
    return buffer;
  });
  measure("Vec3 .array into a buffer", () => {
    for (let i = 0; i < vs.length; i++) buffer.set(vs[i].array, i * 3);
    return buffer;
  });
  measure("Vec3 toArray", () => {
    for (let i = 0; i < vs.length; i++) vs[i].toArray(buffer, i * 3);
    return buffer;
  });
  measure("Color .array into a buffer", () => {
    for (let i = 0; i < colours.length; i++) buffer.set(colours[i].array, i * 4);
    return buffer;
  });
  measure("Color toArray", () => {
    for (let i = 0; i < colours.length; i++) colours[i].toArray(buffer, i * 4);
    return buffer;
  });
});

describe("multiplying two matrices", () => {
  measure("Mat4 multiplyNew", () => {
    let total = 0;
    for (const m of m4s) total += projection.multiplyNew(view).multiply(m).a11;
    return total;
  });
  measure("Mat4 resetToMat4 + multiply", () => {
    let total = 0;
    for (const m of m4s) total += outM4.resetToMat4(projection).multiply(view).multiply(m).a11;
    return total;
  });
  measure("Mat4 direct multiply into out (wtc-gl)", () => {
    let total = 0;
    for (const m of m4s) total += multiplyMat4(outM4, multiplyMat4(outM4, projection, view), m).a11;
    return total;
  });
});

describe("compose and decompose", () => {
  measure("Mat4.fromRotationTranslationScale", () => {
    let total = 0;
    for (let i = 0; i < qs.length; i++) total += Mat4.fromRotationTranslationScale(qs[i], positions[i], scales[i]).a11;
    return total;
  });
  measure("Mat4 resetToRotationTranslationScale", () => {
    for (let i = 0; i < qs.length; i++) m4s[i].resetToRotationTranslationScale(qs[i], positions[i], scales[i]);
  });
  measure("Mat4 translation + scaling + rotation", () => {
    let total = 0;
    for (const m of m4s) total += m.translation.x + m.scaling.x + m.rotation.x;
    return total;
  });
  measure("Mat4 getTranslation + getScaling + getRotation", () => {
    let total = 0;
    for (const m of m4s) total += m.getTranslation(outV3).x + m.getScaling(outV3).x + m.getRotation(outQ).x;
    return total;
  });
});

describe("normal matrix and determinant", () => {
  measure("Mat3.fromMat4", () => {
    let total = 0;
    for (const m of m4s) total += Mat3.fromMat4(m)!.a11;
    return total;
  });
  measure("Mat3 resetToNormalMatrix", () => {
    let total = 0;
    for (const m of m4s) total += outM3.resetToNormalMatrix(m).a11;
    return total;
  });
  measure("Mat4 determinantFunction.determinant", () => {
    let total = 0;
    for (const m of others) total += m.determinantFunction.determinant;
    return total;
  });
  measure("Mat4 determinant", () => {
    let total = 0;
    for (const m of others) total += m.determinant;
    return total;
  });
});

describe("quaternions from angles", () => {
  measure("Quat.fromEuler", () => {
    let total = 0;
    for (const e of eulers) total += Quat.fromEuler(e).w;
    return total;
  });
  measure("Quat resetToEuler", () => {
    for (let i = 0; i < eulers.length; i++) qs[i].resetToEuler(eulers[i]);
  });
  measure("Quat.fromAxisAngle", () => {
    let total = 0;
    for (const e of eulers) total += Quat.fromAxisAngle(e, 0.5).w;
    return total;
  });
  measure("Quat resetToAxisAngle", () => {
    for (let i = 0; i < eulers.length; i++) qs[i].resetToAxisAngle(eulers[i], 0.5);
  });
});

describe("interpolation", () => {
  measure("Vec3.lerp", () => {
    let total = 0;
    for (const v of vs) total += Vec3.lerp(v, target, 0.1).x;
    return total;
  });
  measure("Vec3 lerp", () => {
    for (const v of vs) v.lerp(target, 0.1);
  });
  measure("Quat.slerp", () => {
    let total = 0;
    for (const q of qs) total += Quat.slerp(q, targetQ, 0.1).w;
    return total;
  });
  measure("Quat slerp", () => {
    for (const q of qs) q.slerp(targetQ, 0.1);
  });
});

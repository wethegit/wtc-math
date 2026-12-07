import { describe } from "vitest";
import { Vec3, Mat2, Mat3, Mat4, Quat } from "wtc-math";
import { batch, measure, random } from "./helpers";

const r2 = Mat2.fromAngle(0.1);
const r3 = Mat3.fromAngle(0.1);
const r4 = Mat4.fromRotation(0.1, [1, 2, 3]);
const rq = Quat.fromAxisAngle(new Vec3(1, 2, 3).normalise(), 0.1);
const axis = new Vec3(1, 2, 3);

const m2s = batch(() => Mat2.fromAngle(random(0, 6)));
const m3s = batch(() => Mat3.fromAngle(random(0, 6)).translate([random(), random()]));
const m4s = batch(() =>
  Mat4.fromRotationTranslationScale(
    Quat.fromAxisAngle(new Vec3(random(), random(), random()).normalise(), random(0, 6)),
    [random(), random(), random()],
    [1, 1, 1],
  ),
);
const qs = batch(() => Quat.fromAxisAngle(new Vec3(random(), random(), random()).normalise(), random(0, 6)));

describe("multiply", () => {
  measure("Mat2 multiply", () => {
    for (const m of m2s) m.multiply(r2);
  });
  measure("Mat3 multiply", () => {
    for (const m of m3s) m.multiply(r3);
  });
  measure("Mat4 multiply", () => {
    for (const m of m4s) m.multiply(r4);
  });
  measure("Quat multiply", () => {
    for (const q of qs) q.multiply(rq);
  });
});

describe("rotate", () => {
  measure("Mat2 rotate", () => {
    for (const m of m2s) m.rotate(0.1);
  });
  measure("Mat3 rotate", () => {
    for (const m of m3s) m.rotate(0.1);
  });
  measure("Mat4 rotate", () => {
    for (const m of m4s) m.rotate(0.1, axis);
  });
  measure("Quat rotateX", () => {
    for (const q of qs) q.rotateX(q, 0.1);
  });
});

describe("invert and adjoint", () => {
  measure("Mat2 invert", () => {
    for (const m of m2s) m.invert();
  });
  measure("Mat3 invert", () => {
    for (const m of m3s) m.invert();
  });
  measure("Mat4 invert", () => {
    for (const m of m4s) m.invert();
  });
  measure("Mat3 adjoint", () => {
    for (const m of m3s) m.adjoint();
  });
});

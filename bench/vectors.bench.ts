import { describe } from "vitest";
import { Vec2, Vec3, Vec4, Mat2, Mat3, Mat4, Quat } from "wtc-math";
import { batch, measure, random } from "./helpers";

// Rotations only, so repeated transforms keep the values in range
const m2 = Mat2.fromAngle(0.1);
const m3 = Mat3.fromAngle(0.1);
const m4 = Mat4.fromRotation(0.1, [1, 2, 3]);
const q = Quat.fromAxisAngle(new Vec3(1, 2, 3).normalise(), 0.1);
const origin3 = new Vec3(0.5, -0.5, 0.25);
const origin4 = new Vec4(0.5, -0.5, 0.25, 0);

const v2s = batch(() => new Vec2(random(), random()));
const v3s = batch(() => new Vec3(random(), random(), random()));
const v4s = batch(() => new Vec4(random(), random(), random(), random()));
const v3others = batch(() => new Vec3(random(), random(), random()));
const v2others = batch(() => new Vec2(random(), random()));

describe("scalar arithmetic", () => {
  measure("Vec2 addScalar + subtractScalar", () => {
    for (const v of v2s) v.addScalar(1).subtractScalar(1);
  });
  measure("Vec3 multiplyScalar + divideScalar", () => {
    for (const v of v3s) v.multiplyScalar(2).divideScalar(2);
  });
  measure("Vec3 normalise().scale(2)", () => {
    for (const v of v3s) v.normalise().scale(2);
  });
  measure("Vec4 multiplyScalar + divideScalar", () => {
    for (const v of v4s) v.multiplyScalar(2).divideScalar(2);
  });
});

describe("matrix transforms", () => {
  measure("Vec2 transformByMat2", () => {
    for (const v of v2s) v.transformByMat2(m2);
  });
  measure("Vec2 transformByMat3", () => {
    for (const v of v2s) v.transformByMat3(m3);
  });
  measure("Vec3 transformByMat4", () => {
    for (const v of v3s) v.transformByMat4(m4);
  });
  measure("Vec4 transformByMat4", () => {
    for (const v of v4s) v.transformByMat4(m4);
  });
});

describe("quaternion transforms", () => {
  measure("Vec3 transformByQuat", () => {
    for (const v of v3s) v.transformByQuat(q);
  });
  measure("Vec4 transformByQuat", () => {
    for (const v of v4s) v.transformByQuat(q);
  });
});

describe("rotation and distance", () => {
  measure("Vec3 rotateX", () => {
    for (const v of v3s) v.rotateX(origin3, 0.1);
  });
  measure("Vec4 rotateZ", () => {
    for (const v of v4s) v.rotateZ(origin4, 0.1);
  });
  measure("Vec3 distance", () => {
    let total = 0;
    for (let i = 0; i < v3s.length; i++) total += v3s[i].distance(v3others[i]);
    return total;
  });
  measure("Vec2.getAngle", () => {
    let total = 0;
    for (let i = 0; i < v2s.length; i++) total += Vec2.getAngle(v2s[i], v2others[i]);
    return total;
  });
});

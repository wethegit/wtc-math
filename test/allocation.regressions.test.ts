import { describe, expect, it } from "vitest";
import { Vec2, Vec3, Vec4, Mat2, Mat3, Mat4, Quat } from "../src/index";
import { Plane } from "../src/Plane";
import { Ray } from "../src/Ray";
import { expectArrayClose, random } from "./helpers";

// Bugs that the temporary objects were hiding, found while removing them.

describe("Quat scalar arithmetic", () => {
  // Quat inherited Vec4's scalar methods, which multiplied by a temporary
  // Vec4(s, s, s, s); on a Quat, `multiply` is the quaternion product.
  const q = () => new Quat(0.1, 0.2, 0.3, 0.9);

  it("multiplyScalar and scale scale each component", () => {
    expectArrayClose(q().multiplyScalar(2).array, [0.2, 0.4, 0.6, 1.8]);
    expectArrayClose(q().scale(2).array, [0.2, 0.4, 0.6, 1.8]);
    expectArrayClose(q().multiplyScalarNew(2).array, [0.2, 0.4, 0.6, 1.8]);
  });

  it("negate negates each component", () => {
    expectArrayClose(q().negate().array, [-0.1, -0.2, -0.3, -0.9]);
    expectArrayClose(q().negateNew().array, [-0.1, -0.2, -0.3, -0.9]);
  });

  it("the length setters keep the direction", () => {
    const a = q();
    a.length = 2;
    expect(a.length).toBeCloseTo(2);
    expectArrayClose(a.normaliseNew().array, q().normalise().array);

    const b = q();
    b.lengthSquared = 4;
    expect(b.length).toBeCloseTo(2);
    expectArrayClose(b.normaliseNew().array, q().normalise().array);
  });
});

describe("multiplying a matrix by itself", () => {
  // multiply read `m` after overwriting `this`, so m.multiply(m) mixed old
  // and new elements.
  it("Mat2", () => {
    const m = new Mat2(1, 2, 3, 4);
    const self = m.clone();
    self.multiply(self);
    expectArrayClose(self.array, m.multiplyNew(m.clone()).array);
  });
  it("Mat3", () => {
    const m = new Mat3(1, 2, 3, 4, 5, 6, 7, 8, 10);
    const self = m.clone();
    self.multiply(self);
    expectArrayClose(self.array, m.multiplyNew(m.clone()).array);
  });
  it("Mat4", () => {
    const m = new Mat4(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17);
    const self = m.clone();
    self.multiply(self);
    expectArrayClose(self.array, m.multiplyNew(m.clone()).array);
  });
  it("Quat", () => {
    const q = new Quat(0.1, 0.2, 0.3, 0.9).normalise() as Quat;
    const self = q.clone();
    self.multiply(self);
    expectArrayClose(self.array, q.multiplyNew(q.clone()).array);
  });
});

describe("results match the composed operations they replace", () => {
  const v3 = () => new Vec3(random(), random(), random());

  it("transformByMat accepts a matrix, an array or an { array } object", () => {
    const m4 = Mat4.fromRotation(0.7, [1, 2, 3]).translate([1, -2, 0.5]);
    const m3 = Mat3.fromAngle(0.7).translate([1, -2]);
    const m2 = Mat2.fromAngle(0.7);
    for (let i = 0; i < 10; i++) {
      const p = v3();
      const viaArray = p.transformByMat4New(m4.array);
      expectArrayClose(p.transformByMat4New(m4).array, viaArray.array, 12);
      expectArrayClose(p.transformByMat4New({ array: m4.array }).array, viaArray.array, 12);
      expectArrayClose(p.transformByMat3New(m3).array, p.transformByMat3New(m3.array).array, 12);

      const p4 = new Vec4(p.x, p.y, p.z, 1);
      expectArrayClose(p4.transformByMat4New(m4).array, p4.transformByMat4New(m4.array).array, 12);

      const p2 = p.xy;
      expectArrayClose(p2.transformByMat3New(m3).array, p2.transformByMat3New(m3.array).array, 12);
      expectArrayClose(p2.transformByMat2New(m2).array, p2.transformByMat2New(m2.array).array, 12);
    }
  });

  it("transformByQuat matches rotating by the quaternion's matrix", () => {
    const q = Quat.fromAxisAngle(new Vec3(1, 2, 3).normalise(), 0.7);
    const m = Mat4.fromQuat(q);
    for (let i = 0; i < 10; i++) {
      const p = v3();
      expectArrayClose(p.transformByQuatNew(q).array, p.transformByMat4New(m).array, 10);
      expectArrayClose(p.transformByQuatNew([q.x, q.y, q.z, q.w]).array, p.transformByMat4New(m).array, 10);
      const p4 = new Vec4(p.x, p.y, p.z, 1);
      expectArrayClose(p4.transformByQuatNew(q).array.slice(0, 3), p.transformByMat4New(m).array, 10);
    }
  });

  it("Vec2.getAngle", () => {
    expect(Vec2.getAngle(new Vec2(1, 0), new Vec2(0, 3))).toBeCloseTo(Math.PI / 2);
    expect(Vec2.getAngle(new Vec2(2, 2), new Vec2(-1, -1))).toBeCloseTo(Math.PI);
    expect(Vec2.getAngle(new Vec2(2, 2), new Vec2(1, 1))).toBeCloseTo(0, 6);
    expect(Vec2.getAngle(new Vec2(0, 0), new Vec2(1, 1))).toBeCloseTo(Math.PI / 2);
  });

  it("scalar methods treat NaN as 0, as the temporary vector did", () => {
    expect(new Vec3(1, 2, 3).addScalar(NaN).array).toEqual([1, 2, 3]);
    expect(new Vec2(1, 2).subtractScalar(NaN).array).toEqual([1, 2]);
    expect(new Vec4(1, 2, 3, 4).multiplyScalar(NaN).array).toEqual([0, 0, 0, 0]);
    expect(new Vec3(1, 2, 3).divideScalar(NaN).array).toEqual([0, 0, 0]);
  });

  it("Plane and Ray accept arrays and plain objects as points", () => {
    const plane = new Plane([0, 1, 0], -1);
    expect(plane.distanceTo([0, 3, 0])).toBeCloseTo(2);
    expect(plane.distanceTo({ x: 0, y: 3, z: 0 })).toBeCloseTo(2);
    expect(plane.projectPoint({ x: 1, y: 3, z: 2 }).array).toEqual([1, 1, 2]);
    expect(plane.intersectLine([0, 0, 0], { x: 0, y: 2, z: 0 })?.array).toEqual([0, 1, 0]);

    const ray = new Ray([0, 0, 5], [0, 0, -1]);
    expect(ray.intersectSphere([0, 0, 0], 1)?.array).toEqual([0, 0, 1]);
    expect(ray.intersectBox([-1, -1, -1], { x: 1, y: 1, z: 1 })?.array).toEqual([0, 0, 1]);
    expect(ray.distanceTo({ x: 1, y: 0, z: 0 })).toBeCloseTo(1);
    expect(ray.closestPoint([1, 0, 2]).array).toEqual([0, 0, 2]);
  });

  it("a point passed to Plane or Ray is not changed", () => {
    const p = new Vec3(1, 3, 2);
    new Plane([0, 1, 0], -1).projectPoint(p);
    new Ray([0, 0, 5], [0, 0, -1]).distanceTo(p);
    expect(p.array).toEqual([1, 3, 2]);
  });
});

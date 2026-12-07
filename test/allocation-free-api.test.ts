import { describe, expect, it } from "vitest";
import { Vec2, Vec3, Vec4, Mat2, Mat3, Mat4, Quat } from "../src/index";
import { Color } from "../src/Color";
import { expectArrayClose, random, IDENTITY_3 } from "./helpers";

// The in-place counterparts of methods that return new objects. Each should
// give the same numbers as the allocating form it stands in for.

const randomQuat = () =>
  Quat.fromAxisAngle(new Vec3(random(), random(), random()).normalise(), random(0, 6));

const randomTRS = () =>
  Mat4.fromRotationTranslationScale(
    randomQuat(),
    [random(), random(), random()],
    [random(0.5, 2), random(0.5, 2), random(0.5, 2)],
  );

describe("toArray", () => {
  const cases: [string, { array: number[]; toArray: (out: any, offset?: number) => any }][] = [
    ["Vec2", new Vec2(1, 2)],
    ["Vec3", new Vec3(1, 2, 3)],
    ["Vec4", new Vec4(1, 2, 3, 4)],
    ["Quat", new Quat(0.1, 0.2, 0.3, 0.9)],
    ["Mat2", new Mat2(1, 2, 3, 4)],
    ["Mat3", new Mat3(1, 2, 3, 4, 5, 6, 7, 8, 9)],
    ["Mat4", new Mat4(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16)],
    ["Color", new Color(0.1, 0.2, 0.3, 0.4) as any],
  ];

  it.each(cases)("%s writes the same values as .array and returns out", (_, o) => {
    const out: number[] = [];
    expect(o.toArray(out)).toBe(out);
    expect(out).toEqual(o.array);
  });

  it.each(cases)("%s writes at an offset and leaves the rest alone", (_, o) => {
    const n = o.array.length;
    const out = new Float64Array(n + 3).fill(-1);
    o.toArray(out, 2);
    expect(Array.from(out.subarray(2, 2 + n))).toEqual(o.array);
    expect([out[0], out[1], out[n + 2]]).toEqual([-1, -1, -1]);
  });

  it("fills a Float32Array", () => {
    const buffer = new Float32Array(32);
    const m = randomTRS();
    expect(m.toArray(buffer, 16)).toBe(buffer);
    expectArrayClose(buffer.subarray(16), m.array);
  });
});

describe("lerp on vectors", () => {
  it("matches the static lerp, in place", () => {
    const a2 = new Vec2(1, 2), b2 = new Vec2(5, -2);
    const a3 = new Vec3(1, 2, 3), b3 = new Vec3(5, -2, 0);
    const a4 = new Vec4(1, 2, 3, 4), b4 = new Vec4(5, -2, 0, 1);
    for (const t of [0, 0.25, 1, 1.5, -0.5]) {
      expect(a2.clone().lerp(b2, t).array).toEqual(Vec2.lerp(a2, b2, t).array);
      expect(a3.clone().lerp(b3, t).array).toEqual(Vec3.lerp(a3, b3, t).array);
      expect(a4.clone().lerp(b4, t).array).toEqual(Vec4.lerp(a4, b4, t).array);
    }
    const v = new Vec3(0, 0, 0);
    expect(v.lerp(new Vec3(10, 20, 30), 0.1)).toBe(v);
    expect(v.array).toEqual([1, 2, 3]);
  });

  it("lerpNew leaves the vector unchanged", () => {
    const v = new Vec2(0, 0);
    const r = v.lerpNew(new Vec2(10, 10), 0.5);
    expect(r).not.toBe(v);
    expect(r.array).toEqual([5, 5]);
    expect(v.array).toEqual([0, 0]);
  });
});

describe("resetToVector", () => {
  it("accepts an instance, an object or an array", () => {
    expect(new Vec2().resetToVector(new Vec2(1, 2)).array).toEqual([1, 2]);
    expect(new Vec2().resetToVector({ x: 1, y: 2 }).array).toEqual([1, 2]);
    expect(new Vec2().resetToVector([1, 2]).array).toEqual([1, 2]);

    expect(new Vec3().resetToVector(new Vec3(1, 2, 3)).array).toEqual([1, 2, 3]);
    expect(new Vec3().resetToVector({ x: 1, y: 2, z: 3 }).array).toEqual([1, 2, 3]);
    expect(new Vec3().resetToVector([1, 2, 3]).array).toEqual([1, 2, 3]);

    expect(new Vec4().resetToVector(new Vec4(1, 2, 3, 4)).array).toEqual([1, 2, 3, 4]);
    expect(new Vec4().resetToVector({ x: 1, y: 2, z: 3, w: 4 }).array).toEqual([1, 2, 3, 4]);
    expect(new Vec4().resetToVector([1, 2, 3, 4]).array).toEqual([1, 2, 3, 4]);
    expect(new Vec4().resetToVector(new Quat(0.1, 0.2, 0.3, 0.9)).array).toEqual([0.1, 0.2, 0.3, 0.9]);
  });

  it("fills missing array values as reset does", () => {
    expect(new Vec3(9, 9, 9).resetToVector([1] as any).array).toEqual([1, 0, 0]);
    expect(new Vec4(9, 9, 9, 9).resetToVector([1, NaN] as any).array).toEqual([1, 0, 0, 0]);
    // On a Quat, the missing values come from the identity
    expect(new Quat(0.5, 0.5, 0.5, 0.5).resetToVector([] as any).array).toEqual([0, 0, 0, 1]);
  });

  it("ignores anything that isn't an object or array on Vec3 and Vec4", () => {
    expect(new Vec3(1, 2, 3).resetToVector(undefined as any).array).toEqual([1, 2, 3]);
    expect(new Vec4(1, 2, 3, 4).resetToVector(null as any).array).toEqual([1, 2, 3, 4]);
  });
});

describe("Quat in-place setters", () => {
  it("resetToAxisAngle matches fromAxisAngle", () => {
    const axis = new Vec3(1, 2, 3).normalise();
    const q = new Quat(0.5, 0.5, 0.5, 0.5);
    expect(q.resetToAxisAngle(axis, 1.2)).toBe(q);
    expect(q.array).toEqual(Quat.fromAxisAngle(axis, 1.2).array);
    expect(new Quat().resetToAxisAngle(axis.array as [number, number, number], 1.2).array).toEqual(q.array);
    expect(new Quat().resetToAxisAngle({ x: axis.x, y: axis.y, z: axis.z }, 1.2).array).toEqual(q.array);
  });

  it.each(["XYZ", "YXZ", "ZXY", "ZYX", "YZX", "XZY"])("resetToEuler matches fromEuler for %s", (order) => {
    const e: [number, number, number] = [random(-3, 3), random(-3, 3), random(-3, 3)];
    const q = new Quat(0.5, 0.5, 0.5, 0.5);
    expect(q.resetToEuler(e, order)).toBe(q);
    expect(q.array).toEqual(Quat.fromEuler(e, order).array);
    expect(new Quat().resetToEuler(new Vec3(...e), order).array).toEqual(q.array);
  });

  it("resetToEuler defaults to YXZ and sets the identity for an unknown order", () => {
    const e = new Vec3(0.1, 0.2, 0.3);
    expect(new Quat().resetToEuler(e).array).toEqual(Quat.fromEuler(e, "YXZ").array);
    expect(new Quat(0.5, 0.5, 0.5, 0.5).resetToEuler(e, "nope").array).toEqual([0, 0, 0, 1]);
  });
});

describe("Quat slerp", () => {
  it("matches the static slerp, in place", () => {
    for (let i = 0; i < 20; i++) {
      const a = randomQuat();
      const b = randomQuat();
      const t = random(0, 1);
      const expected = Quat.slerp(a, b, t).array;
      const q = a.clone() as Quat;
      expect(q.slerp(b, t)).toBe(q);
      expect(q.array).toEqual(expected);
    }
  });

  it("takes the shortest path and handles nearly equal rotations", () => {
    const a = randomQuat();
    const flipped = (a.clone() as Quat).negate() as Quat;
    // a and -a are the same rotation, so every step stays on it
    expectArrayClose((a.clone() as Quat).slerp(flipped, 0.5).array, a.array);
    expectArrayClose((a.clone() as Quat).slerp(a, 0.3).array, a.array);
  });

  it("can turn towards itself", () => {
    const q = randomQuat();
    const before = q.array;
    q.slerp(q, 0.5);
    expectArrayClose(q.array, before);
  });

  it("slerpNew leaves the quaternion unchanged", () => {
    const a = randomQuat();
    const b = randomQuat();
    const before = a.array;
    const r = a.slerpNew(b, 0.4);
    expect(r).toBeInstanceOf(Quat);
    expect(r.array).toEqual(Quat.slerp(a, b, 0.4).array);
    expect(a.array).toEqual(before);
  });
});

describe("Mat4 compose and decompose", () => {
  const q = randomQuat();
  const v = new Vec3(1, -2, 3);
  const s = new Vec3(2, 0.5, 1.5);

  it("resetToRotationTranslationScale matches fromRotationTranslationScale", () => {
    const m = randomTRS();
    expect(m.resetToRotationTranslationScale(q, v, s)).toBe(m);
    expect(m.array).toEqual(Mat4.fromRotationTranslationScale(q, v, s).array);
    expect(new Mat4().resetToRotationTranslationScale(q.array as any, v.array as any, s.array as any).array).toEqual(m.array);
  });

  it("composes as T × R × S", () => {
    const expected = Mat4.fromTranslatingVec3(v).multiply(Mat4.fromQuat(q)).scaleByVec3(s);
    expectArrayClose(new Mat4().resetToRotationTranslationScale(q, v, s).array, expected.array);
  });

  it("getTranslation, getScaling and getRotation match the getters and return out", () => {
    const m = Mat4.fromRotationTranslationScale(q, v, s);
    const t = new Vec3(9, 9, 9);
    expect(m.getTranslation(t)).toBe(t);
    expect(t.array).toEqual(m.translation.array);
    const sc = new Vec3();
    expect(m.getScaling(sc)).toBe(sc);
    expect(sc.array).toEqual(m.scaling.array);
    const r = new Quat();
    expect(m.getRotation(r)).toBe(r);
    expect(r.array).toEqual(m.rotation.array);
    expectArrayClose(sc.array, s.array);
    // q and -q are the same rotation
    expect(Math.abs(r.dot(q))).toBeCloseTo(1);
  });

  it("getRotation copes with a zero-length column", () => {
    const m = new Mat4(0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    expect(m.getRotation(new Quat()).array).toEqual(m.rotation.array);
  });
});

describe("determinant", () => {
  it("matches determinantFunction on Mat3 and Mat4", () => {
    for (let i = 0; i < 10; i++) {
      const m4 = new Mat4(...Array.from({ length: 16 }, () => random()));
      expect(m4.determinant).toBe(m4.determinantFunction.determinant);
      const m3 = new Mat3(...Array.from({ length: 9 }, () => random()));
      expect(m3.determinant).toBe(m3.determinantFunction.determinant);
    }
  });

  it("tells you whether invert will work, as the docs show", () => {
    const m = randomTRS();
    const inverse = new Mat4();
    if (m.determinant) inverse.resetToMat4(m).invert();
    expect(inverse.array).toEqual(m.invertNew().array);

    const singular = new Mat4(1, 2, 3, 4, 2, 4, 6, 8, 0, 0, 1, 0, 0, 0, 0, 1);
    expect(singular.determinant).toBe(0);
  });
});

describe("Mat3.resetToNormalMatrix", () => {
  it("matches fromMat4", () => {
    for (let i = 0; i < 10; i++) {
      const m = randomTRS();
      const n = new Mat3(1, 2, 3, 4, 5, 6, 7, 8, 9);
      expect(n.resetToNormalMatrix(m)).toBe(n);
      expect(n.array).toEqual(Mat3.fromMat4(m)!.array);
    }
  });

  it("leaves the matrix unchanged when the 4×4 can't be inverted", () => {
    const singular = new Mat4(1, 2, 3, 4, 2, 4, 6, 8, 0, 0, 1, 0, 0, 0, 0, 1);
    const n = new Mat3();
    n.resetToNormalMatrix(singular);
    expect(n.array).toEqual(IDENTITY_3);
    expect(Mat3.fromMat4(singular)).toBeNull();
  });
});

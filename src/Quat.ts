import { Mat3 } from "./Mat3.js";
import { Vec4, V4Q } from "./Vec4.js";
import type { Vec3Like, Vec4Like } from "./types.js";

const identity: number[] = [0, 0, 0, 1];

const identToIndex = function (v: string): number {
  return ["x", "y", "z", "w"].indexOf(v);
};

const orDefault = function (v: any, ident: string): number {
  return isNaN(v) ? identity[identToIndex(ident)] : Number(v);
};

/**
 * A quaternion for representing 3D rotations, stored as x, y, z and w where
 * w is the scalar (real) part.
 *
 * Quat extends {@link Vec4}, so it inherits the component-wise vector methods
 * (`add`, `scale`, `normalise`, swizzles and so on). Multiplication, the axis
 * rotations, `dot`, `clone` and `reset` are overridden with quaternion
 * behaviour. `inverse` is the quaternion inverse, the same as
 * {@link Quat.invert}, not the component-wise reciprocal it is on Vec4.
 */
class Quat extends Vec4 implements V4Q {
  /**
   * Create a new quaternion. Missing or `NaN` components default to the
   * identity quaternion `(0, 0, 0, 1)`, so `new Quat()` is the identity.
   *
   * @param args The x, y, z and w components, in that order.
   */
  constructor(...args: number[]) {
    super(...args);
    this.reset(...args);
  }

  /**
   * Set the components in place. Missing or `NaN` components are taken from
   * the identity quaternion: x, y and z become 0 and w becomes 1.
   *
   * @param args The x, y, z and w components, in that order.
   * @returns This quaternion, for chaining.
   */
  reset(...args: number[]): V4Q {
    let [x, y, z, w] = args;
    this.x = orDefault(x, "x");
    this.y = orDefault(y, "y");
    this.z = orDefault(z, "z");
    this.w = orDefault(w, "w");

    return this;
  }

  /**
   * Copy the x, y, z and w components of another quaternion or vector into
   * this one, in place.
   *
   * @param q The quaternion to copy from.
   * @returns This quaternion, for chaining.
   */
  resetToQuat(q: V4Q): Quat {
    this.x = q.x;
    this.y = q.y;
    this.z = q.z;
    this.w = q.w;

    return this;
  }

  /**
   * Set this quaternion to a rotation by an angle around an axis, in place:
   * the in-place form of {@link Quat.fromAxisAngle}. The result is
   * `(axis * sin(rad / 2), cos(rad / 2))` in x, y, z, w order. The axis is not
   * normalised for you: pass a unit vector to get a unit quaternion.
   *
   * @param axis The axis to rotate around, as a Vec3, an `{x, y, z}` object or
   * an `[x, y, z]` array. Should be normalised.
   * @param rad The angle in radians.
   * @returns This quaternion, for chaining.
   */
  resetToAxisAngle(axis: Vec3Like, rad: number): Quat {
    let ax: number, ay: number, az: number;
    if (Array.isArray(axis)) [ax, ay, az] = axis;
    else ({ x: ax, y: ay, z: az } = axis);
    rad *= 0.5;
    const s = Math.sin(rad);
    this.x = s * ax;
    this.y = s * ay;
    this.z = s * az;
    this.w = Math.cos(rad);
    return this;
  }

  /**
   * Set this quaternion from Euler angles in radians, in place: the in-place
   * form of {@link Quat.fromEuler}, which describes the orders. An order it
   * doesn't support sets the identity quaternion.
   *
   * @example
   * ```ts
   * // A camera's orientation from its yaw and pitch, every frame
   * camera.rotation.resetToEuler([pitch, yaw, 0]);
   * ```
   *
   * @param euler The angles around the X, Y and Z axes, in radians, as a
   * Vec3, an `{x, y, z}` object or an `[x, y, z]` array.
   * @param order The rotation order.
   * @returns This quaternion, for chaining.
   */
  resetToEuler(euler: Vec3Like, order: string = "YXZ"): Quat {
    let ex: number, ey: number, ez: number;
    if (Array.isArray(euler)) [ex, ey, ez] = euler;
    else ({ x: ex, y: ey, z: ez } = euler);

    const sx = Math.sin(ex * 0.5);
    const cx = Math.cos(ex * 0.5);
    const sy = Math.sin(ey * 0.5);
    const cy = Math.cos(ey * 0.5);
    const sz = Math.sin(ez * 0.5);
    const cz = Math.cos(ez * 0.5);

    if (order === "XYZ") {
      this.x = sx * cy * cz + cx * sy * sz;
      this.y = cx * sy * cz - sx * cy * sz;
      this.z = cx * cy * sz + sx * sy * cz;
      this.w = cx * cy * cz - sx * sy * sz;
    } else if (order === "YXZ") {
      this.x = sx * cy * cz + cx * sy * sz;
      this.y = cx * sy * cz - sx * cy * sz;
      this.z = cx * cy * sz - sx * sy * cz;
      this.w = cx * cy * cz + sx * sy * sz;
    } else if (order === "ZXY") {
      this.x = sx * cy * cz - cx * sy * sz;
      this.y = cx * sy * cz + sx * cy * sz;
      this.z = cx * cy * sz + sx * sy * cz;
      this.w = cx * cy * cz - sx * sy * sz;
    } else if (order === "ZYX") {
      this.x = sx * cy * cz - cx * sy * sz;
      this.y = cx * sy * cz + sx * cy * sz;
      this.z = cx * cy * sz - sx * sy * cz;
      this.w = cx * cy * cz + sx * sy * sz;
    } else if (order === "YZX") {
      this.x = sx * cy * cz + cx * sy * sz;
      this.y = cx * sy * cz + sx * cy * sz;
      this.z = cx * cy * sz - sx * sy * cz;
      this.w = cx * cy * cz - sx * sy * sz;
    } else if (order === "XZY") {
      this.x = sx * cy * cz - cx * sy * sz;
      this.y = cx * sy * cz - sx * cy * sz;
      this.z = cx * cy * sz + sx * sy * cz;
      this.w = cx * cy * cz + sx * sy * sz;
    } else {
      this.reset();
    }

    return this;
  }

  /**
   * Spherical linear interpolation from this quaternion towards another, in
   * place: the in-place form of {@link Quat.slerp | Quat.slerp},
   * which describes how it handles the shortest path and nearly equal
   * rotations. `t` is not clamped, and the result is not normalised.
   *
   * @example
   * ```ts
   * // Turn a little further towards a target orientation each frame
   * orientation.slerp(target, 0.1);
   * ```
   *
   * @param q The rotation to turn towards, reached (or its negation) when `t` is 1.
   * @param t The interpolation amount, usually from 0 to 1.
   * @returns This quaternion, for chaining.
   */
  slerp(q: V4Q, t: number): Quat {
    const x1 = this.x, y1 = this.y, z1 = this.z, w1 = this.w;
    let x2 = q.x, y2 = q.y, z2 = q.z, w2 = q.w;
    let dot = x1 * x2 + y1 * y2 + z1 * z2 + w1 * w2;

    // Ensure shortest path by flipping q if dot is negative
    if (dot < 0) {
      dot = -dot;
      x2 = -x2; y2 = -y2; z2 = -z2; w2 = -w2;
    }

    let scale0: number, scale1: number;
    if (1 - dot > 1e-6) {
      const theta = Math.acos(dot);
      const sinTheta = Math.sin(theta);
      scale0 = Math.sin((1 - t) * theta) / sinTheta;
      scale1 = Math.sin(t * theta) / sinTheta;
    } else {
      // Quaternions are very close — linear interpolation is safe
      scale0 = 1 - t;
      scale1 = t;
    }

    this.x = scale0 * x1 + scale1 * x2;
    this.y = scale0 * y1 + scale1 * y2;
    this.z = scale0 * z1 + scale1 * z2;
    this.w = scale0 * w1 + scale1 * w2;
    return this;
  }

  /**
   * Like {@link Quat#slerp | slerp}, but returns a new quaternion and leaves this one unchanged.
   *
   * @param q The rotation to turn towards.
   * @param t The interpolation amount, usually from 0 to 1.
   * @returns A new Quat.
   */
  slerpNew(q: V4Q, t: number): Quat {
    return new Quat(this.x, this.y, this.z, this.w).slerp(q, t);
  }

  /**
   * Create a copy of this quaternion.
   *
   * @returns A new Quat with the same components.
   */
  clone(): V4Q {
    return new Quat(this.x, this.y, this.z, this.w);
  }

  /**
   * The components as a comma-separated string.
   *
   * @returns A string in the form `"x, y, z, w"`.
   */
  toString() {
    return `${this.x}, ${this.y}, ${this.z}, ${this.w}`;
  }

  /**
   * Multiply this quaternion by another (the Hamilton product `this × q`),
   * in place. The result applies the rotation `q` first, then this one.
   *
   * @param q The quaternion to multiply by, on the right.
   * @returns This quaternion, for chaining.
   */
  multiply(q: V4Q): V4Q {
    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const qx = q.x;
    const qy = q.y;
    const qz = q.z;
    const qw = q.w;

    this.x = ax * qw + aw * qx + ay * qz - az * qy;
    this.y = ay * qw + aw * qy + az * qx - ax * qz;
    this.z = az * qw + aw * qz + ax * qy - ay * qx;
    this.w = aw * qw - ax * qx - ay * qy - az * qz;

    return this;
  }

  /**
   * Like `multiply`, but returns a new quaternion and leaves this one
   * unchanged.
   *
   * @param q The quaternion to multiply by, on the right.
   * @returns A new Quat holding `this × q`.
   */
  multiplyNew(q: V4Q): V4Q {
    return this.clone().multiply(q);
  }

  /**
   * Rotate this quaternion around its local X axis, in place. Equivalent to
   * multiplying on the right by a quaternion of `rad` radians about X.
   *
   * @param origin Ignored. Present to match the {@link Vec4.rotateX} signature.
   * @param rad The angle in radians.
   * @returns This quaternion, for chaining.
   */
  rotateX(origin: V4Q, rad: number): V4Q {
    rad *= 0.5;

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const s = Math.sin(rad),
      c = Math.cos(rad);

    this.x = ax * c + aw * s;
    this.y = ay * c + az * s;
    this.z = az * c - ay * s;
    this.w = aw * c - ax * s;

    return this;
  }

  /**
   * Rotate this quaternion around its local Y axis, in place. Equivalent to
   * multiplying on the right by a quaternion of `rad` radians about Y.
   *
   * @param origin Ignored. Present to match the {@link Vec4.rotateY} signature.
   * @param rad The angle in radians.
   * @returns This quaternion, for chaining.
   */
  rotateY(origin: V4Q, rad: number): V4Q {
    rad *= 0.5;

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const s = Math.sin(rad),
      c = Math.cos(rad);

    this.x = ax * c - az * s;
    this.y = ay * c + aw * s;
    this.z = az * c + ax * s;
    this.w = aw * c - ay * s;

    return this;
  }

  /**
   * Rotate this quaternion around its local Z axis, in place. Equivalent to
   * multiplying on the right by a quaternion of `rad` radians about Z.
   *
   * @param origin Ignored. Present to match the {@link Vec4.rotateZ} signature.
   * @param rad The angle in radians.
   * @returns This quaternion, for chaining.
   */
  rotateZ(origin: V4Q, rad: number): V4Q {
    rad *= 0.5;

    const ax = this.x;
    const ay = this.y;
    const az = this.z;
    const aw = this.w;
    const s = Math.sin(rad),
      c = Math.cos(rad);

    this.x = ax * c + ay * s;
    this.y = ay * c - ax * s;
    this.z = az * c + aw * s;
    this.w = aw * c - az * s;

    return this;
  }

  /**
   * The dot product of this quaternion and another. For unit quaternions this
   * is the cosine of half the angle between the two rotations; its sign shows
   * whether they lie in the same hemisphere.
   *
   * @param q The other quaternion.
   * @returns The sum of the products of the matching components.
   */
  dot(q: V4Q): number {
    return this.x * q.x + this.y * q.y + this.z * q.z + this.w * q.w;
  }

  /**
   * Conjugate the quaternion in place by negating x, y and z. For a unit
   * quaternion this is the inverse rotation.
   *
   * @returns This quaternion, for chaining.
   */
  conjugate(): Quat {
    this.x = -this.x;
    this.y = -this.y;
    this.z = -this.z;
    return this;
  }

  /**
   * Like `conjugate`, but returns a new quaternion and leaves this one
   * unchanged.
   *
   * @returns A new, conjugated Quat.
   */
  conjugateNew(): Quat {
    return (this.clone() as Quat).conjugate();
  }

  /**
   * Invert the quaternion in place: the conjugate divided by the squared
   * length. Works for quaternions that are not normalised. A zero quaternion
   * is left unchanged.
   *
   * @returns This quaternion, for chaining.
   */
  invert(): Quat {
    const dot = this.dot(this);
    if (dot === 0) return this;
    const inv = 1 / dot;
    this.x = -this.x * inv;
    this.y = -this.y * inv;
    this.z = -this.z * inv;
    this.w = this.w * inv;
    return this;
  }

  /**
   * Like `invert`, but returns a new quaternion and leaves this one unchanged.
   *
   * @returns A new, inverted Quat.
   */
  invertNew(): Quat {
    return (this.clone() as Quat).invert();
  }

  /**
   * Alias of {@link Quat.invert}: the quaternion inverse, in place. Unlike
   * `Vec4.inverse`, this is not the reciprocal of each component.
   *
   * @returns This quaternion, for chaining.
   */
  inverse(): Quat {
    return this.invert();
  }

  /**
   * Alias of {@link Quat.invertNew}: returns the quaternion inverse as a new
   * quaternion and leaves this one unchanged.
   *
   * @returns A new, inverted Quat.
   */
  inverseNew(): Quat {
    return this.invertNew();
  }

  // Getters and setters

  /**
   * The w component a unit quaternion would have, given this one's x, y and z:
   * `sqrt(|1 - x² - y² - z²|)`. Always 0 or positive. Does not read or change
   * the stored w. Read-only.
   */
  get normalW(): number {
    return Math.sqrt(
      Math.abs(1.0 - this.x * this.x - this.y * this.y - this.z * this.z)
    );
  }

  // Static methods

  /**
   * Create an identity quaternion, `(0, 0, 0, 1)`, which represents no
   * rotation.
   *
   * @returns A new Quat.
   */
  static identity(): Quat {
    return new Quat(0, 0, 0, 1);
  }

  /**
   * Spherical linear interpolation between two quaternions. Takes the
   * shortest path: if the dot product is negative, `q2` is negated first.
   * When the quaternions are nearly equal (`1 - dot` at or below 1e-6) it
   * falls back to linear interpolation. `t` is not clamped, and the inputs
   * should be normalised; the result is not normalised afterwards.
   *
   * @param q1 The start rotation, returned when `t` is 0.
   * @param q2 The end rotation, returned (or its negation) when `t` is 1.
   * @param t The interpolation amount, usually from 0 to 1.
   * @returns A new Quat.
   */
  static slerp(q1: Quat, q2: Quat, t: number): Quat {
    return new Quat(q1.x, q1.y, q1.z, q1.w).slerp(q2, t);
  }

  /**
   * Create a new Quat from a loosely typed value, as {@link Vec4.interpolate}
   * does: a number for all four components, a comma-separated string, an
   * `[x, y, z, w]` array, or any object with x, y, z and w.
   *
   * @param v The value to convert.
   * @returns A new Quat.
   */
  static interpolate(v: Vec4Like | number | string): Quat {
    const r = Vec4.interpolate(v);
    return new Quat(r.x, r.y, r.z, r.w);
  }

  /**
   * Linearly interpolate between two quaternions, component by component.
   * The result isn't normalised; use {@link Quat.slerp} for an even rotation,
   * or normalise the result.
   *
   * @param q1 The start quaternion, returned when `t` is 0.
   * @param q2 The end quaternion, returned when `t` is 1.
   * @param t The interpolation amount, usually from 0 to 1.
   * @returns A new Quat.
   */
  static lerp(q1: V4Q, q2: V4Q, t: number): Quat {
    return new Quat(
      q1.x + t * (q2.x - q1.x),
      q1.y + t * (q2.y - q1.y),
      q1.z + t * (q2.z - q1.z),
      q1.w + t * (q2.w - q1.w)
    );
  }

  /**
   * The angle of the rotation that takes one unit quaternion to another, in
   * radians, from 0 to π. Computed as `acos(2 * dot(a, b)² - 1)`, so `q` and
   * `-q`, which are the same rotation, give the same result. Unlike
   * {@link Vec4.getAngle}, this is not the angle between two 4D vectors.
   *
   * @param a The first unit quaternion.
   * @param b The second unit quaternion.
   * @returns The angle in radians.
   */
  static getAngle(a: V4Q, b: V4Q): number {
    const dot = a.dot(b);
    return Math.acos(Math.min(1, Math.max(-1, 2 * dot * dot - 1)));
  }

  /**
   * Create a quaternion that rotates by an angle around an axis. The result
   * is `(axis * sin(rad / 2), cos(rad / 2))` in x, y, z, w order. The axis is
   * not normalised for you: pass a unit vector to get a unit quaternion.
   *
   * @param axis The axis to rotate around, as a Vec3 or `[x, y, z]` array.
   * Should be normalised.
   * @param rad The angle in radians.
   * @returns A new Quat.
   */
  static fromAxisAngle(axis: Vec3Like, rad: number): Quat {
    return new Quat().resetToAxisAngle(axis, rad);
  }

  /**
   * Create a quaternion from Euler angles in radians.
   *
   * The order string names the axes in the order the rotation matrices are
   * multiplied, matching three.js: `"XYZ"` gives `Rx × Ry × Rz`, which is an
   * intrinsic rotation about X, then the new Y, then the new Z (or extrinsic
   * Z, then Y, then X). Supported orders are `"XYZ"`, `"YXZ"`, `"ZXY"`,
   * `"ZYX"`, `"YZX"` and `"XZY"`; any other string returns the identity
   * quaternion.
   *
   * @param euler The angles around the X, Y and Z axes, in radians, as a Vec3
   * or `[x, y, z]` array.
   * @param order The rotation order.
   * @returns A new Quat.
   */
  static fromEuler(euler: Vec3Like, order: string = "YXZ"): Quat {
    return new Quat().resetToEuler(euler, order);
  }
}

export { Quat };

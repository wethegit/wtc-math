import { Vec3 } from "./Vec3.js";
import type { Vec3Like } from "./types.js";

/**
 * @internal
 * Read a `Vec3Like` without allocating. A Vec3 is returned as it is; an array
 * or `{ x, y, z }` object is copied into `out` by the same rules as
 * {@link Vec3.interpolate}; anything else goes through `Vec3.interpolate`.
 * The caller must not change or keep the result.
 */
const readVec3 = function (v: Vec3Like, out: Vec3): Vec3 {
  if (v instanceof Vec3) return v;
  if (Array.isArray(v)) return out.reset(v[0], v[1], v[2]);
  if (typeof v === "object") return out.reset(v.x, v.y, v.z);
  return Vec3.interpolate(v);
};

export { readVec3 };

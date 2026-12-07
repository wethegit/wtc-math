const conversionFactor = 180 / Math.PI;

const radianToDegrees = function(radian:number):number {
	return radian * conversionFactor;
}

const degreesToRadian = function(degrees:number):number {
	return degrees / conversionFactor;
}

export { radianToDegrees, degreesToRadian };

// Reading a matrix's elements without building its `.array`. A Mat2, Mat3 or
// Mat4 is read through its element getters into a reused scratch array; a
// plain array is used as it is; any other `{ array }` object falls back to
// its `array`. Each result is only valid until the next call of the same
// function, so read it straight away.

type Mat2Elements = { a11: number; a12: number; a21: number; a22: number };
type Mat3Elements = Mat2Elements & { a13: number; a23: number; a31: number; a32: number; a33: number };
type Mat4Elements = Mat3Elements & {
  a14: number; a24: number; a34: number; a41: number; a42: number; a43: number; a44: number;
};
type MatLike = { array: number[] } | number[];

const scratch2: number[] = [0, 0, 0, 0];
const scratch3: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
const scratch4: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

/** @internal The elements of a 2×2 matrix in column-major order. */
const mat2Elements = function (m: MatLike): ArrayLike<number> {
  if (Array.isArray(m)) return m;
  if ("a22" in m && !("a23" in m)) {
    const e = m as unknown as Mat2Elements;
    scratch2[0] = e.a11; scratch2[1] = e.a12;
    scratch2[2] = e.a21; scratch2[3] = e.a22;
    return scratch2;
  }
  return m.array;
};

/** @internal The elements of a 3×3 matrix in column-major order. */
const mat3Elements = function (m: MatLike): ArrayLike<number> {
  if (Array.isArray(m)) return m;
  if ("a33" in m && !("a44" in m)) {
    const e = m as unknown as Mat3Elements;
    scratch3[0] = e.a11; scratch3[1] = e.a12; scratch3[2] = e.a13;
    scratch3[3] = e.a21; scratch3[4] = e.a22; scratch3[5] = e.a23;
    scratch3[6] = e.a31; scratch3[7] = e.a32; scratch3[8] = e.a33;
    return scratch3;
  }
  return m.array;
};

/** @internal The elements of a 4×4 matrix in column-major order. */
const mat4Elements = function (m: MatLike): ArrayLike<number> {
  if (Array.isArray(m)) return m;
  if ("a44" in m) {
    const e = m as unknown as Mat4Elements;
    scratch4[0] = e.a11; scratch4[1] = e.a12; scratch4[2] = e.a13; scratch4[3] = e.a14;
    scratch4[4] = e.a21; scratch4[5] = e.a22; scratch4[6] = e.a23; scratch4[7] = e.a24;
    scratch4[8] = e.a31; scratch4[9] = e.a32; scratch4[10] = e.a33; scratch4[11] = e.a34;
    scratch4[12] = e.a41; scratch4[13] = e.a42; scratch4[14] = e.a43; scratch4[15] = e.a44;
    return scratch4;
  }
  return m.array;
};

export { mat2Elements, mat3Elements, mat4Elements };

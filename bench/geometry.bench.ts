import { describe } from "vitest";
import { Vec3 } from "wtc-math";
import { Plane } from "wtc-math/plane";
import { Ray } from "wtc-math/ray";
import { batch, measure, random } from "./helpers";

const plane = new Plane([0.2, 1, 0.1], -0.5);
const box = { min: new Vec3(-1, -1, -1), max: new Vec3(1, 1, 1) };
const centre = new Vec3(0, 0, 0);

const rays = batch(
  () => new Ray([random(-4, 4), random(-4, 4), random(-4, 4)], [random(), random(), random()]),
);
const points = batch(() => new Vec3(random(), random(), random()));
const ends = batch(() => new Vec3(random(), random(), random()));

describe("Ray", () => {
  measure("at", () => {
    let total = 0;
    for (const r of rays) total += r.at(2).x;
    return total;
  });
  measure("distanceTo", () => {
    let total = 0;
    for (let i = 0; i < rays.length; i++) total += rays[i].distanceTo(points[i]);
    return total;
  });
  measure("intersectSphere", () => {
    let total = 0;
    for (const r of rays) total += r.intersectSphere(centre, 1)?.x ?? 0;
    return total;
  });
  measure("intersectBox", () => {
    let total = 0;
    for (const r of rays) total += r.intersectBox(box.min, box.max)?.x ?? 0;
    return total;
  });
  measure("intersectPlane", () => {
    let total = 0;
    for (const r of rays) total += r.intersectPlane(plane)?.x ?? 0;
    return total;
  });
});

describe("Plane", () => {
  measure("distanceTo", () => {
    let total = 0;
    for (const p of points) total += plane.distanceTo(p);
    return total;
  });
  measure("projectPoint", () => {
    let total = 0;
    for (const p of points) total += plane.projectPoint(p).x;
    return total;
  });
  measure("intersectLine", () => {
    let total = 0;
    for (let i = 0; i < points.length; i++) total += plane.intersectLine(points[i], ends[i])?.x ?? 0;
    return total;
  });
});

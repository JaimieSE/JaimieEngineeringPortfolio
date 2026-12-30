import { describe, expect, test } from "vitest";
import { gaps, indexAt, parseRecording, runs, valueAt } from "@/lib/telemetry";
import { dashboardSession, syntheticRecording } from "../fixtures/recording";

const parse = (o: unknown) => parseRecording(JSON.stringify(o));
const channel = (samples: unknown[], extra = {}) => parse({ source: "synthetic", channels: [{ name: "c", samples, ...extra }] });

describe("parsing", () => {
  test("shifts every part to one clock that starts at zero, and sorts events", () => {
    const r = parse(syntheticRecording());
    expect(r.pose!.t[0]).toBe(0);
    expect(r.duration).toBeCloseTo(59.9);
    expect(r.events.map((e) => e.t)).toEqual([5, 30, 34]);
    expect(r.channels.map((c) => c.t[c.t.length - 1])).toEqual([59, 59.5, 39.5]);
    expect(r.skipped).toBe(0);
  });

  test("leaves out malformed, repeated and out-of-order samples, and counts them", () => {
    const r = channel([[0, 1], [1, "2"], [null, 3], "x", [2, 4], [2, 5], [1.5, 6], [3, 7], [4]]);
    expect(r.channels[0].v).toEqual([1, 4, 7]);
    expect(r.skipped).toBe(6);
  });

  test("absent parts stay absent", () => {
    const r = parse({ source: "recorded", events: [{ t: 7, label: "Only this" }] });
    expect(r).toMatchObject({ pose: null, map: null, channels: [], duration: 0 });
  });

  test.each([
    ["NaN", '{"source":"recorded","channels":[{"name":"a","samples":[[0,NaN]]}]}', /null, not NaN/],
    ["a list", "[]", /top level/],
    ["no source", '{"events":[{"t":1,"label":"a"}]}', /"source"/],
    ["nothing usable", '{"source":"recorded","channels":[{"name":"a","samples":[]}]}', /no usable/],
    ["nameless channel", '{"source":"recorded","channels":[{"samples":[[0,1]]}]}', /Channel 1/],
    ["bad maxGap", '{"source":"recorded","channels":[{"name":"a","maxGap":0,"samples":[[0,1]]}]}', /maxGap/],
    ["ragged map", '{"source":"recorded","events":[{"t":1,"label":"a"}],"map":{"resolution":1,"origin":[0,0],"rows":["##","#"]}}', /equal length/],
  ])("explains a file with %s", (_, json, message) => {
    expect(() => parseRecording(json)).toThrow(message);
  });
});

describe("reading a moment", () => {
  const { channels: [c], duration } = channel([[0, 10], [1, 20], [2, null], [3, 30], [9, 40]], { maxGap: 1.5 });

  test("finds the sample at or before a time", () => {
    expect([-1, 0, 0.99, 1, 100].map((t) => indexAt(c.t, t))).toEqual([-1, 0, 0, 1, 4]);
  });

  test("holds the last sample, never interpolates, and gives up after maxGap", () => {
    expect([-1, 0, 0.5, 1, 2, 2.9, 3, 4.5, 4.6, 9, 11].map((t) => valueAt(c, t))).toEqual([null, 10, 10, 20, null, null, 30, 30, null, 40, null]);
  });

  test("gaps and runs agree with what is read", () => {
    expect(gaps(c, duration)).toEqual([[2, 3], [4.5, 9]]);
    expect(runs(c)).toEqual([[0, 1], [3, 3], [4, 4]]);
  });

  test("a late start and an early end are gaps too", () => {
    const r = parse({ source: "synthetic", events: [{ t: 0, label: "a" }, { t: 10, label: "b" }], channels: [{ name: "c", maxGap: 1, samples: [[2, 1], [3, 1]] }] });
    expect(gaps(r.channels[0], r.duration)).toEqual([[0, 2], [4, 10]]);
  });

  test("a single sample has no typical interval, so it holds", () => {
    expect(valueAt(channel([[0, 5]]).channels[0], 1000)).toBe(5);
  });
});

describe("dashboard sessions", () => {
  const r = parse(dashboardSession());

  test("only a robot session counts as recorded, and an unlabelled one is refused", () => {
    expect(r.source).toBe("synthetic");
    expect(parse(dashboardSession("ros")).source).toBe("recorded");
    expect(() => parse(dashboardSession("unknown"))).toThrow(/robot or the simulator/);
    expect(() => parse({ ...dashboardSession(), version: 2 })).toThrow(/version 1/);
  });

  test("times become seconds from the start, and channels without data are dropped", () => {
    expect(r).toMatchObject({ title: "Test session", duration: 19.5, skipped: 0 });
    expect(r.events).toEqual([{ t: 0, label: "Recording started" }, { t: 8.5, label: "Telemetry lost", detail: "Error" }]);
    expect(r.channels.map((c) => c.name)).toEqual(["Speed", "Link delay, round trip", "Distance travelled", "Explored area", "Rate of /scan"]);
  });

  test("values repeated while the link was down are not shown as data", () => {
    for (const c of r.channels) expect([valueAt(c, 7.5), valueAt(c, 10), valueAt(c, 14.5)].map((v) => v === null)).toEqual([false, true, false]);
  });

  test("positions from a second frame are left out, and the viewer is told", () => {
    expect(valueAt(r.pose!, 1.5)).toBeNull();
    expect(valueAt(r.pose!, 2.5)).toEqual({ x: 2, y: 1, yaw: 0 });
    expect(r.note).toMatch(/odom frame are left out/);
  });
});

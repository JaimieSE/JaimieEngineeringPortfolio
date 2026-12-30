/** A made-up test pattern. It is not a robot run, and no value in it stands for a measurement. */
export function syntheticRecording() {
  const T0 = 1000;
  const steps = (n: number, dt: number) => Array.from({ length: n }, (_, i) => i * dt);
  const at = (t: number) => Number((T0 + t).toFixed(3));
  const num = (n: number) => Number(n.toFixed(3));
  return {
    title: "Synthetic test pattern",
    source: "synthetic",
    pose: {
      // A figure of eight with samples missing between 30 s and 34 s.
      samples: steps(600, 0.1).filter((t) => t < 30 || t >= 34).map((t) => {
        const a = (t / 60) * 2 * Math.PI;
        return [at(t), num(5 + 3.6 * Math.sin(a)), num(3 + 2 * Math.sin(2 * a)), num(Math.atan2(4 * Math.cos(2 * a), 3.6 * Math.cos(a)))];
      }),
    },
    channels: [
      { name: "Test temperature", unit: "°C", samples: steps(60, 1).map((t) => [at(t), num(50 + 10 * Math.sin(t / 9))]) },
      // Irregular intervals, with nothing between 30 s and 34 s.
      { name: "Test scan rate", unit: "Hz", maxGap: 1, samples: steps(120, 0.5).filter((t) => t < 30 || t >= 34).map((t, i) => [at(t + (i % 3) * 0.1), num(10 + ((i * 7) % 5) / 10)]) },
      // Ends early, and holds one explicit null.
      { name: "Test latency", unit: "ms", samples: steps(80, 0.5).map((t, i) => [at(t), i === 20 ? null : num(20 + ((i * 13) % 17))]) },
    ],
    events: [
      { t: at(30), label: "Test dropout starts", detail: "Position and scan rate stop here on purpose." },
      { t: at(5), label: "Test event" },
      { t: at(34), label: "Test dropout ends", incident: "bb-006" },
    ],
    map: {
      resolution: 0.1,
      origin: [0, 0],
      rows: Array.from({ length: 60 }, (_, r) => Array.from({ length: 100 }, (_, c) => (r === 0 || r === 59 || c === 0 || c === 99 ? "#" : r < 8 && c > 84 ? "?" : ".")).join("")),
    },
  };
}

"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Key, Legend } from "@/components/simulations/plot";
import { Instrument, Readout } from "@/components/ui/instrument";
import { incidents } from "@/content/incidents";
import { indexAt, parseRecording, RecordingError, valueAt, type Recording } from "@/lib/telemetry";
import { ChannelTrace, extent, RunMap } from "./charts";

const SPEEDS = [0.5, 1, 2, 5, 10];
const MAX_MB = 50;

const clock = (s: number) => `${Math.floor(s / 60)}:${(Math.floor(s * 10 + 1e-6) / 10 % 60).toFixed(1).padStart(4, "0")}`;
const short = (n: number) => String(Number(n.toPrecision(4)));

export function MissionReplay() {
  const [recording, setRecording] = useState<Recording | null>(null);
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);

  async function open(file: File | undefined) {
    if (!file) return;
    try {
      if (file.size > MAX_MB * 1e6) throw new RecordingError(`This file is larger than ${MAX_MB} MB. Export fewer samples.`);
      setRecording(parseRecording(await file.text()));
      setProblem("");
    } catch (e) {
      setProblem(e instanceof RecordingError ? e.message : "This file could not be read.");
    }
  }

  return (
    <Instrument
      title="Mission replay"
      subtitle="Position, sensor channels and events from one run, on one timeline."
      legend={recording && (
        <Legend>
          <Key name="Robot"><path d="M18 6L5 11L8 6L5 1Z" className="fill-signal" /></Key>
          <Key name="Path"><path d="M0 6H22" className="stroke-titanium" strokeWidth={2} /></Key>
          <Key name="Channel"><path d="M0 6H22" className="stroke-mint" strokeWidth={2} /></Key>
          <Key name="No data"><path d="M0 0H22V12H0Z" fill="#1d2327" /><path d="M2 12L10 0M10 12L18 0M18 12L22 6" stroke="#6a757b" strokeWidth={1.5} /></Key>
        </Legend>
      )}
      noticeTitle={recording ? "About this recording" : "Status"}
      notice={!recording
        ? "Waiting for a log from a real run, approved for publishing. No position, temperature or sensor history is shown until then."
        : recording.source === "synthetic"
          ? "This file is marked as synthetic. It is test data, not a robot run, and says nothing about how the Lite3 performed."
          : "This file was opened from your device. It is not part of this portfolio and has not been checked by it."}
    >
      <input ref={input} type="file" accept=".json,application/json" hidden aria-label="Recording file" onChange={(e) => { open(e.target.files?.[0]); e.target.value = ""; }} />
      {!recording && (
        <div className="panel grid gap-x-10 gap-y-5 p-5 sm:p-7 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h4 className="font-display text-2xl leading-tight font-medium tracking-tight">No mission recording is published yet</h4>
            <p className="mt-2 max-w-[60ch] text-muted-dark">The replay works and is ready for one. If you have a recording file, you can open it here. It stays in your browser and is not uploaded.</p>
          </div>
          <button type="button" className="key" onClick={() => input.current?.click()}>Open a recording file</button>
        </div>
      )}
      {problem && <p role="alert" className="mt-3 border-l-4 border-signal bg-[#171b1f] px-4 py-3">{problem}</p>}
      {recording && <Player key={recording.title + recording.duration} recording={recording} onOpen={() => input.current?.click()} onClose={() => { setRecording(null); setProblem(""); }} />}
    </Instrument>
  );
}

function Player({ recording, onOpen, onClose }: { recording: Recording; onOpen: () => void; onClose: () => void }) {
  const { duration, channels, events, pose, map, skipped, note } = recording;
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const ranges = useMemo(() => channels.map((c) => extent(c.v)), [channels]);
  const hatch = useId();
  const root = useRef<HTMLDivElement>(null);

  // The button that opened the file is gone, so focus moves to what replaced it.
  useEffect(() => root.current?.focus({ preventScroll: true }), []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let before = performance.now();
    const tick = (now: number) => {
      // Capped, so returning to a hidden tab does not skip ahead.
      const step = (Math.min(Math.max(now - before, 0), 250) / 1000) * speed;
      before = now;
      setT((s) => Math.min(s + step, duration));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, duration]);

  const ended = t >= duration;
  const running = playing && !ended;
  if (playing && ended) setPlaying(false);

  const seek = (to: number) => setT(Math.min(Math.max(to, 0), duration));
  const position = pose && valueAt(pose, t);
  const current = indexAt(events.map((e) => e.t), t);
  const share = duration ? (t / duration) * 100 : 0;

  return (
    <div ref={root} tabIndex={-1} role="group" aria-label={recording.title} className="grid gap-3 outline-none sm:gap-4">
      <svg width={0} height={0} className="absolute" aria-hidden="true">
        <defs><pattern id={hatch} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width={8} height={8} fill="#1d2327" /><path d="M0 0V8" stroke="#6a757b" strokeWidth={2} /></pattern></defs>
      </svg>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h4 className="font-display text-xl font-medium">{recording.title}</h4>
          {recording.source === "synthetic" && <p className="bg-signal px-2.5 py-0.5 text-sm font-semibold text-carbon">Test data, not a robot run</p>}
        </div>
        <div className="flex">
          <button type="button" className="key" onClick={onOpen}>Open another file</button>
          <button type="button" className="key -ml-px" onClick={onClose}>Close</button>
        </div>
      </div>
      {skipped > 0 && <p className="text-sm text-muted-dark">{skipped} {skipped === 1 ? "entry was" : "entries were"} left out because {skipped === 1 ? "it was" : "they were"} malformed or out of order.</p>}
      {note && <p className="text-sm text-muted-dark">{note}</p>}

      <div className="panel p-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="button" className="key key-primary min-w-24" disabled={!duration} onClick={() => { if (ended) setT(0); setPlaying(!running); }}>{running ? "Pause" : "Play"}</button>
          <div role="group" aria-label="Playback speed" className="on-dark flex bg-transparent! pt-px pl-px">
            {SPEEDS.map((s) => <button key={s} type="button" className="seg px-3! tabular-nums" aria-pressed={speed === s} onClick={() => setSpeed(s)}>{s}×</button>)}
          </div>
          <p className="font-mono text-sm tabular-nums sm:ml-auto">{clock(t)} / {clock(duration)}</p>
        </div>
        <div className="relative mt-2">
          <input
            type="range" className="fader relative z-1" aria-label="Time" aria-valuetext={`${clock(t)} of ${clock(duration)}`}
            style={{ "--fill": `${share}%` } as CSSProperties}
            min={0} max={duration || 1} step="any" value={t} disabled={!duration}
            onChange={(e) => seek(Number(e.target.value))}
            onKeyDown={(e) => {
              const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key];
              if (by) { e.preventDefault(); seek(t + (by * duration) / 100); }
            }}
          />
          <div className="pointer-events-none absolute inset-x-[7px] top-0 h-2.5" aria-hidden="true">
            {events.map((e, i) => <span key={i} className="absolute inset-y-0 -ml-px w-0.5 bg-ceramic" style={{ left: `${duration ? (e.t / duration) * 100 : 0}%` }} />)}
          </div>
        </div>
      </div>

      <div className="grid items-start gap-3 sm:gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="grid gap-3 sm:gap-4">
          <div className="panel p-3 sm:p-4">
            <Heading value={pose && (position ? `${position.x.toFixed(2)}, ${position.y.toFixed(2)} m` : "No data")}>Position</Heading>
            {pose || map ? <RunMap recording={recording} t={t} /> : <Absent>This recording has no position data.</Absent>}
            {pose && <p className="mt-2 text-sm text-muted-dark">Heading {position?.yaw != null ? `${Math.round((position.yaw * 180) / Math.PI)}°` : "not available"}</p>}
          </div>
          <div className="panel p-3 sm:p-4">
            <Heading>Events</Heading>
            {events.length ? (
              <ol className="max-h-80 divide-y divide-[#323a40] overflow-y-auto">
                {events.map((e, i) => {
                  const incident = incidents.find((k) => k.id === e.incident);
                  return (
                    <li key={i} className={`border-l-4 pl-3 ${i === current ? "border-l-signal" : "border-l-transparent"}`}>
                      <button type="button" aria-current={i === current || undefined} className="group flex min-h-11 w-full items-center gap-4 py-1.5 text-left" onClick={() => seek(e.t)}>
                        <span className="font-mono text-sm text-mint tabular-nums">{clock(e.t)}</span>
                        <span className="min-w-0 font-medium break-words decoration-signal decoration-2 underline-offset-4 group-hover:underline">{e.label}</span>
                      </button>
                      {(e.detail || incident) && (
                        <p className="pb-3 text-sm break-words text-muted-dark">{e.detail} {incident && <Link className="link inline-block py-1 text-ceramic" href={`/black-box#${incident.id}`}>{incident.title}</Link>}</p>
                      )}
                    </li>
                  );
                })}
              </ol>
            ) : <Absent>This recording has no events.</Absent>}
          </div>
        </div>
        <div className="grid gap-3 sm:gap-4">
          {!channels.length && <div className="panel p-3 sm:p-4"><Heading>Channels</Heading><Absent>This recording has no sensor channels.</Absent></div>}
          {channels.map((c, i) => {
            const value = valueAt(c, t);
            const range = ranges[i];
            return (
              <div key={i} className="panel p-3 sm:p-4">
                <Heading value={value === null ? "No data" : `${short(value)} ${c.unit}`}>{c.name}</Heading>
                {range ? (
                  <div className="grid grid-cols-[3.25rem_1fr] gap-x-2">
                    <div className="flex flex-col justify-between text-right font-mono text-xs text-muted-dark tabular-nums"><span>{short(range[1])}</span>{range[0] !== range[1] && <span>{short(range[0])}</span>}</div>
                    <div className="relative h-22 border-b border-l border-[#465057] bg-[#0d1012]" role="img" aria-label={`${c.name}, from ${short(range[0])} to ${short(range[1])} ${c.unit} over the run.`}>
                      <ChannelTrace channel={c} duration={duration} hatch={hatch} />
                      <span className="absolute inset-y-0 -ml-px w-0.5 bg-signal" style={{ left: `${share}%` }} />
                    </div>
                  </div>
                ) : <Absent>Every sample in this channel is empty.</Absent>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Heading({ value, children }: { value?: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-3 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1">
      <h5 className="min-w-0 font-medium break-words">{children}</h5>
      {value && <Readout live={value !== "No data"}>{value}</Readout>}
    </div>
  );
}

const Absent = ({ children }: { children: ReactNode }) => <p className="text-sm text-muted-dark">{children}</p>;

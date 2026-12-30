/** Generic, illustrative hardware drawings for the DalLegs instrument. Not the robot and not its CAD. */

const r2 = (n: number) => Math.round(n * 100) / 100;

function Stops({ of }: { of: [offset: number, color: string][] }) {
  return of.map(([offset, color]) => <stop key={offset} offset={offset} stopColor={color} />);
}

/** Paint shared by the parts. Every SVG needs its own copy, because paint in a hidden SVG does not resolve. */
export function HardwareDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-steel`}>
        <Stops of={[[0, "#3d454a"], [0.12, "#7e898f"], [0.32, "#eef1f1"], [0.48, "#aab3b7"], [0.8, "#59636a"], [1, "#2b3135"]]} />
      </linearGradient>
      <linearGradient id={`${id}-motor`}>
        <Stops of={[[0, "#0b0d0f"], [0.14, "#2d3439"], [0.32, "#6d777d"], [0.46, "#3a4247"], [0.82, "#171b1e"], [1, "#07090a"]]} />
      </linearGradient>
      <linearGradient id={`${id}-coil`}>
        <Stops of={[[0, "#5c1e08"], [0.14, "#b8410f"], [0.34, "#ff8450"], [0.5, "#f4581f"], [0.82, "#a13a10"], [1, "#471505"]]} />
      </linearGradient>
      <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
        <Stops of={[[0, "#d7dcdd"], [0.12, "#a3acb0"], [0.55, "#6d777c"], [1, "#363d42"]]} />
      </linearGradient>
      <linearGradient id={`${id}-back`} x1="0" y1="0" x2="1" y2="1">
        <Stops of={[[0, "#4b545a"], [0.5, "#2f363b"], [1, "#20262a"]]} />
      </linearGradient>
      <linearGradient id={`${id}-plate`} x1="0" y1="0" x2="1" y2="1">
        <Stops of={[[0, "#e6eaea"], [0.28, "#b4bcbf"], [0.55, "#8d979b"], [0.72, "#a5aeb2"], [1, "#5f696e"]]} />
      </linearGradient>
      <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
        <Stops of={[[0, "#ffffff"], [0.5, "#8d979b"], [1, "#333a3e"]]} />
      </linearGradient>
      <radialGradient id={`${id}-knob`} cx="0.36" cy="0.3" r="0.8">
        <Stops of={[[0, "#fbfcfc"], [0.35, "#b3bbbe"], [0.75, "#5d676c"], [1, "#2a3034"]]} />
      </radialGradient>
      <radialGradient id={`${id}-shade`}>
        <stop offset={0.35} stopColor="#000" stopOpacity={0.7} />
        <stop offset={1} stopColor="#000" stopOpacity={0} />
      </radialGradient>
      <clipPath id={`${id}-coilclip`}><path d="M-30 -29H30V29H-30Z" /></clipPath>
    </defs>
  );
}

/** Socket-head screw. */
function Screw({ id, x, y, r = 3.6 }: { id: string; x: number; y: number; r?: number }) {
  const hex = [0, 60, 120, 180, 240, 300].map((a) => {
    const t = ((a + 15) * Math.PI) / 180;
    return `${r2(x + Math.cos(t) * r * 0.5)} ${r2(y + Math.sin(t) * r * 0.5)}`;
  });
  return (
    <g>
      <circle cx={x + 0.5} cy={y + 0.8} r={r + 0.9} fill="#000" opacity={0.45} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}-knob)`} stroke="#23292d" strokeWidth={0.5} />
      <path d={`M${hex.join("L")}Z`} fill="#15191c" />
    </g>
  );
}

/**
 * Winch seen from the front: vertical drum in a bracket, gearbox and motor on one side.
 * Local origin is where the cable leaves the drum. `turn` is the drum angle in radians.
 */
export function Winch({ id, turn }: { id: string; turn: number }) {
  const pitch = 5.8;
  const phase = (((turn / (2 * Math.PI)) % 1) + 1) % 1;
  const rows = Array.from({ length: 14 }, (_, i) => r2(-38 + (i + phase) * pitch));
  // Notches on the flange rims travel round the drum; only the near side is drawn.
  const notches = Array.from({ length: 12 }, (_, i) => turn + (i * Math.PI) / 6)
    .filter((a) => Math.cos(a) > 0.12)
    .map((a) => ({ x: r2(Math.sin(a) * 39), w: r2(Math.cos(a) * 5) }));
  return (
    <g>
      <ellipse cx={5} cy={36} rx={76} ry={98} fill={`url(#${id}-shade)`} />

      {/* Rear plate */}
      <path d="M-46 -54H46L55 -45V46L44 62V84L36 92H-36L-44 84V62L-55 46V-45Z" fill={`url(#${id}-back)`} stroke="#0a0c0e" />
      <path d="M-45.5 -52.500H45.500L53.5 -44.5" fill="none" stroke="#99a3a7" strokeWidth={1} opacity={0.8} />
      <path d="M-53.5 -44V45.5" stroke="#7c868b" strokeWidth={0.8} opacity={0.6} />
      <Screw id={id} x={-48.5} y={-28} r={3} /><Screw id={id} x={48.5} y={-28} r={3} />
      <Screw id={id} x={-48.5} y={26} r={3} /><Screw id={id} x={48.5} y={26} r={3} />

      {/* Drum recess, shaft and drum */}
      <path d="M-43 -42H43V42H-43Z" fill="#0b0e10" />
      <path d="M-7 -44H7V44H-7Z" fill={`url(#${id}-steel)`} />
      <path d="M-30 -29H30V29H-30Z" fill={`url(#${id}-coil)`} />
      <g clipPath={`url(#${id}-coilclip)`} fill="none">
        {rows.map((y, i) => (
          <g key={i}>
            <path d={`M-30 ${y}Q0 ${r2(y + 5)} 30 ${r2(y + 2.9)}`} stroke="#431404" strokeWidth={1.5} opacity={0.8} />
            <path d={`M-24 ${r2(y + 2.6)}Q0 ${r2(y + 6.4)} 14 ${r2(y + 6)}`} stroke="#ffc3a6" strokeWidth={1} opacity={0.55} />
          </g>
        ))}
        <path d="M-30 -29H30V-24H-30Z" fill="#000" opacity={0.4} />
      </g>
      {[-38, 29].map((y) => (
        <g key={y}>
          <rect x={-40} y={y} width={80} height={9} rx={1.8} fill={`url(#${id}-steel)`} stroke="#14181a" strokeWidth={0.7} />
          {notches.map((n) => <rect key={n.x} x={r2(n.x - n.w / 2)} y={y + 2.2} width={n.w} height={4.6} rx={0.8} fill="#1a1f22" opacity={0.75} />)}
          <path d={`M-38 ${y + 0.9}H38`} stroke="#fff" strokeWidth={0.8} opacity={0.45} />
        </g>
      ))}

      {/* Bearing plates */}
      <path d="M-11 -61L-9 -63H9L11 -61V-52H-11Z" fill={`url(#${id}-steel)`} stroke="#14181a" strokeWidth={0.7} />
      <path d="M-55 -52H55V-43.500L51 -41H-51L-55 -43.500Z" fill={`url(#${id}-bar)`} stroke="#0f1214" strokeWidth={0.8} />
      <path d="M-55 41H55V49L51 52H-51L-55 49Z" fill={`url(#${id}-bar)`} stroke="#0f1214" strokeWidth={0.8} />
      {[-51, 42].map((y) => <path key={y} d={`M-54 ${y}H54`} stroke="#fff" strokeWidth={0.8} opacity={0.5} />)}
      {[-42, -26, 26, 42].map((x) => <Screw key={x} id={id} x={x} y={-46.5} r={2.3} />)}
      {[-42, 42].map((x) => <Screw key={x} id={id} x={x} y={46.5} r={2.3} />)}

      {/* Gearbox */}
      <path d="M-27 52H27V68H-27Z" fill={`url(#${id}-steel)`} stroke="#14181a" strokeWidth={0.7} />
      <path d="M-27 60H27" stroke="#1a1f22" strokeWidth={1.1} opacity={0.7} />
      <path d="M-27 61.200H27" stroke="#fff" strokeWidth={0.6} opacity={0.4} />
      <path d="M-34 68H34V74H-34Z" fill={`url(#${id}-steel)`} stroke="#14181a" strokeWidth={0.7} />

      {/* Motor body with cooling fins, terminal box and lead */}
      <path d="M-47 97C-61 99 -62 114 -56 126" fill="none" stroke="#060809" strokeWidth={4.6} strokeLinecap="round" />
      <path d="M-47.5 96C-61 98 -62.5 113 -57 125" fill="none" stroke="#4d575d" strokeWidth={1.1} strokeLinecap="round" />
      <path d="M-47 84L-44 81H-29V104H-44L-47 101Z" fill={`url(#${id}-back)`} stroke="#0a0c0e" strokeWidth={0.8} />
      <path d="M-44 82H-31" stroke="#87929a" strokeWidth={0.8} opacity={0.7} />
      <path d="M-31 74H31V114H-31Z" fill={`url(#${id}-motor)`} stroke="#0a0c0e" strokeWidth={0.8} />
      {[79, 84, 89, 94, 99, 104, 109].map((y) => (
        <g key={y}>
          <path d={`M-31 ${y}H31`} stroke="#050607" strokeWidth={1.7} opacity={0.85} />
          <path d={`M-30 ${y + 1.3}H30`} stroke="#a9b2b5" strokeWidth={0.5} opacity={0.35} />
        </g>
      ))}
      <path d="M-33 114H33V120L27 126H-27L-33 120Z" fill={`url(#${id}-steel)`} stroke="#14181a" strokeWidth={0.7} />
      <path d="M-33 114H33V120L27 126H-27L-33 120Z" fill="#101316" opacity={0.35} />
    </g>
  );
}

/** Guide pulley on its mounting tab, centred on the cable anchor. */
export function PulleyMount({ id }: { id: string }) {
  return (
    <g>
      <circle cx={1} cy={3} r={21} fill={`url(#${id}-shade)`} />
      <path d="M-24 -8L-16 -15H7L15 -7V7L7 14H-16L-24 7Z" fill={`url(#${id}-back)`} stroke="#0a0c0e" />
      <path d="M-23.5 -7.500L-15.7 -14H6.5" fill="none" stroke="#99a3a7" strokeWidth={0.9} opacity={0.8} />
      <Screw id={id} x={-17.5} y={0} r={2.3} />
    </g>
  );
}

export function Pulley({ id, turn }: { id: string; turn: number }) {
  return (
    <g>
      <circle r={11.5} fill={`url(#${id}-knob)`} stroke="#0f1214" strokeWidth={0.9} />
      <circle r={9} fill="none" stroke="#20262a" strokeWidth={0.8} opacity={0.6} />
      <g transform={`rotate(${r2((turn * 180) / Math.PI % 360)})`} fill="#14181b">
        {[0, 90, 180, 270].map((a) => <circle key={a} cx={6.2} r={1.7} transform={`rotate(${a})`} />)}
      </g>
      <circle r={3.3} fill={`url(#${id}-knob)`} stroke="#14181a" strokeWidth={0.7} />
      <circle r={1.1} fill="#14181b" />
    </g>
  );
}

/** Plate with a central pin. Each cable ends on a link that swings about that pin, so both cables aim at the target point. */
export function Carriage({ id, links }: { id: string; links: { angle: number; reach: number }[] }) {
  return (
    <g>
      <rect x={-30} y={-27} width={66} height={68} rx={16} fill={`url(#${id}-shade)`} />
      <path d="M-18 -25H18L25 -18V18L18 25H-18L-25 18V-18Z" fill="#23292d" transform="translate(1.5 2.5)" />
      <path d="M-18 -25H18L25 -18V18L18 25H-18L-25 18V-18Z" fill={`url(#${id}-plate)`} stroke={`url(#${id}-edge)`} strokeWidth={1.3} />
      <path d="M-15.5 -21.500H15.500L21.5 -15.500V15.500L15.5 21.500H-15.500L-21.5 15.500V-15.500Z" fill="none" stroke="#3d454a" strokeWidth={0.7} opacity={0.55} />
      <g stroke="#f7f9f9" strokeWidth={0.9} fill="#1b2023">
        <rect x={-7} y={15.2} width={14} height={4.4} rx={2.2} strokeOpacity={0.55} />
        <rect x={-19.6} y={-6} width={4.4} height={12} rx={2.2} strokeOpacity={0.55} />
        <rect x={15.2} y={-6} width={4.4} height={12} rx={2.2} strokeOpacity={0.55} />
      </g>
      {[[-16, -16], [16, -16], [-16, 16], [16, 16]].map(([x, y]) => <Screw key={`${x}${y}`} id={id} x={x} y={y} r={3.4} />)}
      <circle r={11.5} fill="#14181b" opacity={0.35} cx={0.8} cy={1.4} />
      {links.map(({ angle, reach }, i) => reach > 9 && (
        <g key={i} transform={`rotate(${r2(angle)})`}>
          <path d={`M0 -4.500H${r2(reach - 5)}A5 5 0 0 1 ${r2(reach - 5)} 5.500H0Z`} fill="#000" opacity={0.4} transform="translate(1 1.5)" />
          <path d={`M0 -4.500H${r2(reach - 4.5)}A4.5 4.5 0 0 1 ${r2(reach - 4.5)} 4.500H0Z`} fill={`url(#${id}-bar)`} stroke="#171b1e" strokeWidth={0.8} />
          <circle cx={r2(reach - 5)} r={2.1} fill="#ff632b" stroke="#3b1406" strokeWidth={0.9} />
        </g>
      ))}
      <circle r={8.5} fill={`url(#${id}-knob)`} stroke="#171b1e" strokeWidth={0.9} />
      <circle r={5} fill="#171b1e" />
      <circle r={2.2} fill="#8accb5" />
    </g>
  );
}

/** Laid cable. `feed` slides the strand highlights so the cable reads as moving through the pulley. */
export function Cable({ d, feed, width = 4 }: { d: string; feed: number; width?: number }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke="#000" strokeWidth={width + 2} opacity={0.4} transform="translate(1.5 2.5)" />
      <path d={d} stroke="#6b240b" strokeWidth={width} />
      <path d={d} stroke="#ff632b" strokeWidth={width * 0.7} />
      <path d={d} stroke="#ffc3a6" strokeWidth={width * 0.28} strokeLinecap="butt" strokeDasharray="3 2.5" strokeDashoffset={r2(feed)} opacity={0.85} />
    </g>
  );
}

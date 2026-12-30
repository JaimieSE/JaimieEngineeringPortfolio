const paths: Record<string, React.ReactNode> = {
  lidar: <><path d="M7 11a5 5 0 0 1 10 0v2H7zM6 13h12v4H6zM8 20h8" /><path d="M3 8l-1.5-1M21 8l1.5-1M12 3V1.5" /></>,
  camera: <><path d="M2.5 8h19v8.5h-19z" /><circle cx="7.5" cy="12.2" r="2" /><circle cx="16.5" cy="12.2" r="2" /></>,
  slam: <><path d="M3 3h7v5M3 3v18h6M14 3h7v18h-8v-6" /><path d="M8 13l3-2 3 1" /><circle cx="6.5" cy="14" r="1.4" /></>,
  perception: <><path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5" /><path d="M8 9h8v6H8z" /></>,
  nav2: <><circle cx="5" cy="19" r="2" /><path d="M7 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7" /><path d="M14 2l3.5 3L14 8" /></>,
  exploration: <><circle cx="12" cy="12" r="9.5" /><path d="M16 8l-2.4 5.6L8 16l2.4-5.6z" /></>,
  locomotion: <><path d="M3 8h17l1.5 3H17M7 8v0M5 9l-2 5 2 6M9 10l-1.5 4 1.5 6M15 10l-2 4 2 6M19 11l-1.5 3 1.5 6" /></>,
  watchdog: <><path d="M12 2l8.5 3v6c0 5.5-3.5 9-8.5 11-5-2-8.5-5.5-8.5-11V5z" /><path d="M8 12l3 3 5-6" /></>,
  pi: <><path d="M6 6h12v12H6z" /><path d="M9.5 9.5h5v5h-5zM9 6V2.5M15 6V2.5M9 21.5V18M15 21.5V18M6 9H2.5M6 15H2.5M21.5 9H18M21.5 15H18" /></>,
  nuc: <><path d="M3 7l9-4 9 4v10l-9 4-9-4z" /><path d="M3 7l9 4 9-4M12 11v10" /></>,
};

export const NodeIcon = ({ id, className = "size-5" }: { id: string; className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 fill-none stroke-current ${className}`} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">{paths[id]}</svg>
);

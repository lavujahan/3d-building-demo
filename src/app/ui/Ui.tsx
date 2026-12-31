import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useStore } from '../../store';
import { act, ref } from '../actions';
import { highlights, materials, project, trust } from '../../project';
import { floorFacts, toCheck, totalText } from '../../details.js';
import { rooms } from '../../structure.js';
import { tourStops } from '../../tour.js';

const btn = 'glass rounded-full px-4 min-h-11 text-sm whitespace-nowrap text-cream hover:border-gold transition-colors';
const bar = 'glass pointer-events-auto rounded-full'; // dark rounded bar that holds a row of buttons
const item = 'rounded-full px-3.5 min-h-10 text-sm whitespace-nowrap text-cream transition-colors hover:text-gold';
const round = 'flex h-11 min-w-11 items-center justify-center gap-2 rounded-full text-sm font-semibold whitespace-nowrap no-underline shadow-[0_2px_10px_#0006] transition-[filter] hover:brightness-110 lg:px-4';
const lit = '[text-shadow:0_0_2px_#000c,0_1px_8px_#000c]'; // white text straight on the picture
const on = '!bg-gold !text-panel font-semibold';
const name = (k: 'all' | 0 | 1) => (k === 'all' ? 'Whole building' : floorFacts[k].name);

export function Ui() {
  const s = useStore();
  useEffect(() => { const f = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; const q = useStore.getState(); if (q.panel) useStore.setState({ panel: null }); else if (q.mode !== 'orbit') act.back(); else if (q.cut) act.cut(false); else if (q.quad) act.quad(false); else if (q.apart) act.apart(false); else if (q.floor !== 'all') act.floor('all'); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
  if (!s.ready || s.opening) return null;
  const inside = s.mode !== 'orbit';
  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto">
      <Markers />
      {s.quad && !inside && ['Top', 'Road front', 'Right side', '3D'].map((t, i) => <span key={t} className="glass absolute rounded px-2 py-1 text-xs" style={{ left: i % 2 ? 'calc(50% + 10px)' : 10, top: i < 2 ? 'calc(50% - 36px)' : 'calc(50% + 10px)' }}>{t}</span>)}
      {s.quad && !inside && <><i className="absolute inset-y-0 left-1/2 w-px bg-panel/60" /><i className="absolute inset-x-0 top-1/2 h-px bg-panel/60" /></>}
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-black/50 to-transparent" />
      <header className="absolute left-4 top-3 max-w-[calc(100vw-140px)] sm:left-5 sm:top-4">
        <div className={lit}><h1 className="m-0 font-serif text-lg font-normal leading-tight text-white sm:text-xl">{project.name}</h1><p className="m-0 text-xs text-white">{project.place}</p></div>
        {!inside && <div className="mt-2 flex gap-2"><button aria-label="Highlights" title="Highlights" aria-pressed={s.panel === 'highlights'} className={`${round} !px-0 w-11 ${s.panel === 'highlights' ? 'bg-gold text-panel' : 'bg-panel/86 text-gold'}`} onClick={() => act.panel('highlights')}><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.600 2.900 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500l-5.900 3.100 1.200-6.500L2.500 9.500l6.600-.900Z" /></svg></button><button aria-label="Our promises" title="Our promises" aria-pressed={s.panel === 'trust'} className={`${round} !px-0 w-11 ${s.panel === 'trust' ? 'bg-gold text-panel' : 'bg-panel/86 text-gold'}`} onClick={() => act.panel('trust')}><Icon size={23} d={shield} /></button><button aria-label="Quality materials" title="Quality materials" aria-pressed={s.panel === 'materials'} className={`${round} !px-0 w-11 ${s.panel === 'materials' ? 'bg-gold text-panel' : 'bg-panel/86 text-gold'}`} onClick={() => act.panel('materials')}><Icon size={23} d={bricks} /></button>
          {project.position && <a className={`${btn} flex items-center no-underline`} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${project.position.lat},${project.position.lng}&heading=${project.position.heading}`}>Street View</a>}</div>}
      </header>
      <nav aria-label="Contact" className="absolute right-3 top-3 grid grid-cols-2 gap-2 sm:right-4 sm:flex sm:top-4">
        {project.whatsapp && <a aria-label="WhatsApp" title="WhatsApp" className={`${round} bg-[#187f42] text-white`} target="_blank" rel="noreferrer" href={`https://wa.me/${project.whatsapp}?text=${encodeURIComponent(project.message)}`}><Icon d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.600-1.200A9 9 0 1 0 12 3Zm-3 5.500c.6-.6 1.200-.3 1.500.4l.5 1.200-.8 1c.7 1.400 1.600 2.300 3 3l1-.8 1.200.5c.7.3 1 .9.4 1.500-1 1-2.500.9-4.300-.2-1.500-.9-2.500-2-3.200-3.300-.6-1.300-.4-2.500.7-3.300Z" /><span className="hidden lg:inline">WhatsApp</span></a>}
        {project.phone && <a aria-label={`Call ${project.phoneShown}`} title={`Call ${project.phoneShown}`} className={`${round} bg-gold text-panel`} href={`tel:${project.phone}`}><Icon d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z" /><span className="hidden lg:inline">{project.phoneShown}</span></a>}
        {project.instagram && <a aria-label="Instagram" title="Instagram" className={`${round} bg-[linear-gradient(45deg,#c2410c,#be185d_50%,#7e22ce)] text-white`} target="_blank" rel="noreferrer" href={`https://www.instagram.com/${project.instagram}/`}><Icon d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Zm4 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm4.900-1.200v.4" /><span className="hidden lg:inline">Instagram</span></a>}
        {project.location && <a aria-label="Location on Google Maps" title="Location on Google Maps" className={`${round} bg-cream text-panel`} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${project.location.lat},${project.location.lng}`}><Icon d="M12 21.500S5 15 5 9.800a7 7 0 0 1 14 0C19 15 12 21.500 12 21.500Zm0-14.200a2.600 2.600 0 1 0 0 5.200 2.600 2.600 0 0 0 0-5.200Z" /><span className="hidden lg:inline">Location</span></a>}
      </nav>
      {!inside && <nav aria-label="Floors" className={`${bar} absolute right-3 top-1/2 flex -translate-y-1/2 flex-col gap-0.5 p-1 sm:right-4`}>{(['all', 1, 0] as const).map((k) => <button key={k} title={name(k)} aria-label={name(k)} aria-pressed={s.floor === k} className={`${item} !px-0 w-10 ${s.floor === k ? on : ''}`} onClick={() => act.floor(k)}>{k === 'all' ? 'All' : floorFacts[k].key}</button>)}</nav>}
      {s.panel && <Panel />}
      {s.hint && <p className="glass absolute left-1/2 top-[38%] m-0 w-max max-w-[80vw] -translate-x-1/2 rounded-lg px-4 py-3 text-center text-sm">{s.hint}</p>}
      {s.speed && <p className="glass absolute left-3 top-40 m-0 rounded px-2 py-1 text-xs">{s.speed}</p>}
      <footer className="absolute inset-x-0 bottom-0 pb-[max(4px,env(safe-area-inset-bottom))]">
        {inside ? <Inside /> : <><Now /><Menu /></>}
        <p className="m-0 mt-1 px-3 text-center text-[10px] leading-tight text-white/90 [text-shadow:0_0_3px_#000,0_0_3px_#000]">Built from the supplied floor plans. Heights, finishes, furniture, garden, road and trees are illustrative.</p>
      </footer>
    </div>
  );
}
const shield = 'M12 2.800 4.500 5.500v5.700c0 4.700 3.100 8.200 7.500 10 4.400-1.800 7.500-5.300 7.500-10V5.500ZM8.500 11.800l2.500 2.500 4.600-4.800';
const trustIcons = {
  camera: 'M3.500 5.200 17.800 9l-1.500 5.600L2 10.800ZM17.300 10.800l3.200.900-.700 2.600-3.200-.900M8.500 12.600l-1.200 4.400H3M3 14.500v5',
  tools: 'M14.800 6.200a4.300 4.300 0 0 1 5.500-1.700l-2.700 2.700.300 2 2 .300 1-1a4.300 4.300 0 0 1-5.800 4.200l-6.800 6.800a2.100 2.100 0 0 1-3-3l6.800-6.800a4.300 4.300 0 0 1 2.700-3.500Z',
  badge: 'M12 3a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM9.200 9.600l2 2 3.700-3.900M8 15l-1.500 6.500L12 18.800l5.500 2.700L16 15',
  rupee: 'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19ZM8.500 7h7M8.500 10.200h7M8.500 7H11a3.100 3.100 0 0 1 0 6.300H8.500l5 4.200',
  list: 'M5.500 2.800h13v18.400l-2.200-1.500-2.100 1.500-2.200-1.500-2.200 1.500-2.100-1.500-2.200 1.500ZM8.800 7.500h6.400M8.800 11h6.400M8.800 14.500h3.500',
};
const bricks = 'M3 5h18v14H3ZM3 9.700h18M3 14.300h18M9 5v4.700M15 5v4.700M6 9.700v4.600M12 9.700v4.600M18 9.700v4.600M9 14.300V19M15 14.300V19';
const Icon = ({ d, size = 19 }: { d: string; size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.700" strokeLinejoin="round" strokeLinecap="round" aria-hidden><path d={d} /></svg>;

function Now() {
  const s = useStore(), f = s.floor === 'all' ? null : floorFacts[s.floor], total = totalText;
  return <div className="mb-2 flex flex-wrap items-end gap-2 px-4 sm:px-5">
    <div className={`${lit} mr-2`}><p className="m-0 font-serif text-2xl leading-tight text-white">{name(s.floor)}</p><p className="m-0 text-sm text-white">{f ? f.rows[0][1] : total}</p></div>
    {f && <button className={`${btn} ${s.panel === 'details' ? on : ''}`} onClick={() => act.panel('details')}>Engineering details</button>}
    {s.cut && <div className="glass flex items-center gap-3 rounded-full px-4"><label className="flex min-h-11 items-center gap-2 text-sm">Cut <input aria-label="Cut position" type="range" min={0} max={1} step={0.005} value={s.cutPos} onChange={(e) => act.cutPos(+e.target.value)} className="w-32 sm:w-52" /></label><button className="min-h-11 px-1 text-sm text-gold" onClick={act.cutTurn}>Turn 90°</button></div>}
    {s.apart && <label className="glass flex min-h-11 items-center gap-2 rounded-full px-4 text-sm">Spacing <input aria-label="Spacing between floors" type="range" min={0.1} max={1} step={0.01} value={s.gap} onChange={(e) => act.gap(+e.target.value)} className="w-32 sm:w-52" /></label>}
  </div>;
}
function Menu() {
  const s = useStore(), box = useRef<HTMLDivElement>(null), plain = !s.cut && !s.quad && !s.apart;
  const [more, setMore] = useState([false, false]), slide = (d: number) => box.current!.scrollBy({ left: d * box.current!.clientWidth * 0.7, behavior: 'smooth' });
  useEffect(() => { const el = box.current!, f = () => { const l = el.scrollLeft > 4, r = el.scrollLeft < el.scrollWidth - el.clientWidth - 4; setMore((m) => (m[0] === l && m[1] === r ? m : [l, r])); }; f(); const o = new ResizeObserver(f); o.observe(el); el.addEventListener('scroll', f, { passive: true }); return () => { o.disconnect(); el.removeEventListener('scroll', f); }; }, []);
  useEffect(() => { const el = box.current!; const f = (e: WheelEvent) => { if (el.scrollWidth > el.clientWidth && e.deltaY) { el.scrollLeft += e.deltaY; e.preventDefault(); } }; el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f); }, []);
  useEffect(() => { const el = box.current!, b = el.querySelector<HTMLElement>('[aria-pressed=true]'); if (b) el.scrollLeft = b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2; }, []); // show the button of the view we start in
  const items: [string, () => void, boolean][] = [
    ['Walk inside', act.walk, false], ['Tour', act.tour, false], ['Open roof', () => act.floor(s.floor === 1 ? 'all' : 1), s.floor === 1], ['Evening', act.evening, s.evening && s.view !== 'night'], ['Night lights', act.night, s.view === 'night'],
    ['Sky view', () => act.view('sky'), plain && s.view === 'sky'], ['3D plan', () => act.view('plan'), s.view === 'plan'], ['Surroundings', () => act.view('around'), s.view === 'around'],
    ['Road front', () => act.view('front'), s.view === 'front'], ['Right side', () => act.view('right'), s.view === 'right'], ['Rear', () => act.view('rear'), s.view === 'rear'], ['Left side', () => act.view('left'), s.view === 'left'], ['Top', () => act.view('top'), s.view === 'top'],
    ['Cut view', () => act.cut(), s.cut], ['Floors apart', () => act.apart(), s.apart], ['4 views', () => act.quad(), s.quad],
  ];
  return <div className="flex px-3 sm:px-4"><div className={`${bar} relative mx-auto max-w-full overflow-hidden`}><div ref={box} role="toolbar" aria-label="Views" className="no-bar relative flex touch-pan-x gap-0.5 overflow-x-auto overscroll-contain p-1" onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const b = [...box.current!.querySelectorAll('button')], i = b.indexOf(document.activeElement as HTMLButtonElement); b[i + d]?.focus(); e.preventDefault(); }}>
    {items.map(([t, f, a]) => <button key={t} aria-pressed={a} className={`${item} shrink-0 ${a ? on : ''}`} onClick={(e) => { e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); f(); }}>{t}</button>)}</div>
    {more.map((m, i) => m && <span key={i} className={`pointer-events-none absolute inset-y-0 flex w-14 ${i ? 'right-0 justify-end bg-linear-to-l' : 'left-0 bg-linear-to-r'} from-panel from-50% to-transparent`}><button tabIndex={-1} aria-label={i ? 'More buttons' : 'Earlier buttons'} className="hidden w-9 text-xl hover:text-gold sm:block" onClick={() => slide(i ? 1 : -1)}>{i ? '›' : '‹'}</button></span>)}
  </div></div>;
}
function Inside() {
  const s = useStore(), room: any = rooms.flat().find((r: any) => r.id === s.room);
  const hold = (k: string) => ({ onPointerDown: (e: any) => { e.preventDefault(); act.hold(k, true); }, onPointerUp: () => act.hold(k, false), onPointerLeave: () => act.hold(k, false), onPointerCancel: () => act.hold(k, false), onContextMenu: (e: any) => e.preventDefault() });
  const pad = `${btn} !min-h-13 w-13 !px-0 touch-none text-xl`;
  return <div className="flex items-end justify-between gap-3 px-3 pb-1">
    <div className="flex flex-wrap items-end gap-2">
      {room && <div className="glass rounded-2xl px-4 py-2"><p className="m-0 font-serif">{room.name}</p><p className="m-0 text-xs text-cream/75">{room.label} · {project.roomPictures ? 'drag to look around' : 'drag to look, arrows to walk'}</p></div>}
      {s.mode === 'tour' && <div className="glass w-60 rounded-2xl px-4 py-2"><p className="m-0 font-serif">{s.tourName}</p><p className="m-0 text-xs text-cream/75">Stop {Math.max(1, tourStops.indexOf(s.tourName) + 1)} of {tourStops.length}</p><div className="mt-1.5 h-1 rounded bg-white/15"><div className="h-full rounded bg-gold" style={{ width: `${s.tourAt * 100}%` }} /></div></div>}
      <button className={btn} onClick={act.back}>{s.mode === 'tour' ? 'Stop' : s.mode === 'room' ? 'Close room' : 'Go outside'}</button>
      <button aria-pressed={s.evening} className={`${btn} ${s.evening ? on : ''}`} onClick={act.evening}>Evening</button>
    </div>
    {(s.mode === 'walk' || (s.mode === 'room' && !project.roomPictures)) && <div className="grid shrink-0 grid-cols-3 gap-1.5"><span /><button aria-label="Walk forward" className={pad} {...hold('f')}>↑</button><span /><button aria-label="Step left" className={pad} {...hold('l')}>←</button><button aria-label="Walk back" className={pad} {...hold('b')}>↓</button><button aria-label="Step right" className={pad} {...hold('r')}>→</button></div>}
  </div>;
}
function Markers() {
  const floor = useStore((s) => s.floor), hide = useStore((s) => s.mode !== 'orbit' || s.quad || !!s.panel && innerWidth < 760);
  useEffect(() => { ref.stage?.invalidate(); }, [floor, hide]);
  if (floor === 'all' || hide) return null;
  return <>{(rooms[floor] as any[]).filter((r) => !r.hidden).map((r) => <button key={r.id} aria-label={`Look around ${r.name}`} title={`${r.name} ${r.label}`} ref={(el) => { if (el) ref.stage?.labels.set(r.id, el); else ref.stage?.labels.delete(r.id); }} className="marker" onClick={() => act.room(r.id)}>
    <span className="full glass block rounded-md px-2 py-1 text-center text-[11px] leading-tight whitespace-nowrap hover:border-gold"><b className="block font-semibold text-gold">{r.name}</b>{r.label}</span><span className="dot block h-4 w-4 rounded-full border-2 border-panel bg-gold" /></button>)}</>;
}
function Panel() {
  const s = useStore(), close = useRef<HTMLButtonElement>(null); useEffect(() => close.current?.focus(), [s.panel]);
  const title = s.panel === 'highlights' ? 'Highlights' : s.panel === 'trust' ? 'Our promises' : s.panel === 'materials' ? 'Quality materials' : `${name(s.floor)}: engineering details`;
  return <section role="dialog" aria-label={title} className="glass pointer-events-auto absolute inset-x-3 top-32 z-20 max-h-[calc(100dvh-16rem)] [@media(max-height:500px)]:top-2 [@media(max-height:500px)]:max-h-[calc(100dvh-1rem)] overflow-y-auto rounded-2xl !bg-panel/96 p-4 select-text sm:right-auto sm:w-96">
    <div className="mb-2 flex items-start justify-between gap-3"><h2 className="m-0 font-serif text-xl font-normal text-gold">{title}</h2><button ref={close} className="-mr-2 -mt-2 h-11 w-11 shrink-0 text-xl" aria-label="Close" onClick={() => act.panel(null)}>×</button></div>
    {s.panel === 'highlights' && <ul className="m-0 list-none p-0">{highlights.map((h) => <li key={h.title}><button className="w-full border-b border-white/10 py-3 text-left hover:text-gold" onClick={() => act.floor(h.floor)}><b className="block">{h.title}</b><span className="text-sm text-cream/75">{h.detail}</span></button></li>)}</ul>}
    {s.panel === 'trust' && <ul className="m-0 list-none p-0">{trust.map((t) => <li key={t.title} className="border-b border-white/10 py-3 last:border-0"><div className="flex items-center gap-3.5"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold/15 text-gold"><Icon size={26} d={trustIcons[t.icon]} /></span><b className="text-base font-semibold">{t.title}</b></div></li>)}</ul>}
    {s.panel === 'materials' && <ul className="m-0 list-none p-0">{materials.map((x) => <li key={x} className="flex items-center gap-3 border-b border-white/10 py-3 last:border-0"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#187f42] text-white"><Icon size={16} d="m5 12.500 4.500 4.500L19 7.500" /></span><b className="font-semibold">{x}</b></li>)}</ul>}
    {s.panel === 'details' && s.floor !== 'all' && <Details floor={s.floor} />}
  </section>;
}
const Row = ({ a, b }: { a: ReactNode; b: ReactNode }) => <tr className="border-b border-white/10"><td className="py-1.5 pr-3 text-cream/75">{a}</td><td className="py-1.5 text-right">{b}</td></tr>;
function Details({ floor }: { floor: 0 | 1 }) {
  const f = floorFacts[floor];
  return <div className="text-sm"><table className="w-full border-collapse"><tbody>{f.rows.map((r: string[]) => <Row key={r[0]} a={r[0]} b={r[1]} />)}</tbody></table>
    <h3 className="mb-1 mt-4 font-serif text-base font-normal text-gold">Rooms as labelled</h3><table className="w-full border-collapse"><tbody>{f.rooms.map((r: any) => <Row key={r.name} a={r.name} b={r.label} />)}</tbody></table>
    <h3 className="mb-1 mt-4 font-serif text-base font-normal text-gold">Check with the architect</h3><ul className="m-0 pl-4 leading-relaxed">{toCheck.filter((t) => t.floor === floor || t.floor === -1).map((t) => <li key={t.text} className="mb-1.5 list-disc">{t.text}</li>)}</ul></div>;
}

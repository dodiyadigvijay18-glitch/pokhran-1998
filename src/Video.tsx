import { PokhranScene } from './PokhranScene';
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, delayRender, continueRender, getInputProps, getStaticFiles } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadOpenSans } from '@remotion/google-fonts/OpenSans';
import { Scene } from './Scene';
import { FPS, camAt, clamp, shotStart } from './cues';

const inter = loadInter('normal', { weights: ['900'], subsets: ['latin'] });
const openSans = loadOpenSans('normal', { weights: ['700', '800'], subsets: ['latin'] });

// two fonts, Latin letters only: loading every alphabet times the render out. Add a subset only if a sign needs it
import words from './words.json';
// Captions: Inter 900 68 px, white, 10 px black stroke; stressed words in lime.
// src/keys.json lists the word indices (into words.json) of the stressed words: about one per sentence.
import keyIdx from './keys.json';
const KEYS = new Set<number>(keyIdx as number[]);
const Captions: React.FC<{ t: number }> = ({ t }) => {
  const W = words as { w: string; s: number; e: number }[];
  let i = -1;
  for (let k = 0; k < W.length; k++) { if (W[k].s <= t + 0.02) i = k; else break; }
  if (i < 0) return null;
  const nextS = i + 1 < W.length ? W[i + 1].s : W[i].e + 0.3;
  if (t > Math.min(W[i].e + 0.35, nextS)) return null;
  const pop = Math.min(1, (t - W[i].s + 0.02) / 0.07);
  return (
    <div style={{ position: 'absolute', left: 40, right: 40, top: 1150, textAlign: 'center' }}>
      <span style={{
        display: 'inline-block', transform: `scale(${0.82 + 0.18 * pop})`,
        fontFamily: inter.fontFamily, fontWeight: 900, fontSize: 68, lineHeight: 1.1, letterSpacing: '-0.02em', color: KEYS.has(i) ? '#7BE711' : '#fff',
        WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.85)',
      }}>{W[i].w.replace(/[.,!?]+$/, '')}</span>
    </div>
  );
};

// white comic speed lines when the camera moves fast (by angle as well as distance)
const SpeedLines: React.FC<{ t: number }> = ({ t }) => {
  if (shotStart(t) !== shotStart(t + 1 / FPS) || shotStart(t) !== shotStart(t - 1 / FPS)) return null;
  const a = camAt(t), b = camAt(t + 1 / FPS);
  const v = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]) * FPS;
  const da = [b.l[0] - b.p[0], b.l[1] - b.p[1], b.l[2] - b.p[2]], db = [a.l[0] - a.p[0], a.l[1] - a.p[1], a.l[2] - a.p[2]];
  const n = (x: number[]) => Math.hypot(x[0], x[1], x[2]);
  const ang = Math.acos(clamp((da[0] * db[0] + da[1] * db[1] + da[2] * db[2]) / (n(da) * n(db)), -1, 1)) * FPS;
  const o = Math.max(clamp((v - 8) / 6), clamp((ang - 3) / 3)) * 0.4;
  if (o <= 0.01) return null;
  const lines = Array.from({ length: 28 }, (_, i) => {
    const an = (i / 28) * Math.PI * 2 + Math.sin(i * 7.3) * 0.1;
    const r0 = 560 + ((i * 97 + Math.floor(t * 20) * 31) % 200), len = 260 + ((i * 53) % 220);
    const x0 = 540 + Math.cos(an) * r0, y0 = 960 + Math.sin(an) * r0 * 1.4;
    const x1 = 540 + Math.cos(an) * (r0 + len), y1 = 960 + Math.sin(an) * (r0 + len) * 1.4;
    return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="white" strokeWidth={6 + (i % 3) * 3} strokeLinecap="round" />;
  });
  return <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>{lines}</svg>;
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [handle] = useState(() => delayRender('fonts'));
  const [ready, setReady] = useState(false);
  useEffect(() => {
    Promise.all([inter.waitUntilDone(), openSans.waitUntilDone(), document.fonts.ready])
      .then(() => { setReady(true); continueRender(handle); });
  }, [handle]);
  const props = getInputProps() as { noCaptions?: boolean; noAudio?: boolean };
  return (
    <AbsoluteFill style={{ backgroundColor: '#10141c' }}>
      {ready && (
        <ThreeCanvas width={1080} height={1920} dpr={1} gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: 40, position: [0, 2, 6] }} shadows>
          <PokhranScene t={t} frame={frame} />
        </ThreeCanvas>
      )}
      {/* the grade, glow, depth of field and motion blur are in LightPost (Scene.tsx). Add nothing on top here */}
      <SpeedLines t={t} />
      {!props.noCaptions && <Captions t={t} />}
      {!props.noAudio && getStaticFiles().some((f) => f.name === 'mix.wav') && <Audio src={staticFile('mix.wav')} />}
    </AbsoluteFill>
  );
};

import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { setFrame, setLook } from './draw';
import { brightGold, iron, gilt, canvas, mahogany } from './props3d';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
};

/* Procedural high-detail CanvasTextures (zero external URL risk, crisp on swangle) */
function makeFoilTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#c88718');
  grad.addColorStop(0.5, '#ffcb47');
  grad.addColorStop(1, '#9c620a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  // Crinkled foil diamond facets
  for (let i = 0; i < 220; i++) {
    const x = ((i * 73) % 512);
    const y = ((i * 139) % 512);
    const s = 18 + (i % 5) * 9;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,244,185,0.28)' : 'rgba(95,52,5,0.26)';
    g.beginPath();
    g.moveTo(x, y - s * 0.6);
    g.lineTo(x + s * 0.7, y);
    g.lineTo(x, y + s * 0.6);
    g.lineTo(x - s * 0.7, y);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(70,38,2,0.22)';
    g.lineWidth = 1.2;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeSolarTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#09245c');
  grad.addColorStop(0.5, '#1344a3');
  grad.addColorStop(1, '#081b44');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  // Crisp photovoltaic cell grid
  g.strokeStyle = '#9ec5ff';
  g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1;
  for (let x = 8; x < 512; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  // Subtle diagonal gloss sheen
  const sheen = g.createLinearGradient(0, 0, 260, 256);
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0.0)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, 512, 256);
  return new THREE.CanvasTexture(c);
}

function makeSandTexture(night = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = night ? '#2c2924' : '#cfa062';
  g.fillRect(0, 0, 512, 512);
  // Wind ripples
  for (let y = 0; y < 512; y += 14) {
    g.strokeStyle = night ? 'rgba(90,95,120,0.16)' : 'rgba(130,78,28,0.22)';
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const yy = y + Math.sin(x * 0.03 + y * 0.08) * 5;
      if (x === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
  }
  // Pebbles & grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,235,190,0.22)' : 'rgba(75,45,15,0.2)';
    g.fillRect(x, y, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function makeRadarTexture(alert = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const g = c.getContext('2d')!;
  g.fillStyle = alert ? '#2b090b' : '#0b2b22';
  g.fillRect(0, 0, 640, 360);
  // Grid lines
  g.strokeStyle = alert ? 'rgba(255,90,70,0.28)' : 'rgba(60,255,170,0.24)';
  g.lineWidth = 1.5;
  for (let x = 0; x <= 640; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 360); g.stroke(); }
  for (let y = 0; y <= 360; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  // Stylized Rajasthan border polygon
  g.fillStyle = alert ? 'rgba(255,70,50,0.32)' : 'rgba(220,175,90,0.36)';
  g.strokeStyle = alert ? '#ff453a' : '#ffd54f';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(220, 70); g.lineTo(350, 58); g.lineTo(430, 125);
  g.lineTo(460, 210); g.lineTo(370, 290); g.lineTo(245, 275);
  g.lineTo(185, 195); g.closePath();
  g.fill(); g.stroke();
  // Target circles
  for (const r of [24, 52, 82]) {
    g.strokeStyle = alert ? '#ff3b30' : '#ff6b57';
    g.lineWidth = 3;
    g.beginPath(); g.arc(290, 165, r, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = alert ? '#ffd60a' : '#ffffff';
  g.font = 'bold 34px sans-serif';
  g.textAlign = 'center';
  g.fillText(alert ? 'ALERT: 3 TESTS!' : 'RAJASTHAN', 320, 175);
  g.font = 'bold 20px monospace';
  g.fillStyle = alert ? '#ff9f0a' : '#64ffda';
  g.fillText(alert ? 'POKHRAN 11 MAY 1998' : 'SCANNING POKHRAN...', 320, 322);
  return new THREE.CanvasTexture(c);
}

/* Hand-inked 2D-in-3D cartoon character sprite matching exact Demo video look */
type CharOpts = {
  suit: string;
  trim: string;
  hat?: string;
  mood: 'smug' | 'shock' | 'calm' | 'panic' | 'proud';
  headset?: boolean;
  mustache?: boolean;
  stars?: boolean;
  wave?: boolean;
};

function makeCharTexture(o: CharOpts): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 700;
  const g = c.getContext('2d')!;
  const ink = '#141016';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Ground shadow ellipse
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.beginPath();
  g.ellipse(256, 650, 95, 22, 0, 0, Math.PI * 2);
  g.fill();

  // Legs + boots
  g.strokeStyle = ink;
  g.lineWidth = 22;
  g.beginPath(); g.moveTo(220, 480); g.lineTo(214, 628); g.stroke();
  g.beginPath(); g.moveTo(292, 480); g.lineTo(298, 628); g.stroke();
  g.fillStyle = '#2a221d';
  g.strokeStyle = ink;
  g.lineWidth = 9;
  for (const bx of [192, 274]) {
    g.beginPath();
    g.roundRect(bx, 618, 62, 30, 12);
    g.fill(); g.stroke();
  }

  // Arms (expressive poses)
  const la = o.mood === 'panic' || o.mood === 'shock' ? [115, 290] : o.wave ? [108, 285] : [140, 430];
  const ra = o.mood === 'panic' || o.mood === 'shock' ? [398, 290] : o.mood === 'smug' ? [392, 355] : [372, 430];
  g.strokeStyle = ink;
  g.lineWidth = 28;
  g.beginPath(); g.moveTo(185, 360); g.lineTo(la[0], la[1]); g.stroke();
  g.beginPath(); g.moveTo(327, 360); g.lineTo(ra[0], ra[1]); g.stroke();
  g.strokeStyle = o.suit;
  g.lineWidth = 14;
  g.beginPath(); g.moveTo(185, 360); g.lineTo(la[0], la[1]); g.stroke();
  g.beginPath(); g.moveTo(327, 360); g.lineTo(ra[0], ra[1]); g.stroke();

  // Hands
  for (const [hx, hy] of [la, ra]) {
    g.fillStyle = '#fffdf7';
    g.strokeStyle = ink;
    g.lineWidth = 8;
    g.beginPath(); g.arc(hx, hy, 22, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Torso jacket / uniform
  g.fillStyle = o.suit;
  g.strokeStyle = ink;
  g.lineWidth = 12;
  g.beginPath();
  g.roundRect(172, 326, 168, 172, 34);
  g.fill(); g.stroke();

  // Collar / lapel / tie / belt details
  g.fillStyle = o.trim;
  g.beginPath();
  g.moveTo(222, 326); g.lineTo(256, 392); g.lineTo(290, 326);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#25201e';
  g.fillRect(174, 444, 164, 18);
  g.fillStyle = '#ffd54f';
  g.strokeStyle = ink;
  g.lineWidth = 4;
  g.fillRect(240, 440, 32, 26); g.strokeRect(240, 440, 32, 26);

  // Uniform pockets & epaulette stars
  if (o.stars) {
    g.fillStyle = '#ffd54f';
    for (const sx of [190, 322]) {
      g.beginPath(); g.arc(sx, 342, 10, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = o.suit;
    g.lineWidth = 6;
    g.strokeStyle = ink;
    g.strokeRect(194, 386, 40, 34);
    g.strokeRect(278, 386, 40, 34);
  }

  // Big round white cartoon head (exact Demo look)
  g.fillStyle = '#fffdf7';
  g.strokeStyle = ink;
  g.lineWidth = 14;
  g.beginPath();
  g.arc(256, 214, 118, 0, Math.PI * 2);
  g.fill(); g.stroke();

  // Subtle cheek shading inside head
  g.fillStyle = 'rgba(205,190,175,0.22)';
  g.beginPath();
  g.arc(285, 232, 82, 0.2, Math.PI * 0.9);
  g.fill();

  // Eyes
  g.fillStyle = ink;
  const er = o.mood === 'shock' || o.mood === 'panic' ? 18 : 13;
  if (o.mood === 'shock' || o.mood === 'panic') {
    g.fillStyle = '#ffffff';
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.beginPath(); g.arc(216, 206, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(296, 206, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = ink;
    g.beginPath(); g.arc(216, 206, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(296, 206, 9, 0, Math.PI * 2); g.fill();
  } else {
    g.beginPath(); g.ellipse(216, 206, er, er * 1.15, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(296, 206, er, er * 1.15, 0, 0, Math.PI * 2); g.fill();
  }

  // Expressive eyebrows
  g.strokeStyle = ink;
  g.lineWidth = 10;
  if (o.mood === 'smug') {
    g.beginPath(); g.moveTo(190, 174); g.lineTo(240, 184); g.stroke();
    g.beginPath(); g.moveTo(272, 184); g.lineTo(322, 166); g.stroke();
  } else if (o.mood === 'panic') {
    g.beginPath(); g.moveTo(188, 178); g.lineTo(238, 158); g.stroke();
    g.beginPath(); g.moveTo(274, 158); g.lineTo(324, 178); g.stroke();
  } else {
    g.beginPath(); g.moveTo(192, 174); g.lineTo(240, 176); g.stroke();
    g.beginPath(); g.moveTo(272, 176); g.lineTo(320, 174); g.stroke();
  }

  // Mustache
  if
cd ~/pokhran-1998 && cat << 'EOF' > src/PokhranScene.tsx
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { setFrame, setLook } from './draw';
import { brightGold, iron, gilt, canvas, mahogany } from './props3d';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => {
  const c = clamp(x, 0, 1);
  return c * c * (3 - 2 * c);
};

/* Procedural high-detail CanvasTextures (zero external URL risk, crisp on swangle) */
function makeFoilTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#c88718');
  grad.addColorStop(0.5, '#ffcb47');
  grad.addColorStop(1, '#9c620a');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);
  // Crinkled foil diamond facets
  for (let i = 0; i < 220; i++) {
    const x = ((i * 73) % 512);
    const y = ((i * 139) % 512);
    const s = 18 + (i % 5) * 9;
    g.fillStyle = i % 2 === 0 ? 'rgba(255,244,185,0.28)' : 'rgba(95,52,5,0.26)';
    g.beginPath();
    g.moveTo(x, y - s * 0.6);
    g.lineTo(x + s * 0.7, y);
    g.lineTo(x, y + s * 0.6);
    g.lineTo(x - s * 0.7, y);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(70,38,2,0.22)';
    g.lineWidth = 1.2;
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function makeSolarTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#09245c');
  grad.addColorStop(0.5, '#1344a3');
  grad.addColorStop(1, '#081b44');
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  // Crisp photovoltaic cell grid
  g.strokeStyle = '#9ec5ff';
  g.lineWidth = 3;
  for (let x = 0; x <= 512; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke();
  }
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 1;
  for (let x = 8; x < 512; x += 32) {
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke();
  }
  // Subtle diagonal gloss sheen
  const sheen = g.createLinearGradient(0, 0, 260, 256);
  sheen.addColorStop(0, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.4, 'rgba(255,255,255,0.0)');
  g.fillStyle = sheen;
  g.fillRect(0, 0, 512, 256);
  return new THREE.CanvasTexture(c);
}

function makeSandTexture(night = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = night ? '#2c2924' : '#cfa062';
  g.fillRect(0, 0, 512, 512);
  // Wind ripples
  for (let y = 0; y < 512; y += 14) {
    g.strokeStyle = night ? 'rgba(90,95,120,0.16)' : 'rgba(130,78,28,0.22)';
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= 512; x += 32) {
      const yy = y + Math.sin(x * 0.03 + y * 0.08) * 5;
      if (x === 0) g.moveTo(x, yy);
      else g.lineTo(x, yy);
    }
    g.stroke();
  }
  // Pebbles & grain
  for (let i = 0; i < 650; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    g.fillStyle = i % 3 === 0 ? 'rgba(255,235,190,0.22)' : 'rgba(75,45,15,0.2)';
    g.fillRect(x, y, 3, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  return tex;
}

function makeRadarTexture(alert = false): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 360;
  const g = c.getContext('2d')!;
  g.fillStyle = alert ? '#2b090b' : '#0b2b22';
  g.fillRect(0, 0, 640, 360);
  // Grid lines
  g.strokeStyle = alert ? 'rgba(255,90,70,0.28)' : 'rgba(60,255,170,0.24)';
  g.lineWidth = 1.5;
  for (let x = 0; x <= 640; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 360); g.stroke(); }
  for (let y = 0; y <= 360; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(640, y); g.stroke(); }
  // Stylized Rajasthan border polygon
  g.fillStyle = alert ? 'rgba(255,70,50,0.32)' : 'rgba(220,175,90,0.36)';
  g.strokeStyle = alert ? '#ff453a' : '#ffd54f';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(220, 70); g.lineTo(350, 58); g.lineTo(430, 125);
  g.lineTo(460, 210); g.lineTo(370, 290); g.lineTo(245, 275);
  g.lineTo(185, 195); g.closePath();
  g.fill(); g.stroke();
  // Target circles
  for (const r of [24, 52, 82]) {
    g.strokeStyle = alert ? '#ff3b30' : '#ff6b57';
    g.lineWidth = 3;
    g.beginPath(); g.arc(290, 165, r, 0, Math.PI * 2); g.stroke();
  }
  g.fillStyle = alert ? '#ffd60a' : '#ffffff';
  g.font = 'bold 34px sans-serif';
  g.textAlign = 'center';
  g.fillText(alert ? 'ALERT: 3 TESTS!' : 'RAJASTHAN', 320, 175);
  g.font = 'bold 20px monospace';
  g.fillStyle = alert ? '#ff9f0a' : '#64ffda';
  g.fillText(alert ? 'POKHRAN 11 MAY 1998' : 'SCANNING POKHRAN...', 320, 322);
  return new THREE.CanvasTexture(c);
}

/* Hand-inked 2D-in-3D cartoon character sprite matching exact Demo video look */
type CharOpts = {
  suit: string;
  trim: string;
  hat?: string;
  mood: 'smug' | 'shock' | 'calm' | 'panic' | 'proud';
  headset?: boolean;
  mustache?: boolean;
  stars?: boolean;
  wave?: boolean;
};

function makeCharTexture(o: CharOpts): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 700;
  const g = c.getContext('2d')!;
  const ink = '#141016';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Ground shadow ellipse
  g.fillStyle = 'rgba(0,0,0,0.28)';
  g.beginPath();
  g.ellipse(256, 650, 95, 22, 0, 0, Math.PI * 2);
  g.fill();

  // Legs + boots
  g.strokeStyle = ink;
  g.lineWidth = 22;
  g.beginPath(); g.moveTo(220, 480); g.lineTo(214, 628); g.stroke();
  g.beginPath(); g.moveTo(292, 480); g.lineTo(298, 628); g.stroke();
  g.fillStyle = '#2a221d';
  g.strokeStyle = ink;
  g.lineWidth = 9;
  for (const bx of [192, 274]) {
    g.beginPath();
    g.roundRect(bx, 618, 62, 30, 12);
    g.fill(); g.stroke();
  }

  // Arms (expressive poses)
  const la = o.mood === 'panic' || o.mood === 'shock' ? [115, 290] : o.wave ? [108, 285] : [140, 430];
  const ra = o.mood === 'panic' || o.mood === 'shock' ? [398, 290] : o.mood === 'smug' ? [392, 355] : [372, 430];
  g.strokeStyle = ink;
  g.lineWidth = 28;
  g.beginPath(); g.moveTo(185, 360); g.lineTo(la[0], la[1]); g.stroke();
  g.beginPath(); g.moveTo(327, 360); g.lineTo(ra[0], ra[1]); g.stroke();
  g.strokeStyle = o.suit;
  g.lineWidth = 14;
  g.beginPath(); g.moveTo(185, 360); g.lineTo(la[0], la[1]); g.stroke();
  g.beginPath(); g.moveTo(327, 360); g.lineTo(ra[0], ra[1]); g.stroke();

  // Hands
  for (const [hx, hy] of [la, ra]) {
    g.fillStyle = '#fffdf7';
    g.strokeStyle = ink;
    g.lineWidth = 8;
    g.beginPath(); g.arc(hx, hy, 22, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // Torso jacket / uniform
  g.fillStyle = o.suit;
  g.strokeStyle = ink;
  g.lineWidth = 12;
  g.beginPath();
  g.roundRect(172, 326, 168, 172, 34);
  g.fill(); g.stroke();

  // Collar / lapel / tie / belt details
  g.fillStyle = o.trim;
  g.beginPath();
  g.moveTo(222, 326); g.lineTo(256, 392); g.lineTo(290, 326);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#25201e';
  g.fillRect(174, 444, 164, 18);
  g.fillStyle = '#ffd54f';
  g.strokeStyle = ink;
  g.lineWidth = 4;
  g.fillRect(240, 440, 32, 26); g.strokeRect(240, 440, 32, 26);

  // Uniform pockets & epaulette stars
  if (o.stars) {
    g.fillStyle = '#ffd54f';
    for (const sx of [190, 322]) {
      g.beginPath(); g.arc(sx, 342, 10, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = o.suit;
    g.lineWidth = 6;
    g.strokeStyle = ink;
    g.strokeRect(194, 386, 40, 34);
    g.strokeRect(278, 386, 40, 34);
  }

  // Big round white cartoon head (exact Demo look)
  g.fillStyle = '#fffdf7';
  g.strokeStyle = ink;
  g.lineWidth = 14;
  g.beginPath();
  g.arc(256, 214, 118, 0, Math.PI * 2);
  g.fill(); g.stroke();

  // Subtle cheek shading inside head
  g.fillStyle = 'rgba(205,190,175,0.22)';
  g.beginPath();
  g.arc(285, 232, 82, 0.2, Math.PI * 0.9);
  g.fill();

  // Eyes
  g.fillStyle = ink;
  const er = o.mood === 'shock' || o.mood === 'panic' ? 18 : 13;
  if (o.mood === 'shock' || o.mood === 'panic') {
    g.fillStyle = '#ffffff';
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.beginPath(); g.arc(216, 206, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.beginPath(); g.arc(296, 206, 24, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = ink;
    g.beginPath(); g.arc(216, 206, 9, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(296, 206, 9, 0, Math.PI * 2); g.fill();
  } else {
    g.beginPath(); g.ellipse(216, 206, er, er * 1.15, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(296, 206, er, er * 1.15, 0, 0, Math.PI * 2); g.fill();
  }

  // Expressive eyebrows
  g.strokeStyle = ink;
  g.lineWidth = 10;
  if (o.mood === 'smug') {
    g.beginPath(); g.moveTo(190, 174); g.lineTo(240, 184); g.stroke();
    g.beginPath(); g.moveTo(272, 184); g.lineTo(322, 166); g.stroke();
  } else if (o.mood === 'panic') {
    g.beginPath(); g.moveTo(188, 178); g.lineTo(238, 158); g.stroke();
    g.beginPath(); g.moveTo(274, 158); g.lineTo(324, 178); g.stroke();
  } else {
    g.beginPath(); g.moveTo(192, 174); g.lineTo(240, 176); g.stroke();
    g.beginPath(); g.moveTo(272, 176); g.lineTo(320, 174); g.stroke();
  }

  // Mustache
  if (o.mustache) {
    g.fillStyle = '#242024';
    g.beginPath();
    g.ellipse(238, 248, 24, 10, -0.15, 0, Math.PI * 2);
    g.ellipse(274, 248, 24, 10, 0.15, 0, Math.PI * 2);
    g.fill();
  }

  // Mouth
  g.strokeStyle = ink;
  g.lineWidth = 8;
  if (o.mood === 'smug') {
    g.fillStyle = '#4a1216';
    g.beginPath(); g.arc(256, 258, 36, 0.08 * Math.PI, 0.92 * Math.PI); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(228, 260, 56, 12);
  } else if (o.mood === 'shock' || o.mood === 'panic') {
    g.fillStyle = '#4a1216';
    g.beginPath(); g.ellipse(256, 268, 32, 34, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  } else if (o.mood === 'proud') {
    g.beginPath(); g.arc(256, 252, 28, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  } else {
    g.beginPath(); g.moveTo(234, 266); g.lineTo(278, 264); g.stroke();
  }

  // Sweat drops for panic/shock
  if (o.mood === 'panic' || o.mood === 'shock') {
    g.fillStyle = '#5ec8ff';
    g.strokeStyle = '#1c5a8a';
    g.lineWidth = 4;
    for (const [sx, sy] of [[348, 178], [162, 192]]) {
      g.beginPath(); g.moveTo(sx, sy - 16); g.quadraticCurveTo(sx + 14, sy + 6, sx, sy + 16); g.quadraticCurveTo(sx - 14, sy + 6, sx, sy - 16); g.fill(); g.stroke();
    }
  }

  // Army peaked cap
  if (o.hat) {
    g.fillStyle = o.hat;
    g.strokeStyle = ink;
    g.lineWidth = 10;
    g.beginPath(); g.roundRect(156, 74, 200, 62, 22); g.fill(); g.stroke();
    g.fillStyle = '#1d2418';
    g.beginPath(); g.ellipse(256, 134, 114, 18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#ffd54f';
    g.beginPath(); g.arc(256, 102, 14, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  // CIA Headset
  if (o.headset) {
    g.strokeStyle = '#1f242e';
    g.lineWidth = 16;
    g.beginPath(); g.arc(256, 206, 126, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#1f242e';
    g.strokeStyle = ink;
    g.lineWidth = 7;
    g.beginPath(); g.roundRect(118, 182, 34, 62, 12); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(360, 182, 34, 62, 12); g.fill(); g.stroke();
    g.lineWidth = 9;
    g.beginPath(); g.moveTo(136, 232); g.lineTo(222, 266); g.stroke();
  }

  return new THREE.CanvasTexture(c);
}

const DemoChar: React.FC<{
  pos: [number, number, number];
  scale?: number;
  t: number;
  opts: CharOpts;
}> = ({ pos, scale = 1, t, opts }) => {
  const tex = useMemo(() => makeCharTexture(opts), [opts.suit, opts.trim, opts.hat, opts.mood, opts.headset, opts.mustache, opts.stars, opts.wave]);
  const bob = Math.sin(t * (opts.mood === 'panic' || opts.mood === 'smug' ? 7 : 2.8)) * (opts.mood === 'panic' ? 0.06 : 0.03);
  const tilt = opts.mood === 'panic' ? Math.sin(t * 10) * 0.05 : opts.mood === 'smug' ? Math.sin(t * 3.5) * 0.035 : 0;
  return (
    <mesh position={[pos[0], pos[1] + 1.35 * scale + bob, pos[2]]} rotation={[0, 0, tilt]}>
      <planeGeometry args={[2.0 * scale, 2.75 * scale]} />
      <meshBasicMaterial map={tex} transparent alphaTest={0.05} />
    </mesh>
  );
};

export const PokhranScene: React.FC<{ t: number; frame?: number }> = ({ t, frame = 0 }) => {
  const { camera } = useThree();
  setFrame(frame);
  setLook('inked', false);

  const foilTex = useMemo(() => makeFoilTexture(), []);
  const solarTex = useMemo(() => makeSolarTexture(), []);
  const sandDayTex = useMemo(() => makeSandTexture(false), []);
  const sandNightTex = useMemo(() => makeSandTexture(true), []);
  const radarCalmTex = useMemo(() => makeRadarTexture(false), []);
  const radarAlertTex = useMemo(() => makeRadarTexture(true), []);
  const ironMat = useMemo(() => iron(), []);
  const goldMat = useMemo(() => brightGold(), []);
  const giltMat = useMemo(() => gilt(), []);
  const canvasMat = useMemo(() => canvas(), []);
  const woodMat = useMemo(() => mahogany(), []);

  const stars = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    for (let i = 0; i < 150; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453;
      const b = Math.sin(i * 78.233) * 19341.123;
      const c = Math.sin(i * 45.164) * 28471.712;
      arr.push([(a - Math.floor(a)) * 26 - 13, (b - Math.floor(b)) * 12 + 0.8, -((c - Math.floor(c)) * 7 + 5), 0.025 + (i % 4) * 0.008]);
    }
    return arr;
  }, []);

  const dust = useMemo(() => {
    const arr: [number, number, number, number][] = [];
    for (let i = 0; i < 65; i++) {
      const a = Math.sin(i * 91.3) * 10000;
      const b = Math.sin(i * 43.7) * 10000;
      arr.push([(a - Math.floor(a)) * 12 - 6, (b - Math.floor(b)) * 4 + 0.15, ((i % 7) - 3) * 0.7, 0.05 + (i % 4) * 0.022]);
    }
    return arr;
  }, []);

  /* SCENE 1 (0–5.5s): DETAILED GOLD-FOIL SPY SATELLITE OVER RAJASTHAN */
  if (t < 5.5) {
    const p = smooth(t / 5.5);
    camera.position.set(-0.9 + p * 1.1, 2.35 - p * 0.45, 7.6 - p * 2.0);
    camera.lookAt(0, 0.65, 0);
    const satX = -1.3 + p * 2.5;
    const scanSwing = Math.sin(t * 1.8) * 0.32;
    const blink = Math.sin(t * 9) > 0.2;
    const ringScale = 1 + Math.sin(t * 5) * 0.14;
    return (
      <group>
        <color attach="background" args={['#040916']} />
        <ambientLight intensity={0.8} color="#c2dcff" />
        <directionalLight position={[6, 8, 5]} intensity={2.6} color="#fff2d6" />
        <directionalLight position={[-5, 2, -3]} intensity={1.1} color="#4aa3ff" />
        <pointLight position={[satX, 1.5, 1.2]} intensity={2.8} distance={7} color="#ff4a4a" />
        {stars.map(([x, y, z, sz], i) => (
          <mesh key={i} position={[x, y, z]}>
            <sphereGeometry args={[sz, 6, 6]} />
            <meshBasicMaterial color={i % 4 === 0 ? '#a8d5ff' : '#ffffff'} />
          </mesh>
        ))}
        {/* Atmospheric glow arc */}
        <mesh position={[0, -3.5, -5.6]}>
          <sphereGeometry args={[7.4, 32, 20]} />
          <meshBasicMaterial color="#1f63d8" transparent opacity={0.28} />
        </mesh>
        {/* Rippled Thar desert below */}
        <mesh position={[0, -2.55, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[30, 18]} />
          <meshStandardMaterial map={sandDayTex} roughness={0.94} />
        </mesh>
        {[[-3.8, -2.6, -2.4, 3.2, 0.7, 2.2], [0.2, -2.55, -2.8, 3.8, 0.85, 2.4], [3.9, -2.6, -2.3, 3.1, 0.65, 2.1]].map(([x, y, z, sx, sy, sz], i) => (
          <mesh key={i} position={[x, y, z]} scale={[sx, sy, sz]}>
            <sphereGeometry args={[1, 20, 12]} />
            <meshStandardMaterial map={sandDayTex} color={i === 1 ? '#e2b16e' : '#c99453'} roughness={0.92} />
          </mesh>
        ))}
        {/* Pulsing Pokhran radar reticle */}
        <mesh position={[satX * 0.55 + scanSwing * 1.4, -2.05, -0.5]} rotation={[-Math.PI / 2, 0, 0]} scale={[ringScale, ringScale, 1]}>
          <ringGeometry args={[0.65, 0.78, 32]} />
          <meshBasicMaterial color="#ff3b30" transparent opacity={0.92} />
        </mesh>
        {/* HIGH-DETAIL SPY SATELLITE */}
        <group position={[satX, 2.2 + Math.sin(t * 1.5) * 0.08, 0]} rotation={[0.2, 0.28 + p * 0.22, -0.08]}>
          {/* Crinkled gold foil core */}
          <mesh>
            <cylinderGeometry args={[0.46, 0.46, 1.42, 8]} />
            <meshStandardMaterial map={foilTex} metalness={0.85} roughness={0.28} />
          </mesh>
          {/* Heavy iron structural bands & ribs */}
          {[-0.64, -0.22, 0.22, 0.64].map((ry, i) => (
            <mesh key={i} position={[0, ry, 0]} material={ironMat}>
              <cylinderGeometry args={[0.5, 0.5, 0.1, 16]} />
            </mesh>
          ))}
          {/* Truss booms + photovoltaic solar wings */}
          <mesh position={[-1.55, 0, 0]} material={ironMat}><boxGeometry args={[2.1, 0.07, 0.08]} /></mesh>
          <mesh position={[1.55, 0, 0]} material={ironMat}><boxGeometry args={[2.1, 0.07, 0.08]} /></mesh>
          <mesh position={[-1.62, 0, 0]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[2.0, 0.05, 0.86]} />
            <meshStandardMaterial map={solarTex} metalness={0.65} roughness={0.22} emissive="#0e2c6e" emissiveIntensity={0.35} />
          </mesh>
          <mesh position={[1.62, 0, 0]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[2.0, 0.05, 0.86]} />
            <meshStandardMaterial map={solarTex} metalness={0.65} roughness={0.22} emissive="#0e2c6e" emissiveIntensity={0.35} />
          </mesh>
          {/* Communications dish on side */}
          <mesh position={[0.45, 0.45, 0.42]} rotation={[0.8, 0.4, 0]} material={giltMat}>
            <coneGeometry args={[0.26, 0.18, 16, 1, true]} />
          </mesh>
          {/* Optical Spy Lens + Red Scanning Cone */}
          <group position={[0, -0.82, 0]} rotation={[0, 0, scanSwing]}>
            <mesh material={ironMat}><cylinderGeometry args={[0.26, 0.38, 0.38, 18]} /></mesh>
            <mesh position={[0, -0.18, 0]}><sphereGeometry args={[0.15, 14, 12]} /><meshBasicMaterial color="#ff2a2a" /></mesh>
            <mesh position={[0, -2.55, 0]}><coneGeometry args={[1.25, 4.7, 24, 1, true]} /><meshBasicMaterial color="#ff2a2a" transparent opacity={0.2} depthWrite={false} /></mesh>
          </group>
          {/* Blinking beacon antenna */}
          <mesh position={[0, 0.96, 0]} material={ironMat}><cylinderGeometry args={[0.028, 0.028, 0.5, 8]} /></mesh>
          <mesh position={[0, 1.22, 0]}><sphereGeometry args={[0.085, 10, 10]} /><meshBasicMaterial color={blink ? '#ff3b30' : '#4a0c0c'} /></mesh>
        </group>
      </group>
    );
  }

  /* SCENE 2 (5.5–14s): SMUG CIA ROOM | SCENE 8 (71.5–86.6s): SHOCKED CIA ALERT + FINALE */
  if (t < 14.0 || t >= 71.5) {
    const isAlert = t >= 71.5;
    const localT = isAlert ? t - 71.5 : t - 5.5;
    const p = smooth(localT / (isAlert ? 15.1 : 8.5));
    const flash = isAlert && Math.sin(t * 14) > 0;
    camera.position.set(isAlert ? Math.sin(t * 2) * 0.14 : -0.4 + p * 0.7, 1.85, isAlert ? 5.6 - p * 0.4 : 5.9 - p * 0.8);
    camera.lookAt(0, 1.45, -1.5);
    return (
      <group>
        <color attach="background" args={[flash ? '#2c0b0e' : '#0f1624']} />
        <ambientLight intensity={0.9} color={flash ? '#ff9999' : '#c7d9ff'} />
        <directionalLight position={[4, 6, 5]} intensity={1.8} color={flash ? '#ff5c5c' : '#fff3db'} />
        <pointLight position={[0, 2.3, -1.8]} intensity={2.6} distance={8} color={isAlert ? '#ff2d20' : '#2ecc71'} />
        <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[16, 12]} /><meshStandardMaterial color="#1f2736" roughness={0.85} /></mesh>
        <mesh position={[0, 2.8, -3.8]}><planeGeometry args={[16, 7]} /><meshStandardMaterial color="#162030" roughness={0.9} /></mesh>
        {/* Server racks */}
        {[-3.4, -2.4, 2.5, 3.5].map((x, i) => (
          <group key={i} position={[x, 1.7, -3.2]}>
            <mesh material={ironMat}><boxGeometry args={[0.75, 3.2, 0.55]} /></mesh>
            <mesh position={[0, 0.6, 0.29]}><planeGeometry args={[0.5, 0.08]} /><meshBasicMaterial color={flash ? '#ff3b30' : '#34c759'} /></mesh>
            <mesh position={[0, 0.2, 0.29]}><planeGeometry args={[0.5, 0.08]} /><meshBasicMaterial color={isAlert ? '#ff9500' : '#0a84ff'} /></mesh>
          </group>
        ))}
        {/* Detailed Rajasthan Satellite Map Monitor */}
        <mesh position={[0, 2.35, -3.55]} material={ironMat}><boxGeometry args={[4.1, 2.35, 0.16]} /></mesh>
        <mesh position={[0, 2.35, -3.44]}><planeGeometry args={[3.85, 2.1]} /><meshBasicMaterial map={isAlert ? radarAlertTex : radarCalmTex} /></mesh>
        {/* NPC Analysts & Foreground CIA Officer */}
        <DemoChar pos={[-1.65, 0, -1.8]} scale={0.78} t={t} opts={{ suit: '#d8e0e8', trim: '#23314a', mood: isAlert ? 'shock' : 'calm', headset: true }} />
        <DemoChar pos={[1.75, 0, -1.8]} scale={0.78} t={t} opts={{ suit: '#d8e0e8', trim: '#23314a', mood: isAlert ? 'panic' : 'calm', headset: true }} />
        <DemoChar pos={[0, 0, 0.15]} scale={1.12} t={t} opts={{ suit: '#1d2b44', trim: '#b8252a', mood: isAlert ? 'shock' : 'smug', headset: true, wave: !isAlert }} />
      </group>
    );
  }

  /* SCENE 3 (14–22s): SECRET DESERT BASE AT DUSK */
  if (t < 22.0) {
    const p = smooth((t - 14) / 8);
    camera.position.set(-2.0 + p * 3.4, 2.2 - p * 0.25, 8.0 - p * 2.0);
    camera.lookAt(0, 1.15, -1.4);
    return (
      <group>
        <color attach="background" args={['#522e54']} />
        <ambientLight intensity={0.75} color="#ffb38a" />
        <directionalLight position={[-6, 3, -5]} intensity={2.1} color="#ff8e47" />
        <mesh position={[0, 1.25, -9]}><sphereGeometry args={[1.6, 20, 20]} /><meshBasicMaterial color="#ff9d42" /></mesh>
        <mesh position={[0, -0.05, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[36, 26]} /><meshStandardMaterial map={sandDayTex} color="#c9874e" roughness={0.95} /></mesh>
        {[-2.3, 0.3, 2.7].map((x, i) => (
          <mesh key={i} position={[x, 0.9, -2.5 - (i % 2) * 1.1]} rotation={[0, 0.25, 0]} material={canvasMat}>
            <coneGeometry args={[1.25, 1.85, 4]} />
          </mesh>
        ))}
        <group position={[1.7, 0.65, -0.3]}>
          <mesh><boxGeometry args={[1.85, 0.95, 0.9]} /><meshStandardMaterial color="#3e4f32" roughness={0.8} /></mesh>
          <mesh position={[-0.55, -0.45, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={ironMat}><cylinderGeometry args={[0.26, 0.26, 0.22, 12]} /></mesh>
          <mesh position={[0.55, -0.45, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={ironMat}><cylinderGeometry args={[0.26, 0.26, 0.22, 12]} /></mesh>
        </group>
        <DemoChar pos={[-0.95, 0, 0.4]} scale={0.92} t={t} opts={{ suit: '#4c5e3a', trim: '#2e3a23', hat: '#3a492c', mood: 'calm' }} />
        <DemoChar pos={[0.45, 0, 0.6]} scale={0.88} t={t} opts={{ suit: '#4c5e3a', trim: '#2e3a23', hat: '#3a492c', mood: 'calm' }} />
      </group>
    );
  }

  /* SCENE 4 (22–34.5s): SCIENTISTS -> ARMY UNIFORM ("MAJOR GENERAL PRITHVIRAJ") */
  if (t < 34.5) {
    const p = smooth((t - 22) / 12.5);
    const changed = t > 26.5;
    camera.position.set(0.35 - p * 0.7, 2.0, 6.2 - p * 1.0);
    camera.lookAt(0, 1.4, 0);
    return (
      <group>
        <color attach="background" args={['#2b2118']} />
        <ambientLight intensity={0.85} color="#ffd9a8" />
        <pointLight position={[0, 3.1, 1.5]} intensity={3.5} distance={10} color="#ffbe6b" />
        <mesh position={[0, 0, -1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 10]} /><meshStandardMaterial color="#6e5335" roughness={0.95} /></mesh>
        <mesh position={[0, 2.6, -2.8]} material={canvasMat}><planeGeometry args={[14, 6]} /></mesh>
        <mesh position={[0, 0.52, 1.05]} material={woodMat}><boxGeometry args={[2.3, 0.14, 0.95]} /></mesh>
        <mesh position={[0, 0.61, 1.05]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.65, 0.65]} /><meshBasicMaterial map={radarCalmTex} /></mesh>
        <DemoChar pos={[0, 0, -0.35]} scale={1.12} t={t} opts={{ suit: '#455936', trim: '#2d3b22', hat: '#324127', mustache: true, stars: true, mood: 'proud', wave: true }} />
        <DemoChar pos={[-1.45, 0, 0.15]} scale={0.94} t={t} opts={{ suit: changed ? '#4d613c' : '#eef1f5', trim: changed ? '#2e3b23' : '#2563eb', hat: changed ? '#3a492e' : undefined, mood: changed ? 'proud' : 'calm' }} />
        <DemoChar pos={[1.45, 0, 0.15]} scale={0.94} t={t} opts={{ suit: changed ? '#4d613c' : '#eef1f5', trim: changed ? '#2e3b23' : '#2563eb', hat: changed ? '#3a492e' : undefined, mood: changed ? 'proud' : 'calm' }} />
      </group>
    );
  }

  /* SCENE 5 (34.5–48.5s): NIGHT CAMOUFLAGE | SCENE 6 (48.5–60.5s): SANDSTORM CRISIS */
  if (t < 60.5) {
    const isStorm = t >= 48.5;
    const sweep = Math.sin(t * (isStorm ? 2.6 : 1.1)) * 2.4;
    const shake = isStorm ? Math.sin(t * 22) * 0.05 : 0;
    camera.position.set(shake, 1.95 + shake * 0.5, isStorm ? 5.6 : 6.4);
    camera.lookAt(0, 1.2, -0.5);
    return (
      <group>
        <color attach="background" args={[isStorm ? '#362717' : '#081022']} />
        <ambientLight intensity={isStorm ? 0.7 : 0.5} color={isStorm ? '#e8b97c' : '#6f9bff'} />
        <directionalLight position={[-4, 5, 4]} intensity={1.5} color={isStorm ? '#ffbf73' : '#a8c7ff'} />
        <mesh position={[0, -0.05, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[36, 26]} /><meshStandardMaterial map={isStorm ? sandDayTex : sandNightTex} roughness={0.95} /></mesh>
        {!isStorm && stars.slice(0, 60).map(([x, y, z, sz], i) => (
          <mesh key={i} position={[x, y, z]}><sphereGeometry args={[sz, 5, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>
        ))}
        <mesh position={[sweep, 2.6, -0.4]} rotation={[0, 0, Math.sin(t * 1.4) * 0.18]}>
          <coneGeometry args={[1.35, 5.5, 20, 1, true]} />
          <meshBasicMaterial color="#ff2d20" transparent opacity={isStorm ? 0.25 : 0.17} depthWrite={false} />
        </mesh>
        <mesh position={[-0.9, 0.25, -0.8]}><boxGeometry args={[1.8, 0.5, 1.2]} /><meshStandardMaterial color="#3b4c2d" roughness={0.95} /></mesh>
        {[-2.2, -1.5, 0.2, 1.8, 2.4].map((x, i) => (
          <mesh key={i} position={[x, 0.3, -1.2 - (i % 2) * 0.5]}><sphereGeometry args={[0.38, 10, 8]} /><meshStandardMaterial color="#3f542c" roughness={0.95} /></mesh>
        ))}
        {isStorm && dust.map(([x, y, z, sz], i) => (
          <mesh key={i} position={[((x + t * 5.2 + 12) % 12) - 6, y, z]}>
            <sphereGeometry args={[sz, 6, 6]} />
            <meshBasicMaterial color="#e6b87a" transparent opacity={0.58} />
          </mesh>
        ))}
        <DemoChar pos={[-0.95, 0, 0.55]} scale={0.95} t={t} opts={{ suit: '#4d613c', trim: '#2e3b23', hat: '#3a492e', mood: isStorm ? 'panic' : 'calm' }} />
        <DemoChar pos={[0.95, 0, 0.45]} scale={1.08} t={t} opts={{ suit: '#445735', trim: '#2a3720', hat: '#324127', mustache: true, stars: true, mood: 'calm' }} />
      </group>
    );
  }

  /* SCENE 7 (60.5–71.5s): 11 MAY 1998, 3:45 PM CLIMAX — POKHRAN BLAST DOME */
  const bt = clamp((t - 63.0) / 8.5, 0, 1);
  const boom = smooth(bt);
  const shake = bt > 0 && bt < 0.45 ? Math.sin(t * 36) * 0.14 * (1 - bt / 0.45) : 0;
  camera.position.set(shake, 1.85 + shake * 0.8, 6.2 - boom * 0.5);
  camera.lookAt(0, 1.35 + boom * 0.6, -2.5);
  return (
    <group>
      <color attach="background" args={['#5ea5e8']} />
      <ambientLight intensity={0.9} color="#fff2d6" />
      <directionalLight position={[6, 9, 4]} intensity={2.4} color="#ffe3a8" />
      <mesh position={[0, -0.05, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[36, 26]} /><meshStandardMaterial map={sandDayTex} roughness={0.94} /></mesh>
      {bt > 0 && (
        <group position={[0, 0, -5.8]}>
          <mesh position={[0, 0.4 + boom * 1.9, 0]} scale={[1.1 + boom * 1.6, 0.9 + boom * 2.2, 1.1 + boom * 1.4]}>
            <sphereGeometry args={[1.0, 22, 16]} />
            <meshStandardMaterial color="#f5e3c3" emissive="#ff9f43" emissiveIntensity={0.45 * (1 - bt * 0.5)} roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.8 + boom * 5.2, 0.8 + boom * 5.2, 1]}>
            <ringGeometry args={[0.78, 0.98, 32]} />
            <meshBasicMaterial color="#fff3d6" transparent opacity={0.85 * (1 - bt * 0.4)} />
          </mesh>
          <mesh position={[0, 1.6 + boom * 1.5, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1 + boom * 2.6, 1 + boom * 2.6, 1]}>
            <ringGeometry args={[0.85, 0.98, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.7 * (1 - bt * 0.5)} />
          </mesh>
        </group>
      )}
      {[-1.8, -0.9, 0, 0.9, 1.8].map((x, i) => (
        <mesh key={i} position={[x, 0.32, 1.5]} material={goldMat}>
          <boxGeometry args={[0.85, 0.62, 0.55]} />
        </mesh>
      ))}
      <DemoChar pos={[-1.1, 0, 0.65]} scale={0.95} t={t} opts={{ suit: '#4d613c', trim: '#2e3b23', hat: '#3a492e', mood: 'proud' }} />
      <DemoChar pos={[0, 0, 0.55]} scale={1.08} t={t} opts={{ suit: '#445735', trim: '#2a3720', hat: '#324127', mustache: true, stars: true, mood: 'proud' }} />
      <DemoChar pos={[1.1, 0, 0.65]} scale={0.95} t={t} opts={{ suit: '#4d613c', trim: '#2e3b23', hat: '#3a492e', mood: 'proud' }} />
    </group>
  );
};

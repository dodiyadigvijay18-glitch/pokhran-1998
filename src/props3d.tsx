import React, { useMemo } from 'react';
import * as THREE from 'three';
import { getStaticFiles } from 'remotion';
import { Build, Parts, built, plate, paint, painted, glass, glow, signMat, Pool, hash } from './kit';
import { ct } from './tex2';
import { trs } from './art';
import { makeGrass, buildTree, leafMaterial, coreMaterial, barkMaterial, FOLIAGE, skyMaterial } from './nature';
import { BREAK, CART, CANDLES, CHAIR, SUN, TABLE, TENT, SLAM, chairAt, hopY, roastAt, glassAt, cartZ, wheelRot, ropeAt, heapSway, clamp, lerp } from './cues';
import type { V3 } from './cues';

export type Timed = { t: number };
export type Model = (b: Build) => void;
export type Material = THREE.Material;
export const TAU = 2 * Math.PI;
export const signs = [-1, 1];
export const steps = (n: number) => Array.from({length: n}, (_, i) => i);
export const named = <T extends Material>(m: T, name: string) => { m.name = name; return m; };
export const colour = (name: string, hex: string, rough = .72, metal = 0) => named(paint(hex, rough, metal), name);
export const photo = (key: string, tint: string, bump: number, rough = .85, metal = 0) => named(plate(key, tint, bump, rough, metal), key + ' ' + tint);
let available: Set<string>;
export function hasPlate(key: string) {
  available ??= new Set((getStaticFiles() ?? []).map(f => f.name));
  return available.has('tex/' + key + '.jpg') && available.has('tex/' + key + '_bump.jpg');
}
export function floral(key: string, ground: string, vine: string, flower: string) {
  return painted(key, ct(key, 256, 256, g => {
    g.fillStyle = ground; g.fillRect(0, 0, 256, 256);
    for (const x of [0,128,256]) for (const y of [0,128,256]) {
      g.save(); g.translate(x, y + (x === 128 ? 64 : 0));
      g.strokeStyle = vine; g.lineWidth = 2; g.beginPath(); g.moveTo(-30,49);
      g.bezierCurveTo(32,19,-37,-8,9,-28); g.stroke();
      for (let i = 0; i < 4; i++) {
        g.fillStyle = vine; g.beginPath(); g.ellipse(i%2 ? -9 : 4, 28-i*14, 10, 3, i%2 ? .7 : -.8, 0, TAU); g.fill();
      }
      g.translate(8,-28);
      for (let i = 0; i < 6; i++) { g.rotate(TAU/6); g.fillStyle = flower; g.beginPath(); g.ellipse(0,-6,4,7,0,0,TAU); g.fill(); }
      g.fillStyle = '#e7b662'; g.beginPath(); g.arc(0,0,3,0,TAU); g.fill(); g.restore();
    }
  }), {rough:.93, bump:.0008});
}
export const mahogany = () => hasPlate('mahogany') ? photo('mahogany','#e5baa6',.0018,.33) : photo('planks','#773524',.0015,.36);
export const gilt = () => colour('Burnished leaf','#eeb65a',.26,.68);
export const brightGold = () => { const m = colour('Bright mohur','#ffd768',.24,.5); m.emissive.set('#ffbe3a'); m.emissiveIntensity=.28; return m; };
export const iron = () => photo('iron','#5a5060',.002,.47,.55);
export const silver = () => colour('Polished silver','#e6e3e9',.22,.76);
export const ropeMat = () => photo('linen','#b18a53',.0013);
export const canvas = () => photo(hasPlate('canvas')?'canvas':'linen','#fff0d1',.003);
// afternoon sun coming through the canvas: the lining glows in its own pattern
export const sunlit = (m: THREE.MeshStandardMaterial) => { m.emissive.set('#ff8a5c'); m.emissiveMap = m.map; m.emissiveIntensity = .42; return m; };
export const crimson = () => hasPlate('tentred') ? sunlit(photo('tentred','#ffdccf',.002)) : floral('Block printed madder','#902741','#df975e','#e8bf77');
export const chintz = () => hasPlate('chintz') ? photo('chintz','#fff7e5',.001) : floral('Flowered chintz','#f2dfba','#4c6870','#ac3642');
export const trim = () => colour('Madder binding','#91273b');
export const teak = () => photo('planks','#af794b',.003,.64);
export const pewter = () => colour('Satin pewter','#a8b0b9',.39,.67);
export const ivory = () => colour('Porcelain glaze','#fff6de',.21);
export const cobalt = () => colour('Underglaze cobalt','#214f83',.26);
export const rings = (b: Build, c: V3, profile: number[][], m: Material, seg = 20) =>
  b.geo(new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)), seg),m,c);
// UV grid with explicit winding. Coordinates can describe folds, domes, or a turned-up hem.
export function sheet(b: Build, nx: number, ny: number, at: (u:number,v:number)=>V3, mat: Material, repeat = [1,1], reverse = false) {
  const p:number[] = [], uv:number[] = [], ix:number[] = [];
  for (let j=0;j<=ny;j++) for (let i=0;i<=nx;i++) { p.push(...at(i/nx,j/ny)); uv.push(i/nx*repeat[0], j/ny*repeat[1]); }
  for (let j=0;j<ny;j++) for (let i=0;i<nx;i++) {
    const a=j*(nx+1)+i, c=a+nx+1;
    ix.push(...(reverse ? [a,c,a+1,a+1,c,c+1] : [a,a+1,c,a+1,c+1,c]));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(ix); g.computeVertexNormals(); b.add(g,mat);
}
export function both(m: THREE.MeshStandardMaterial) { m.side=THREE.DoubleSide; return m; }
export function tube(b: Build, pts: V3[], radius: number, m: Material, segments=12) { b.tube(pts,radius,m,segments,6); }
export type Placement = {p:V3; r?:V3; s?:number|V3};
export function Instances({id,make,places,shadow=true}:{id:string;make:Model;places:Placement[];shadow?:boolean}) {
  const meshes=useMemo(()=>built(id,make).map(({g,m})=>{
    const im=new THREE.InstancedMesh(g,m,places.length);
    places.forEach((q,i)=>im.setMatrixAt(i,trs(q.p,q.r,q.s)));
    im.name=id; im.castShadow=shadow; im.receiveShadow=true; im.computeBoundingSphere(); return im;
  }),[id,places,shadow]);
  return <>{meshes.map((im,i)=><primitive object={im} key={i}/>)}</>;
}
// The kit's Pool supplies its own material. Give the material a name for the depth audit.
export function Contact({p,w,d,o=.43}:{p:V3;w:number;d:number;o?:number}) {
  return <group ref={group=>{group?.traverse(obj=>{if(obj instanceof THREE.Mesh) obj.material.name='Contact shadow';});}}><Pool p={p} w={w} d={d} o={o}/></group>;
}

export function cabriole(b:Build,x:number,z:number,h:number) {
  const sx=Math.sign(x), sz=Math.sign(z), wood=mahogany();
  const path:V3[]=[[x, h, z],[x+.023*sx,h*.8,z+.034*sz],[x-.018*sx,h*.47,z-.024*sz],[x-.02*sx,.075,z-.022*sz],[x,.036,z+.014*sz]];
  tube(b,path,.027,wood); b.ball(path[1],[.044,.062,.049],wood,10);
  b.ball([x,.032,z+.018*sz],[.04,.031,.055],wood,10);
  tube(b,path.slice(0,3).map(([a,c,d])=>[a+.027*sx,c,d+.012*sz]),.006,gilt(),8);
}
export function chairModel(b:Build) {
  const wood=mahogany(), gold=gilt(), fabric=chintz();
  for (const x of [-.417,.417]) for (const z of [-.34,.32]) cabriole(b,x,z,.425);
  for (const s of signs) {
    b.box([s*.434,.422,-.005],[.055,.083,.70],wood);
    tube(b,[[s*.449,.42,.17],[s*.468,.55,.105],[s*.46,.66,.095],[s*.456,.72,.18]],.029,wood);
    tube(b,[[s*.458,.743,.18],[s*.46,.745,.05],[s*.467,.76,-.17],[s*.45,.80,-.345]],.034,wood);
    b.ball([s*.458,.751,-.028],[.044,.036,.21],fabric,14);
    tube(b,[[s*.425,.43,-.35],[s*.432,.79,-.36],[s*.446,1.17,-.38],[s*.455,1.37,-.38]],.034,wood);
  }
  tube(b,[[-.446,.44,.34],[-.30,.42,.373],[0,.397,.39],[.30,.42,.373],[.446,.44,.34]],.042,wood);
  b.ball([0,.461,-.005],[.465,.043,.38],fabric,24);
  // Upholstery follows a serpentine silhouette. All relief stays aft of the sitter.
  const top=(u:number)=>1.32+.105*Math.pow(Math.cos((u-.5)*Math.PI),8)+.043*Math.cos(u*TAU*2);
  const back=(u:number,v:number):V3=>[(u-.5)*(.80+.072*v),lerp(.52,top(u),v),-.365-.026*v+.044*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)];
  sheet(b,28,12,back,both(fabric),[1.6,1.7]);
  // The rear panel and rolled edge give the upholstery thickness in the final oblique view.
  sheet(b,26,7,(u,v)=>{const [x,y,z]=back(u,v);return [x,y,z-.052-.014*Math.sin(Math.PI*u)];},wood,[1,1],true);
  for(const s of [0,1])sheet(b,8,1,(u,v)=>{const [x,y,z]=back(s,u);return [x,y,z-v*.052];},both(fabric));
  const crest=steps(25).map(i=>back(i/24,1));
  tube(b,crest,.033,wood,36); tube(b,crest.map(([x,y,z])=>[x,y+.006,z+.028]),.009,gold,36);
  for (const s of signs) {
    tube(b,[[0,1.456,-.39],[s*.062,1.468,-.39],[s*.094,1.445,-.39],[s*.07,1.43,-.38]],.012,gold);
    for(let i=0;i<17;i++) {const [x,y,z]=back(s<0?.025:.975,i/17); b.ball([x,y,z+.013],[.009,.009,.006],gold,6);}
  }
  for(let i=1;i<32;i++){const [x,y,z]=back(i/32,.977); b.ball([x,y,z+.008],[.009,.009,.006],gold,6);}
  for(let i=0;i<24;i++){const a=i*TAU/24;b.ball([.448*Math.cos(a),.465,.367*Math.sin(a)],[.008,.008,.008],gold,6);}
}
export function Armchair({t}:Timed) {
  const {p,r}=chairAt(t);
  return <><Parts k="Gilt armchair" make={chairModel} p={p} r={r}/>{t>=SLAM && <Contact p={[p[0],TABLE.h+.001,p[2]]} w={CHAIR.w*1.12} d={CHAIR.d}/>}</>;
}
export function sideChair(b:Build) {
  const wood=mahogany();
  for (const x of [-.195,.195]) for(const z of [-.186,.186]) cabriole(b,x,z,.43);
  b.box([0,.426,0],[.46,.07,.43],wood); b.ball([0,.462,0],[.23,.035,.215],chintz());
  for(const s of signs) {
    tube(b,[[s*.2,.43,-.18],[s*.205,.68,-.216],[s*.235,.91,-.23]],.021,wood);
    tube(b,[[0,.49,-.204],[s*.094,.61,-.218],[s*.035,.73,-.22],[s*.12,.84,-.22],[s*.18,.89,-.23]],.021,wood);
  }
  tube(b,[[-.25,.92,-.23],[-.19,.937,-.23],[0,.88,-.224],[.19,.937,-.23],[.25,.92,-.23]],.025,wood);
}
export function tableModel(b:Build) {
  const wood=mahogany(), {w,d,h}=TABLE;
  for(const s of signs) for(const k of signs) {
    const x=s*(w/2-.12),z=k*(d/2-.12);
    const leg=new THREE.CylinderGeometry(.077,.037,.55,4);leg.rotateY(Math.PI/4);
    b.geo(leg,wood,[x,.36,z]);b.box([x,.06,z],[.077,.12,.077],wood);
    b.box([x,.124,z],[.082,.012,.082],gilt());
  }
  for(const s of signs){
    b.box([0,.589,s*(d/2-.123)],[w-.19,.18,.07],wood);
    b.box([s*(w/2-.12),.589,0],[.07,.18,d-.18],wood);
    b.box([0,.528,s*(d/2-.083)],[w-.25,.007,.009],gilt());
  }
  b.box([0,h-.053,0],[w-.056,.084,d-.056],wood);
  b.box([0,h-.034,0],[w,.045,d],wood);
  b.box([0,h-.007,0],[w-.012,.014,d-.012],wood);
  const linen=floral('Ivory woven damask','#f4e9d6','#d6cabb','#eee2d1');
  sheet(b,48,8,(u,v)=>{
    const x=(u-.5)*(w+.48), over=Math.max(0,Math.abs(x)-w/2);
    return [Math.sign(x)*(Math.min(Math.abs(x),w/2)+over*.10),h+.003-over*.98,(v-.5)*.48+.014*Math.sin(v*TAU*3)*over/.24];
  },both(linen),[5,1],true);
}
export function plateModel(b:Build,china:boolean) {
  rings(b,[0,0,0],[[0,.004],[.11,.004],[.151,.018],[.16,.024],[.16,.029],[.143,.026],[.105,.013],[0,.012]],china?ivory():pewter(),32);
  if(china){for(const r of [.119,.15])b.torus([0,r===.15?.027:.017,0],r,.0026,cobalt(),[Math.PI/2,0,0],32);
    for(let i=0;i<18;i++){const a=i*TAU/18;b.ball([.135*Math.cos(a),.024,.135*Math.sin(a)],[.005,.002,.009],cobalt(),6);}}
}
export function glassModel(b:Build) {
  const m=both(glass('#cfe9f2',.44));
  rings(b,[0,0,0],[[0,.003],[.046,.003],[.04,.009],[.008,.016],[.006,.085],[.035,.105],[.049,.153],[.044,.186]],m);
  rings(b,[0,0,0],[[0,.099],[.032,.108],[.042,.143],[0,.143]],colour('Claret','#6b1936',.19),16);
  b.torus([0,.186,0],.044,.002,silver(),[Math.PI/2,0,0],20);
}
export function candlestick(b:Build) {
  rings(b,[0,0,0],[[0,0],[.105,.005],[.11,.02],[.068,.033],[.047,.057],[.029,.07],[.014,.17],[.034,.19],[.016,.207],[.013,.36]],silver());
  CANDLES.forEach(([x,y],i)=>{
    const dx=x-CANDLES[0][0],fy=y-TABLE.h;
    if(i)tube(b,[[0,.21,0],[dx*.43,.27,0],[dx,.245,0],[dx,.335,0]],.012,silver());
    rings(b,[dx,0,0],[[.013,.332],[.052,.35],[.046,.36],[.025,.358],[.021,.385]],silver());
    b.rod([dx,.357,0],[dx,fy-.035,0],.014,colour('Beeswax','#fff1bf'),.013);
    rings(b,[dx,fy,0],[[0,-.032],[.012,-.018],[.013,-.009],[.009,.01],[0,.035]],glow('#ffb954',10),10);
  });
}
export function silverware(b:Build,fork:boolean) {
  b.ball([0,.009,-.062],[.012,.007,.057],silver(),10);
  b.rod([0,.01,-.035],[0,.01,.066],.006,silver(),.008,8);
  if(fork){b.box([0,.01,.066],[.033,.008,.026],silver());for(let i=0;i<4;i++)b.rod([(i-1.5)*.009,.01,.069],[(i-1.5)*.009,.016,.11],.003,silver(),.001,5);}
  else b.box([.004,.012,.071],[.024,.006,.095],silver());
}
export function roast(b:Build) {
  const skin=colour('Glazed roast skin','#b96132',.33),bone=ivory();
  b.ball([0,0,0],[.195,.119,.145],skin,18);
  for(const s of signs){b.ball([s*.12,-.008,.085],[.083,.075,.088],skin);b.rod([s*.14,.01,.10],[s*.20,.04,.185],.05,skin,.017);
    b.rod([s*.20,.04,.18],[s*.218,.05,.21],.012,bone);b.ball([s*.22,.052,.212],[.021,.014,.014],bone,8);
    tube(b,[[s*.13,.041,-.068],[s*.174,.025,-.115],[s*.105,.02,-.142]],.025,skin);}
}
export function fruit(b:Build) {
  rings(b,[0,0,0],[[0,0],[.09,0],[.045,.045],[.19,.074],[.204,.09],[0,.083]],pewter());
  for(let layer=0;layer<2;layer++)for(let i=0;i<7-layer*3;i++){
    const a=i*TAU/(7-layer*3),r=.129-layer*.063;
    b.ball([r*Math.cos(a),.123+layer*.089,r*Math.sin(a)],[.061,.059,.061],colour('Seville orange','#e89937'),10);
  }
  b.ball([0,.30,0],[.083,.147,.083],colour('Pineapple rind','#be882c'),14);
  for(let i=0;i<50;i++){const a=i*2.4, y=(i+.5)/50*2-1,r=.081*Math.sqrt(1-y*y);
    b.ball([r*Math.cos(a),.30+y*.139,r*Math.sin(a)],[.012,.012,.012],gilt(),6);}
  for(let i=0;i<11;i++){const a=i*2.4;
    sheet(b,1,3,(u,v)=>[(.018+v*v*.073)*Math.cos(a)+(u-.5)*(1-v)*.045*Math.sin(a),.413+v*(.12+.045*Math.cos(i)),(.018+v*v*.073)*Math.sin(a)-(u-.5)*(1-v)*.045*Math.cos(a)],both(colour('Pineapple leaf','#497045')));}
}
export function decanter(b:Build) {
  rings(b,[0,0,0],[[0,0],[.066,.005],[.077,.039],[.063,.12],[.028,.16],[.018,.19],[.02,.24],[.026,.246]],both(glass('#c6dada',.55)));
  rings(b,[0,0,0],[[0,.008],[.061,.012],[.071,.045],[.066,.101],[0,.101]],colour('Decanted wine','#701d39',.21));
  b.ball([0,.259,0],[.025,.028,.025],silver(),8);
}
export function napkin(b:Build) {
  const m=both(photo('linen','#fff4e4',.001));
  for(let i=0;i<5;i++)sheet(b,1,1,(u,v)=>[(u-.5)*.11*(1-v*.78),.007+.055*v+(.012*(i%2))*u,(i+u-2.5)*.021+v*.035],m);
}
export function platterHalf(b:Build,side:number) {
  const m=both(ivory());
  sheet(b,18,4,(u,v)=>{const a=(u-.5)*Math.PI,r=v;return [side*r*.245*Math.cos(a),.004+.018*Math.pow(r,5),.155*r*Math.sin(a)];},m);
  tube(b,steps(19).map(i=>{const a=(i/18-.5)*Math.PI;return [side*.235*Math.cos(a),.021,.148*Math.sin(a)];}),.003,cobalt(),20);
}
export const dinner:{id:string;make:Model;x:number;z:number;tilt?:number}[]=[
  {id:'Candelabrum',make:candlestick,x:-.62,z:-.5,tilt:.12},
  {id:'Export porcelain',make:b=>plateModel(b,true),x:1.19,z:.09},
  {id:'Pewter dinner plate',make:b=>plateModel(b,false),x:-.79,z:-.13},
  {id:'Table knife',make:b=>silverware(b,false),x:1.40,z:.1},
  {id:'Four tine fork',make:b=>silverware(b,true),x:.998,z:.09},
  {id:'Table knife',make:b=>silverware(b,false),x:-.575,z:-.12},
  {id:'Four tine fork',make:b=>silverware(b,true),x:-.989,z:-.11},
  {id:'Fruit pyramid',make:fruit,x:1.35,z:-.56,tilt:.10},
  {id:'Wineglass',make:glassModel,x:1.59,z:-.21,tilt:.13},
  {id:'Cut decanter',make:decanter,x:1.60,z:-.66,tilt:-.12},
  {id:'Salt cellar',make:b=>{rings(b,[0,0,0],[[0,0],[.045,.005],[.032,.021],[.052,.04],[.057,.067],[.046,.069]],silver());b.ball([0,.061,0],[.045,.015,.045],ivory());},x:-.91,z:-.74},
  {id:'Linen fan',make:napkin,x:1.53,z:.15},{id:'Linen fan',make:napkin,x:-.39,z:-.70},
];
export function DiningRoom({t}:Timed) {
  const bird=roastAt(t),cup=glassAt(t),split=clamp((t-SLAM)*30/8);
  return <>
    <Contact p={[TABLE.c[0],.012,TABLE.c[2]]} w={3.35} d={1.75}/><Parts k="Mahogany dining table" make={tableModel} p={TABLE.c}/>
    {[-.48,1.13].map((x,i)=><group key={x} position={[x,0,-1.46]} rotation={[0,i?.19:-.14,0]}><Contact p={[0,.012,0]} w={.72} d={.64}/><Parts k="Ribbon back chair" make={sideChair}/></group>)}
    {dinner.map((q,i)=>{const h=hopY(t,i)*(i===0?1/3:1);return <Parts key={i} k={q.id} make={q.make} p={[q.x,TABLE.h+(i===0?0:.004)+h,q.z]} r={[h*(q.tilt??0)*2,0,h*(q.tilt??0)*3]}/>;})}
    {signs.map((s,i)=><Parts key={s} k={'Split platter '+s} make={b=>platterHalf(b,s)}
      p={[lerp(.30,s<0?-.39:1.04,split),TABLE.h+.008+hopY(t,32+i),lerp(.12,s<0?.11:-.35,split)]}
      r={[0,s*split*.19,hopY(t,32+i)*s*.61]}/>)}
    <Parts k="Roast fowl" make={roast} p={bird.p} r={bird.r}/><group position={cup.p} rotation={cup.r}><Parts k="Wineglass" make={glassModel} p={[.026*(1-clamp((t-SLAM-.50)/.38)),0,0]}/></group>
    {bird.p[1]<.21&&<Contact p={[bird.p[0],.012,bird.p[2]]} w={.54} d={.41}/>}
    {cup.p[1]<.12&&<Contact p={[cup.p[0]-.08,.012,cup.p[2]]} w={.32} d={.18}/>}
  </>;
}

export function rug(b:Build) {
  const pile=hasPlate('carpet')?photo('carpet','#f6c9bb',.0013):floral('Mughal carpet field','#902c43','#d28b58','#debc85');
  const edge=floral('Knotted palmette border','#282f4a','#bb8a50','#ddaa77');
  const point=(x:number,z:number):V3=>{
    const fold=Math.max(0,.38-(2.9-x)-(2.35-z));
    return [x-fold*.96,.008+.15*Math.sin(Math.PI*fold/.64),z-fold*.96];
  };
  const panel=(x0:number,x1:number,z0:number,z1:number,m:Material,lift=0,tile=2.2)=>{
    sheet(b,Math.max(2,Math.ceil((x1-x0)*9)),Math.max(2,Math.ceil((z1-z0)*9)),(u,v)=>{
      const p=point(lerp(x0,x1,u),lerp(z0,z1,v));p[1]+=lift;return p;
    },m,[(x1-x0)/tile,(z1-z0)/tile],true);
  };
  panel(-2.7,2.9,-3.1,2.35,both(pile));
  for(const x of [-2.66,2.68])panel(x,x+.18,-3.07,2.32,edge,.001,.42);
  for(const z of [-3.06,2.13])panel(-2.66,2.86,z,z+.18,edge,.002,.42);
  for(const x of [-2.46,2.65])panel(x,x+.012,-2.88,2.12,gilt(),.0025);
  for(const z of [-2.86,2.1])panel(-2.46,2.66,z,z+.014,gilt(),.0025);
  for(let i=0;i<198;i++){const p=point(-2.695+i*.0282,2.345);
    b.rod(p,[p[0]+.016*Math.sin(i),.009+p[1]*.83,p[2]+.058+.023*hash(i)],.0058,ropeMat(),.003,4);}
}
export const Carpet=()=> <Parts k="Woven durbar carpet" make={rug} shadow={false}/>;
export const roofHeight=(z:number)=>z<TENT.ridgeZ?lerp(TENT.back,TENT.ridge,(z-TENT.zb)/(TENT.ridgeZ-TENT.zb)):lerp(TENT.ridge,TENT.front,(z-TENT.ridgeZ)/(TENT.zf-TENT.ridgeZ));
export const poles:V3[]=signs.flatMap(s=>[[3*s,TENT.front,TENT.zf],[2.9*s,TENT.ridge,TENT.ridgeZ],[3*s,TENT.back,TENT.zb]] as V3[]);
export const pegPoints:V3[]=[[-4.22,0,3.20],[-4.54,0,-1.46],[-4.26,0,-4.21],[3.82,0,3.30],[3.84,0,-1.88],[3.81,0,-4.38]];
export function marquee(b:Build) {
  const gold=gilt(),red=crimson(),canvasM=canvas();
  const roof=(x:number,z:number):number=>roofHeight(z)-.034*Math.pow(Math.sin((x+3)*Math.PI/.6),2)*Math.abs(Math.sin((z-TENT.zb)*Math.PI/2.6));
  for(const [z0,z1] of [[TENT.zb,TENT.ridgeZ],[TENT.ridgeZ,TENT.zf]]) {
    for(let i=0;i<10;i++){
      const x=-3+i*.6;
      for(const inside of [true,false])sheet(b,6,8,(u,v)=>{const xx=x+.6*u,zz=lerp(z0,z1,v);return[xx,roof(xx,zz)+(inside?-.012:.004),zz];},inside?red:canvasM,[.7,2.8],!inside);
      b.rod([x,roofHeight(z0)-.02,z0],[x,roofHeight(z1)-.02,z1],.009,gold,.009,5);
    }
  }
  // Each valance follows its own eave, including the rising gable edges.
  function valance(a:V3,c:V3,n:number) {
    const at=(u:number,d:number):V3=>[lerp(a[0],c[0],u),lerp(a[1],c[1],u)-d,lerp(a[2],c[2],u)];
    for(let i=0;i<n;i++) {
      const xy=(u:number,v:number)=>at((i+u)/n,(.14+.15*Math.sin(u*Math.PI))*v);
      sheet(b,8,2,xy,both(red));
      tube(b,steps(9).map(j=>xy(j/8,1)),.013,trim(),8);
      for(let j=0;j<7;j++){const p=xy((j+.5)/7,1);b.rod(p,[p[0],p[1]-.052,p[2]],.006,gold,.004,4);}
    }
    b.rod(a,c,.018,gold,.018,8);
  }
  for(const z of [TENT.zb,TENT.zf])valance([-3,roofHeight(z),z],[3,roofHeight(z),z],16);
  for(const x of [-3,3])for(const [a,c] of [[TENT.zb,TENT.ridgeZ],[TENT.ridgeZ,TENT.zf]])valance([x,roofHeight(a),a],[x,roofHeight(c),c],7);
  poles.forEach(([x,h,z],i)=>{
    b.rod([x,0,z],[x,h+.08,z],.048,teak(),.041);
    for(const y of [.12,h*.47,h-.16,h+.03])b.rod([x,y,z],[x,y+.037,z],.055,gold);
    rings(b,[x,h+.065,z],[[.048,0],[.063,.035],[.043,.067],[.077,.125],[.066,.164],[.035,.194],[0,.31]],gold,14);
    if(i===3)return;   // no guy rope on the front right pole: Clive walks there
    const peg=pegPoints[i],end:V3=[peg[0],.125,peg[2]];
    const knots:V3[]=i===4?[[x,h-.09,z],[2.94,TENT.back+.06,TENT.zb],end]:i===3?[[x,h-.09,z],[x,h-.84,2.34],end]:[[x,h-.09,z],[lerp(x,end[0],.48),h*.49,lerp(z,end[2],.48)],end];
    tube(b,knots,.013,ropeMat(),12);
    const toggle=new THREE.CatmullRomCurve3(knots.map(p=>new THREE.Vector3(...p))).getPointAt(.88);
    const {x:px,y:py,z:pz}=toggle;
    b.rod([px-.055,py-.018,pz],[px+.055,py+.018,pz],.02,teak());
    b.rod(peg,[end[0]+.04,.23,end[2]],.035,mahogany(),.025);
  });
  // Lined wall bays have fullness at the seams and curtains gathered at waist height.
  for(const s of signs){
    for(let i=0;i<3;i++)sheet(b,12,5,(u,v)=>[s*(1.24+(i+u)*1.76/3),.022+v*(TENT.back-.022),TENT.zb+.022*Math.sin(u*Math.PI*4)*(1-.42*v)],both(red),[.85,2.6]);
    const drape=(u:number,v:number):V3=>{const gather=Math.sin(Math.PI*v)**3;
      return [s*(lerp(.75+.39*gather,1.30,u)),.018+v*(TENT.back-.018),TENT.zb+.055+.04*Math.sin(u*Math.PI*7)*(1-.86*gather)];};
    sheet(b,20,16,drape,both(red),[.8,3]);
    tube(b,steps(15).map(i=>drape(0,i/14)),.014,gold,16);
    tube(b,[drape(0,.51),[s*1.21,1.33,TENT.zb+.115],drape(1,.55)],.018,gold);
    b.rod([s*1.21,1.33,TENT.zb+.115],[s*1.17,1.06,TENT.zb+.13],.009,gold,.023);
  }
  for(let i=0;i<4;i++)sheet(b,10,6,(u,v)=>{const z=TENT.zb+(i+u)*.65;return [-3-.025*Math.sin(u*Math.PI*4),.02+v*(roofHeight(z)-.02),z];},both(red),[.9,3]);
  b.rod([-3,TENT.front,TENT.zf],[3,TENT.front,TENT.zf],.04,teak());
  b.rod([-2.9,TENT.ridge,TENT.ridgeZ],[2.9,TENT.ridge,TENT.ridgeZ],.043,teak());
}
export function Marquee(){return <><Parts k="Raised marquee" make={marquee}/>{[...poles,...pegPoints.filter((_,i)=>i!==3)].map(([x,,z],i)=><Contact key={i} p={[x,.001,z]} w={.33} d={.3}/>)}</>;}

export const BED=1.39, LAYER=.474;
// narrow where it sits between the wheels, then bulging over the sides, then a mountain
export const tiers=[[4,7],[5,7],[5,7],[5,7],[5,6],[5,6],[4,6],[4,5],[4,5],[4,5],[3,4],[3,4],[3,4],[2,3],[2,2],[1,1]];
export type LoadPiece=Placement & {kind:string;level:number; s:V3};
export const load:LoadPiece[]=[];
tiers.forEach(([nx,nz],level)=>{
  const drift=level*.012;
  for(let x=0;x<nx;x++)for(let z=0;z<nz;z++){
    const i=load.length,kind=level===15?'Open chest':i%5===2?(i%3===0?'Open chest':i%3===1?'Indigo chest':'Vermilion chest'):'Sack '+(i%3);
    const size=[.94,1,1.06][i%3];
    load.push({kind,level,p:[(x-(nx-1)/2)*.707+drift+(hash(i,2)-.5)*.068,level*LAYER,(z-(nz-1)/2)*.70-level*.009+(hash(i,1)-.5)*.072],
      r:[0,(hash(i,3)-.5)*.29,0],s:[.749*size,LAYER+.045,.757/size]});
  }
});
export function sack(b:Build,variant:number) {
  const cloth=photo('burlap',['#fff3d6','#eacb96','#fbe0b0'][variant],.008);
  // Compressed bottom and shoulder leave broad bearing surfaces for the next layer.
  const outline=[[.01,0],[.73,.012],[.91,.10],[1,.34],[.97,.65],[.87,.89],[.73,.956],[.45,.972],[.07,.98]];
  const surface=(u:number,v:number):V3=>{
    const j=Math.min(outline.length-2,Math.floor(v*(outline.length-1))),q=v*(outline.length-1)-j;
    const rad=lerp(outline[j][0],outline[j+1][0],q),y=lerp(outline[j][1],outline[j+1][1],q),a=u*TAU;
    const squish=(x:number)=>Math.sign(x)*Math.pow(Math.abs(x),.72);
    const pleat=1+.042*Math.sin(a*7+variant)*Math.pow(y,3);
    return [.50*rad*squish(Math.cos(a))*pleat+.07*y*y,y,.51*rad*squish(Math.sin(a))*pleat];};
  sheet(b,14,8,surface,cloth,[1.5,1],true);
  tube(b,steps(9).map(i=>surface(.51,i/8)),.009,ropeMat(),8);
  rings(b,[.085,.951,0],[[.062,0],[.041,.042],[.064,.096],[.052,.109],[0,.096]],cloth,8);
  rings(b,[.085,.980,0],[[.041,0],[.054,.005],[.055,.018],[.043,.023]],ropeMat(),9);
}
export function chest(b:Build,kind:string) {
  const open=kind==='Open chest', box=photo('planks',kind==='Indigo chest'?'#465b71':'#a24638',.002);
  const band=iron();
  const bodyH=open?.64:.86;
  b.box([0,bodyH/2,0],[.94,bodyH,.93],box);
  for(const x of [-.33,.33]){
    for(const z of [-.469,.469])b.box([x,bodyH/2,z],[.061,bodyH,.013],band);
    if(!open)b.box([x,.975,0],[.066,.015,.92],band);
  }
  if(open){
    b.box([0,.799,-.29],[.94,.078,.46],box,[-.72,0,0]);
    b.ball([0,.685,.045],[.46,.27,.42],coinDrift(),12);
    for(const x of signs)b.box([x*.464,.67,0],[.021,.085,.93],box);
  }else b.box([0,.914,0],[.96,.115,.95],box);
  b.box([0,open?.57:.76,.479],[.10,.16,.022],gilt());
  for(const x of signs)b.torus([x*.479,.51,0],.073,.013,band,[0,Math.PI/2,0],12);
}
export const goldHeap=()=>{const m=photo(hasPlate('goldcoins')?'goldcoins':'coins','#fff6dc',.012,.34,.3);m.emissive.set('#ffe08a');m.emissiveMap=m.map;m.emissiveIntensity=.26;return m;};
export const coinDrift=()=>hasPlate('goldcoins')?goldHeap():hasPlate('coins')?photo('coins','#ffe2a1',.006,.36,.48):painted('Rupees and mohurs',ct('Rupee drift',256,256,(g,r)=>{
  g.fillStyle='#947747';g.fillRect(0,0,256,256);
  for(let i=0;i<1200;i++){const x=r()*280-12,y=r()*280-12,s=3+r()*5;g.fillStyle=i%3?'#c1bdac':'#e8b94f';
    g.strokeStyle=i%3?'#726e70':'#996a33';g.lineWidth=1.3;g.beginPath();g.ellipse(x,y,s,s*.72,.26,0,TAU);g.fill();g.stroke();
    g.strokeStyle=i%3?'#f1ead1':'#ffe7a1';g.beginPath();g.arc(x,y,s*.63,3.35,5.48);g.stroke();}
}),{rough:.34,metal:.52,bump:.0015});
export function wheel(b:Build) {
  const wood=teak(),rim=iron(),rot:V3=[0,Math.PI/2,0];
  b.torus([0,0,0],.771,.073,wood,rot,32);
  // Broad flat running surface, bounded by rolled iron lips.
  sheet(b,36,1,(u,v)=>[(v-.5)*.16,.846*Math.cos(TAU*u),.846*Math.sin(TAU*u)],both(rim));
  for(const s of signs)b.torus([s*.079,0,0],.841,.009,rim,rot,36);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,c=Math.cos(a),s=Math.sin(a);
    b.rod([0,c*.18,s*.18],[0,c*.747,s*.747],.058,wood,.039,6);
  }
  b.rod([-.16,0,0],[.16,0,0],.233,wood,.214,16);
  for(const s of signs){b.rod([s*.13,0,0],[s*.171,0,0],.218,rim,.201,16);b.ball([s*.177,0,0],[.054,.093,.093],gilt(),9);}
}
export function wagon(b:Build) {
  const wood=teak(),metal=iron();
  for(const z of [-1.72,1.72])b.rod([-1.48,.85,z],[1.48,.85,z],.108,metal);
  for(const x of [-.88,.88])b.box([x,1.07,0],[.19,.39,4.8],wood);
  for(let i=0;i<13;i++)b.box([0,BED-.08,(i-6)*.395],[2.88,.16,.386],wood);
  for(const s of signs){
    b.box([s*1.415,1.52,0],[.095,.28,5.15],wood);
    for(let j=0;j<7;j++){const z=(j-3)*.79;
      b.rod([s*1.39,1.20,z],[s*1.48,2.12,z],.048,wood,.042,8);
      b.box([s*1.472,1.48,z],[.022,.23,.105],metal);
      b.ball([s*1.49,1.51,z],[.019,.029,.029],metal,8);}
    b.rod([s*.80,1.12,1.20],[-.5,.75,2.53],.082,wood,.065,8);
  }
  b.torus([-.5,.75,2.6],.08,.023,metal,[0,0,0],20);
}
export const boardPos:V3[]=[[0,2.31,2.62],[-2.06,2.78,-.10]];
export function board(b:Build,side:boolean) {
  const w=side?3.2:2.5,h=side?1:.85,wood=teak();
  b.box([0,0,-.04],[w+.065,h+.065,.08],wood);
  b.geo(new THREE.PlaneGeometry(w,h),signMat('Bengal revenue', [['TAXES',178],['BENGAL · BIHAR · ORISSA',42]],'#153f38','#fff0c9',1024,320),[0,0,.004]);
  for(const s of signs){const x=s*(w/2-.13);
    tube(b,[[x,h*.39,.02],[x+s*.034,h*.58,-.015],[x*.96,h*.78,-.18],[x*.94,h*.65,-.30]],.021,ropeMat());
    for(const y of signs)b.ball([x,y*(h/2-.06),.013],[.021,.021,.011],gilt(),8);}
}
export const cargoGroups=new Map<string,LoadPiece[]>();
load.forEach(q=>{if(!cargoGroups.has(q.kind))cargoGroups.set(q.kind,[]);cargoGroups.get(q.kind)!.push(q);});
export const cargoModel=(kind:string):Model=>b=>kind.startsWith('Sack')?sack(b,Number(kind.slice(-1))):chest(b,kind);
// Slit seams on the outward sacks reveal an uneven bed of specie under the cloth.
export function burstSeams(b:Build){
  const bagMeshes=[0,1,2].map(i=>built('Sack '+i,cargoModel('Sack '+i)).filter(q=>q.m.name.startsWith('burlap')).map(q=>new THREE.Mesh(q.g,q.m)));
  const ray=new THREE.Raycaster();
  load.forEach((q,i)=>{
    if(!q.kind.startsWith('Sack')||hash(i,84)>.39)return;
    const [x,y,z]=q.p,[nx,nz]=tiers[q.level];
    const left=x-q.level*.012<-(nx-1)*.3535+.12,front=z+q.level*.009>(nz-1)*.35-.12;
    if(!left&&!front)return;
    const matrix=trs(q.p,q.r,q.s),inverse=matrix.clone().invert(),direction=new THREE.Vector3(left?1:0,0,left?0:-1);
    const localDir=direction.clone().transformDirection(inverse),meshes=bagMeshes[Number(q.kind.slice(-1))];
    const patch=(u:number,v:number):V3=>{
      const taper=.08+.92*Math.sin(Math.PI*u),cross=(u-.5)*.46,height=y+(.42+.26*u+.31*(v-.5)*taper)*q.s[1];
      const origin=new THREE.Vector3(left?x-.83:x+cross,height,left?z+cross:z+.83);
      ray.set(origin.applyMatrix4(inverse),localDir);
      const hit=ray.intersectObjects(meshes,false)[0];
      return hit?hit.point.applyMatrix4(matrix).addScaledVector(direction,-.004).toArray() as V3:q.p;
    };
    sheet(b,10,3,patch,both(coinDrift()));
    for(const v of [0,1])tube(b,steps(11).map(k=>patch(k/10,v)),.009,ropeMat(),10);
  });
}
export function driftModel(b:Build){
  const g=new THREE.SphereGeometry(1,10,6),a=g.attributes.position;
  for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);a.setY(i,y*(.93+.13*Math.sin(4*x+2*z)*Math.cos(3*z)));}
  g.computeVertexNormals();b.add(g,coinDrift());
}
// Lay cargo dressing onto the actual skinned sacks and lids. A ray in model space
// also works for the three sack sizes and the slight rotations of each article.
export function topSampler(id:string,make:Model) {
  const meshes=built(id,make).map(({g,m})=>new THREE.Mesh(g,m));
  const ray=new THREE.Raycaster(),inverse=new THREE.Matrix4(),sample=new THREE.Vector3();
  return (placement:Placement,x:number,z:number)=>{
    const transform=trs(placement.p,placement.r,placement.s);
    inverse.copy(transform).invert();sample.set(x,placement.p[1]+3,z).applyMatrix4(inverse);
    ray.set(sample,new THREE.Vector3(0,-1,0));
    const hit=ray.intersectObjects(meshes,false)[0];
    return hit?hit.point.applyMatrix4(transform).y:undefined;
  };
}
export function dressLoad(){
  const coins:Placement[][]=[[],[]],drifts:Placement[]=[],goods:Record<string,Placement[]>={Ledger:[],Scrolls:[],Silk:[],Lota:[]};
  const tops=new Map([...cargoGroups.keys()].map(id=>[id,topSampler(id,cargoModel(id))]));
  const onDrift=topSampler('Coin drifts',driftModel);
  let goodsIndex=0;
  load.forEach((q,i)=>{
    const [x,,z]=q.p,[nx,nz]=tiers[q.level],next=tiers[q.level+1]??[0,0];
    const left=Math.sign(x-q.level*.012)||1,front=Math.sign(z+q.level*.009)||1;
    const sideEdge=Math.abs(x-q.level*.012)>(nx-1)*.3535-.12;
    const endEdge=Math.abs(z+q.level*.009)>(nz-1)*.35-.12;
    const sideShelf=sideEdge&&next[0]<nx, endShelf=endEdge&&next[1]<nz;
    if(!sideEdge&&!endEdge&&q.kind!=='Open chest')return;
    const support=tops.get(q.kind)!;
    const px=x+(sideEdge?.30*left:0),pz=z+(!sideEdge&&endEdge?.31*front:0);
    const h=support(q,px,pz);
    if(h!==undefined){
      const drift:Placement={p:[px,h-.034,pz],s:[sideEdge?.19:.33,.12,sideEdge?.31:.18]};
      drifts.push(drift);
      for(let j=0;j<3;j++){
        const a=TAU*hash(i,j+3),r=.82*Math.sqrt(hash(i+5,j+9)),s=drift.s as V3;
        const cx=px+Math.cos(a)*r*s[0],cz=pz+Math.sin(a)*r*s[2],cy=onDrift(drift,cx,cz);
        if(cy!==undefined)coins[j%3===0?1:0].push({p:[cx,cy+.002,cz],r:[.13*Math.sin(a),a,.11*Math.cos(a)],s:.85+.39*hash(i,j)});
      }
    }
    if((sideShelf||endShelf)&&q.level<15&&i%2===0){
      const gx=x+(sideShelf?.225*left:0),gz=z+(sideShelf?-.11:.224*front);
      const gy=support(q,gx,gz);
      if(gy!==undefined){const kind=Object.keys(goods)[goodsIndex++%4];
        goods[kind].push({p:[gx,gy-.006,gz],r:[0,(sideShelf?Math.PI/2:0)+(hash(i)-.5)*.3,0],s:.76+.13*hash(i,5)});}
    }
  });
  return {coins,drifts,goods};
}
export function smallGoods(b:Build,type:string) {
  if(type==='Ledger'){b.box([0,.042,0],[.30,.071,.21],ivory());for(const y of [.008,.082])b.box([0,y,0],[.32,.014,.225],mahogany());b.box([-.148,.045,0],[.026,.083,.225],trim());}
  if(type==='Scrolls'||type==='Silk'){
    for(let i=0;i<3;i++){const rad=type==='Silk'?.072:.031,y=rad+(i===2?1.62*rad:0),z=i===2?0:(i-.5)*rad*2;
      const m=type==='Scrolls'?ivory():colour('Dyed silk '+i,['#126d73','#8a3962','#edd9aa'][i],.4);
      b.rod([-.19,y,z],[.19,y,z],rad,m,rad,12);for(const x of [-.09,.09])b.rod([x,y,z],[x+.018,y,z],rad+.002,ropeMat(),rad+.002,12);}
  }
  if(type==='Lota')rings(b,[0,0,0],[[.045,0],[.094,.026],[.106,.079],[.08,.13],[.043,.146],[.039,.176],[.068,.186],[.065,.197],[.045,.194]],gilt(),14);
}
export function net(b:Build) {
  const levels=tiers.map(([nx,nz],i)=>({x:i*.012,z:-i*.009,w:(nx-1)*.3535+.385,d:(nz-1)*.35+.39,y:i*LAYER+.32}));
  function onFace(i:number,face:number,u:number):V3 {
    const a=levels[i],v=clamp(u,-1,1);
    return face%2?[a.x+(face===1?1:-1)*a.w,a.y,a.z+v*a.d]:[a.x+v*a.w,a.y,a.z+(face===0?1:-1)*a.d];
  }
  for(let f=0;f<4;f++){
    for(let j=0;j<5;j++){
      const start=(j-2)*.44;
      const pts=levels.map((_,i)=>onFace(i,f,start+(i%2===0?.10:-.10)));
      const [x,,z]=pts[0];tube(b,[[x,0,z],...pts],.016,ropeMat(),36);
      for(let i=1;i<14;i+=2){
        const next=onFace(i+1,f,start+.34);
        tube(b,[pts[i],next],.010,ropeMat(),3);
      }
    }
  }
}
// Avalanches of coin down the front and the left face. They follow the load's own profile, spread as they fall, and their edges tuck in behind the sacks.
export const FLOWS=[{face:0,u0:-.10,top:15.6,bot:3.1,w0:.16,w1:.62,seed:3},{face:0,u0:.62,top:9.4,bot:3.3,w0:.10,w1:.34,seed:8},{face:3,u0:.05,top:15.2,bot:4.6,w0:.16,w1:.50,seed:5},{face:3,u0:-.62,top:8.2,bot:1.1,w0:.10,w1:.30,seed:11},{face:3,u0:.70,top:7.0,bot:1.2,w0:.10,w1:.24,seed:14},{face:1,u0:0,top:13,bot:3,w0:.14,w1:.5,seed:17}];
export function loadFace(face:number,u:number,lv:number,out:number):V3{
  const i=clamp(lv,0,15),a=Math.floor(Math.min(i,14.999)),q=i-a,at=(k:number)=>{const [nx,nz]=tiers[k];return [(nx-1)*.3535+.37,(nz-1)*.35+.37];};
  const [w0,d0]=at(a),[w1,d1]=at(Math.min(15,a+1)),w=lerp(w0,w1,q),d=lerp(d0,d1,q),x=i*.012,z=-i*.009,y=i*LAYER+.2;
  return face===0?[x+u*w,y,z+d+out]:face===1?[x+w+out,y,z+u*d]:[x-w-out,y,z+u*d];
}
export function flowPoint(f:typeof FLOWS[number],u:number,v:number):V3{
  const lv=lerp(f.top,f.bot,v),edge=Math.abs(u*2-1),wob=.07*Math.sin(v*17+f.seed)+.04*Math.sin(v*41+f.seed*2),half=lerp(f.w0,f.w1,v**.8)*(1+wob*2);
  const lump=.045*Math.sin(u*9+v*13+f.seed)+.035*Math.sin(u*21-v*29)+.02*Math.sin(u*47+v*61);
  const out=lerp(.17+lump,-.36,edge**4)-.22*Math.max(0,(.05-v)/.05)+.10*Math.sin(v*Math.PI*5+f.seed)**2*(1-edge);
  return loadFace(f.face,f.u0+(u*2-1)*half+wob*.6,lv,out);
}
export function avalanches(b:Build){for(const f of FLOWS)sheet(b,26,90,(u,v)=>flowPoint(f,f.face===0?u:f.face===1?1-u:u,v),both(goldHeap()),[2.4*f.w1/.5,(f.top-f.bot)*.5]);}
// loose coins lying proud of the avalanches, a few of them silver
export const proud=():Placement[][]=>{const out:Placement[][]=[[],[]];FLOWS.forEach((f,k)=>{const n=Math.round(60*(f.top-f.bot)*f.w1);for(let i=0;i<n;i++){const u=.12+.76*hash(i,k+31),v=.02+.96*hash(i,k+47),p=flowPoint(f,u,v),o=.012;
  const tilt=.5+.9*hash(i,k+59),q:V3=f.face===0?[p[0],p[1],p[2]+o]:f.face===1?[p[0]+o,p[1],p[2]]:[p[0]-o,p[1],p[2]];out[i%6===0?0:1].push({p:q,r:f.face===0?[tilt,hash(i,k+61)*.8-.4,0]:[0,hash(i,k+61)*.8-.4,f.face===1?-tilt:tilt],s:[1.9,2.6,1.9]});}});return out;};
export const coinModel=(b:Build,gold:boolean)=>b.rod([0,-.003,0],[0,.003,0],.029,gold?brightGold():silver(),.029,10);
export function Heap({t}:Timed){
  const sway=heapSway(t),dressing=useMemo(dressLoad,[]),loose=useMemo(proud,[]);
  return <group name="Revenue cargo" position={[0,BED,0]} rotation={[sway*.52,0,sway]}>
    {[...cargoGroups].map(([kind,places])=><Instances key={kind} id={kind} places={places} make={cargoModel(kind)}/>)}
    <Instances id="Coin drifts" places={dressing.drifts} make={driftModel}/>
    {dressing.coins.map((places,i)=><Instances key={i} id={i?'Mohurs':'Rupees'} places={places} make={b=>coinModel(b,!!i)}/>)}
    {Object.entries(dressing.goods).map(([type,places])=><Instances key={type} id={type} places={places} make={b=>smallGoods(b,type)}/>)}
    <Parts k="Coin avalanches" make={avalanches}/>{loose.map((places,i)=><Instances key={'p'+i} id={i?'Loose mohurs':'Loose rupees'} places={places} make={b=>coinModel(b,!!i)}/>)}
    <Parts k="Opened sack seams" make={burstSeams}/><Parts k="Wagon cargo net" make={net}/>
  </group>;
}



export const SHED=150;
export const spill=steps(SHED+1).map(i=>{
  const bag=i===SHED,front=i%2===0&&!bag;
  const delay=.13*hash(i,17)+.5*hash(i,18)**2*(bag?0:1),x=front?-.95-.32*hash(i,1):-1.43,z=front?2.51:1.03+.89*hash(i,2);
  const h=bag?.18:.009, y=bag?1.84:front?1.688:1.663;
  return {front,delay,x,z,h,y,slide:.13+.07*hash(i,4),vx:front?-.60-.35*hash(i,5):-.64-.34*hash(i,5),
    vz:front?1.22+.66*hash(i,6):.44+.55*hash(i,6),vy:bag?.08:.22+.65*hash(i,7)};
});
export function spillPose(t:number,i:number){
  const a=spill[i],age=Math.max(0,t-BREAK-a.delay), slide=Math.min(1,age/a.slide), air=Math.max(0,age-a.slide);
  const hit=(a.vy+Math.sqrt(a.vy*a.vy+19.62*(a.y-a.h)))/9.81;
  const rebound=(9.81*hit-a.vy)*(i===SHED?.20:.32),next=2*rebound/9.81;
  const after=clamp(air-hit,0,next),forward=Math.min(air,hit)+.56*after;
  const y=air<=hit?a.y+a.vy*air-4.905*air*air:a.h+rebound*after-4.905*after*after;
  const release=BREAK+a.delay+a.slide;
  const p:V3=[CART.x+a.x+a.vx*(slide*.17+forward),Math.max(a.h,y),cartZ(Math.min(t,release))+a.z+a.vz*(slide*.17+forward)];
  const spin=Math.sin(Math.PI*clamp(air/hit))+Math.sin(Math.PI*after/next)*.35;
  const r:V3=[spin*(i===SHED?.45:3.5),hash(i,22)*TAU+Math.min(air,hit+next)*1.6,spin*.34];
  return {p,r,landed:air>=hit+next};
}
export const spriteTexture=()=>ct('Soft powder cloud',128,128,(g,r)=>{
  for(let i=0;i<23;i++){const a=r()*TAU,d=27*r(),x=64+d*Math.cos(a),y=64+d*Math.sin(a),rad=16+r()*18;
    const f=g.createRadialGradient(x,y,0,x,y,rad);f.addColorStop(0,'rgba(255,255,255,.41)');f.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=f;g.fillRect(x-rad,y-rad,rad*2,rad*2);}
});
export function Puff({p,size,opacity,smoke=false}:{p:V3;size:number;opacity:number;smoke?:boolean}){
  return <sprite userData={{auditSkip:true}} position={p} scale={[size,size*(smoke?1.26:.74),1]}><spriteMaterial name={smoke?'Cook fire smoke':'Wheel dust'} map={spriteTexture()} color={smoke?'#bfb4b4':'#d0ab7f'} transparent opacity={opacity} depthWrite={false}/></sprite>;
}
export function cartEffects(t:number){
  const end=cartZ(t),start=cartZ(BREAK),travel=end-start;
  const dust:React.ReactNode[]=[];
  if(travel>.001) for(let i=Math.max(0,Math.floor((t-BREAK-1)*15));i<=Math.floor((t-BREAK)*15);i++){
    const birth=BREAK+i/15,age=t-birth,cz=cartZ(birth);
    if(age>=1||cz-cartZ(birth-1/30)<.0001)continue;
    for(const side of signs){const x=CART.x+side*(1.46+age*.26),z=cz+(i%2?1.72:-1.72)-age*.43;
      dust.push(<Puff key={i+' '+side} p={[x,.07+age*(.31+.22*hash(i)),z]} size={.24+.85*age} opacity={.39*(1-age)**2}/>);}
  }
  return <>{dust}{travel>.001&&signs.map(s=><Parts key={s} k="Pressed wheel rut" make={b=>{
    b.ball([0,0,0],[.102,.003,.5],colour('Compacted track','#89684e'),10);
    for(const k of signs)b.ball([k*.10,.001,0],[.023,.008,.50],colour('Raised rut edge','#c3a07b'),8);
  }} p={[CART.x+s*1.48,.002,start-1.72+travel/2]} s={[1,1,travel]} shadow={false}/>)}</>;
}
export const spilledCoinParts=(gold:boolean)=>built(gold?'Spilled mohur':'Spilled rupee',b=>coinModel(b,gold))[0];
export function Spillage({t}:Timed){
  const bag=spillPose(t,SHED),batch=useMemo(()=>[true,true].map((gold)=>{
    const q=spilledCoinParts(gold);const im=new THREE.InstancedMesh(q.g,q.m,SHED/2);im.name=q.m.name;im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;return im;
  }),[]);
  for(let i=0;i<SHED;i++){const q=spillPose(t,i);batch[i%2].setMatrixAt(Math.floor(i/2),trs(q.p,q.r,[1.9,2.4,1.9]));}
  batch.forEach(im=>{im.instanceMatrix.needsUpdate=true;});
  return <>{batch.map((im,i)=><primitive object={im} key={i} userData={{auditSkip:true}}/>)}
    <group position={bag.p} rotation={bag.r}><Parts k="Sack 1" make={b=>sack(b,1)} p={[0,-.18,0]} s={[.46,.37,.44]}/></group>
    {bag.p[1]<.6&&<Contact p={[bag.p[0],0,bag.p[2]]} w={.72} d={.57}/>}
  </>;
}
export function MoneyCart({t}:Timed) {
  return <><group position={[CART.x,0,cartZ(t)]} name="Revenue wagon">
    <Contact p={[0,0,0]} w={3.96} d={6.35} o={.56}/>
    <Parts k="Timber wagon" make={wagon}/>
    {signs.flatMap(s=>[-1.72,1.72].map(z=><group key={s+' '+z} position={[s*1.48,CART.wheel,z]} rotation={[wheelRot(t),0,0]}><Parts k="Tyred wheel" make={wheel}/></group>))}
    <Heap t={t}/>
    {boardPos.map((p,i)=><Parts key={i} k={i?'Port taxes board':'Front taxes board'} make={b=>board(b,!!i)} p={p} r={[0,i?-Math.PI/2:0,0]}/>)}
    <Parts k="Lash rails and spill ledges" make={b=>{
      for(const s of signs){
        b.rod([s*1.16,1.46,2.42],[s*1.13,2.92,2.44],.041,teak());tube(b,[[-1.44,1.36,-.10+s*1.36],[-1.80,1.60,-.10+s*1.36],[-1.96,2.1,-.10+s*1.36],[-1.96,3.43,-.10+s*1.36]],.04,teak());
      }
      b.rod([-1.21,2.88,2.44],[1.21,2.88,2.44],.041,teak());
      b.rod([-1.96,3.41,-1.64],[-1.96,3.41,1.44],.042,teak());
      b.box([0,1.63,2.50],[2.86,.11,.21],teak());
    }}/>
  </group><Spillage t={t}/>{cartEffects(t)}</>;
}
export function towPoint(t:number,u:number):V3 {
  const {a,b,slack}=ropeAt(t),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz);
  // When the hitch passes the front pole the towline bears against its near side.
  const px=TENT.x-a[0],pz=TENT.zf-a[2];
  const along=clamp((px*dx+pz*dz)/(l*l),.001,.999);
  const lateral=(px*dz-pz*dx)/l;
  const bend=0;void lateral;void along;
  const wave=slack*.43*Math.sin(u*TAU*2.2)*Math.sin(Math.PI*u)+(1-slack)*bend;
  const resting=.038+Math.max(0,a[1]-.038)*(1-clamp(u/.22))**2;
  return [lerp(a[0],b[0],u)+dz/l*wave,Math.max(.036,lerp(lerp(a[1],b[1],u)-.04*4*u*(1-u),resting,slack)),lerp(a[2],b[2],u)-dx/l*wave];
}
// Fixed topology, rewritten from the cue for each frame. Three helices share the same moving centreline.
export function TowRope({t}:Timed) {
  const n=112,sides=5;
  const strands=useMemo(()=>steps(3).map(()=>{
    const g=new THREE.BufferGeometry(),idx:number[]=[];
    g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array((n+1)*sides*3),3));
    for(let i=0;i<n;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides);}
    g.setIndex(idx);return g;
  }),[]);
  const pts=steps(n+1).map(i=>new THREE.Vector3(...towPoint(t,i/n)));
  const normal=new THREE.Vector3(),across=new THREE.Vector3(),tangent=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  pts.forEach((p,i)=>{
    tangent.subVectors(pts[Math.min(n,i+1)],pts[Math.max(0,i-1)]).normalize();
    across.crossVectors(up,tangent).normalize();normal.crossVectors(tangent,across).normalize();
    strands.forEach((g,k)=>{
      const a=TAU*(i/n*23+k/3),attr=g.attributes.position;
      for(let j=0;j<sides;j++){const v=TAU*j/sides+a,rx=.018*Math.cos(a)+.017*Math.cos(v),ry=.018*Math.sin(a)+.017*Math.sin(v);
        attr.setXYZ(i*sides+j,p.x+rx*across.x+ry*normal.x,p.y+rx*across.y+ry*normal.y,p.z+rx*across.z+ry*normal.z);}
    });
  });
  strands.forEach(g=>{g.attributes.position.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();});
  const yaw=Math.atan2(tangent.x,tangent.z);
  return <>{strands.map((g,i)=><mesh key={i} geometry={g} material={colour('Hemp strand '+i,['#bd9561','#987044','#d2ab78'][i])} castShadow receiveShadow/>)}
    {ropeAt(t).slack>.6&&<Parts k="Spliced rope eye" p={pts[n].toArray() as V3} r={[0,yaw,0]} make={b=>{
      const pts:V3[]=steps(17).map(i=>{const a=i/16*TAU;return [.082*Math.sin(a),0,.119*(1-Math.cos(a))];});
      tube(b,pts,.019,ropeMat(),24);for(let j=0;j<4;j++)b.torus([0,0,-j*.012],.026,.005,gilt(),[0,0,0],10);
    }}/>}</>;
}


export const terrainZ=[...steps(85).map(i=>i*180/84-90),8,9.25].sort((a,b)=>a-b);
export function terrainProfile(x:number,z:number){
  const fade=clamp((Math.hypot(x,z)-12)/18);
  // A shallow worn lane beyond the actors gives the low reveal lens clearance.
  const worn=.028*clamp((z-8)/1.15)*clamp((13-z)/1.9)*clamp((6.8-Math.abs(x-3.6))/1.2);
  return -.001-worn+fade*(.24+.21*Math.sin(x*.19+z*.14)+.11*Math.cos(z*.41-x*.07));
}
// Match the two rendered triangles of each terrain cell at prop and tuft anchors.
export function groundY(x:number,z:number){
  const cell=180/84,u=(x+90)/cell,i=Math.floor(u),j=Math.max(0,terrainZ.findIndex(v=>v>=z)-1);
  const x0=i*cell-90,z0=terrainZ[j],z1=terrainZ[j+1],fx=u-i,fz=(z-z0)/(z1-z0);
  const y10=terrainProfile(x0+cell,z0),y01=terrainProfile(x0,z1);
  return fx+fz<=1 ? terrainProfile(x0,z0)*(1-fx-fz)+y10*fx+y01*fz :
    terrainProfile(x0+cell,z1)*(fx+fz-1)+y10*(1-fz)+y01*(1-fx);
}
export const scatter:Placement[][]=[[],[],[],[],[],[]];
for(let i=0;scatter.reduce((n,a)=>n+a.length,0)<3100;i++){
  let x=(hash(i,71)-.5)*42,z=hash(i,72)*38-24;
  if(i%5===0){const peg=pegPoints[i%6];x=peg[0]+(hash(i,73)-.5)*1.05;z=peg[2]+(hash(i,74)-.5)*1.1;}
  if(i%5===1){x=-3.13-hash(i,73)*.49;z=-3.2+2.6*hash(i,74);}
  if(x>-2.74&&x<2.94&&z>-3.14&&z<2.45)continue;
  const traffic=x>-1.2&&x<2.9&&z>.32&&z<5.2;
  if(traffic&&hash(i,75)>.13)continue;
  if(x>2.4&&x<4.65&&z>8.6&&z<10.7)continue;
  const j=i%6,size=(traffic?.46:[.72,1,1.47][j%3])*(.75+.48*hash(i,76));
  scatter[j].push({p:[x,groundY(x,z)+.002,z],r:[0,TAU*hash(i,77),0],s:size});
}
export function terrain(b:Build){
  const soil=photo(hasPlate('parade')?'parade':'road','#cfae86',.008);
  sheet(b,84,terrainZ.length-1,(u,v)=>{const x=(u-.5)*180,z=terrainZ[Math.round(v*(terrainZ.length-1))];return [x,terrainProfile(x,z),z];},soil,[62,62],true);
}
export function tracks(b:Build) {
  const sole=colour('Heel impressions','#a78362');
  for(let trail=0;trail<6;trail++)for(let j=0;j<26;j++){
    const x=(trail-2.5)*2.15+Math.sin(j*.27+trail)*.42+(j%2-.5)*.21,z=-9+j*.72+.21*hash(j,trail);
    if(x>-2.73&&x<2.92&&z>-3.13&&z<2.43)continue;
    const y=groundY(x,z)+.005;
    b.ball([x,y,z],[.041,.002,.064],sole,6);
    b.box([x,y,z-.098],[.062,.003,.044],sole,[0,.18*Math.sin(j),0]);
  }
}
export function ParadeGround(){
  const grass=useMemo(()=>{
    const im=makeGrass({n:1050,seed:1765,place:r=>{
      const x=(r()-.5)*62,z=r()*43-28;return Math.abs(x)<7&&z>-9?null:[x,z];
    },yAt:groundY,h:[.07,.32],w:[.009,.021],dry:.84,tuft:[12,.14],shadow:false});
    im.material.name='Dry parade grass';return im;
  },[]);
  return <><Parts k="Parade earth" make={terrain} shadow={false}/><Parts k="Boot tracks" make={tracks} shadow={false}/>
    {scatter.map((places,j)=><Instances id={'Ground scatter '+j} key={j} places={places} shadow={false} make={b=>{
      if(j<3){const g=new THREE.IcosahedronGeometry(1,0);g.scale(.035,.021,.028);b.geo(g,colour('Pebble '+j,['#9a8275','#b89777','#b8a99b'][j]),[0,.009,0]);}
      else {b.rod([-.048,.003,0],[.018,.009,.005],.0036,ropeMat(),.0028,3);b.rod([.018,.009,.005],[.071,.006,.017],.0028,ropeMat(),.001,3);}
    }}/>)}
    <primitive object={grass} userData={{auditSkip:true}}/>
  </>;
}

export function drum(b:Build) {
  const red=trim(),hide=photo('linen','#e9d7ab',.0018);
  rings(b,[0,0,0],[[.31,.016],[.325,.03],[.315,.52],[.327,.53]],colour('Company blue drum shell','#253f59',.45),28);
  for(const y of [.045,.49]){b.rod([0,y-.027,0],[0,y+.027,0],.326,red,.326,30);b.torus([0,y,0],.327,.008,gilt(),[Math.PI/2,0,0],32);}
  b.rod([0,.524,0],[0,.54,0],.307,hide,.309,30);
  const cord=(a:number,y:number):V3=>[.327*Math.cos(a),y,.327*Math.sin(a)];
  for(let i=0;i<12;i++){const a=i*TAU/12;
    tube(b,[cord(a,.49),cord(a+TAU/24,.045),cord(a+TAU/12,.49)],.009,ropeMat(),5);
    const p=cord(a+.09,.29);b.ball(p,[.023,.046,.02],mahogany(),7);}
  for(const s of signs)b.rod([-.22,.554,s*.07],[.22,.558,-s*.04],.009,teak(),.014,7);
}
export function musketStand(b:Build) {
  for(let i=0;i<5;i++){
    const a=i*TAU/5,at=(r:number,y:number):V3=>[r*Math.cos(a),y,r*Math.sin(a)];
    tube(b,[at(.42,.05),at(.34,.33),at(.21,.69),at(.14,.96)],.038,mahogany(),7);
    b.ball(at(.40,.105),[.06,.106,.043],mahogany(),8);
    b.rod(at(.25,.59),at(-.07,1.58),.016,iron(),.013,8);
    for(const [r,y] of [[.22,.69],[.14,.94]])b.rod(at(r,y),at(r-.005,y+.025),.032,gilt(),.03,7);
  }
  b.torus([0,.99,0],.14,.016,ropeMat(),[Math.PI/2,0,0],15);
}
export function stool(b:Build) {
  for(const z of [-.18,.18])for(const s of signs)b.rod([s*.25,.016,z],[-s*.22,.43,z],.025,mahogany());
  sheet(b,7,4,(u,v)=>[(u-.5)*.49,.445-.045*Math.sin(u*Math.PI),(v-.5)*.43],both(photo('leather','#a36b4b',.002)),[1,1],true);
  const felt=both(colour('Tricorn felt','#282733'));
  b.ball([0,.477,0],[.152,.117,.144],felt,12);
  sheet(b,36,5,(u,v)=>{const a=TAU*u,corner=(1+Math.cos(3*a))*.5,r=.129+v*(.072+.071*corner);
    return [r*Math.cos(a),.464+.105*v*(1-corner),r*Math.sin(a)];},felt);
  tube(b,steps(37).map(i=>{const a=TAU*i/36,c=(1+Math.cos(3*a))*.5,r=.201+.071*c;return [r*Math.cos(a),.464+.105*(1-c),r*Math.sin(a)];}),.007,gilt(),40);
}
export function stackedArms(b:Build) {
  for(const z of [-.42,.44]){
    for(const s of signs)b.rod([s*.22,0,z],[-s*.12,.28,z],.032,teak());
    b.rod([-.18,.235,z],[.18,.235,z],.021,teak());
  }
  for(let i=0;i<3;i++){
    const x=(i-1)*.115,y=.275+(i%2)*.025;
    tube(b,[[x,y,-.70],[x,y+.025,-.55],[x,y+.022,-.33],[x,y+.043,.27]],.037,mahogany(),8);
    b.ball([x,y,-.61],[.041,.061,.12],mahogany(),8);
    b.rod([x,y+.058,-.26],[x,y+.077,.82],.016,iron(),.014,7);
    for(const z of [-.14,.21])b.rod([x,y+.044,z],[x,y+.044,z+.024],.032,gilt(),.032,7);
  }
}
export function Foreground(){
  return <>{([['Company field drum',drum,5.72,4.5,.92],['Folding stool and tricorn',stool,5.25,5.6,.86]] as [string,Model,number,number,number][]).map(([id,make,x,z,w])=>
    <group key={id} position={[x,groundY(x,z),z]} rotation={[0,-.28,0]}><Parts k={id} make={make}/><Contact p={[0,0,0]} w={w} d={w}/></group>)}</>;
}
export const tentSites=steps(15).map(i=>{
  const row=Math.floor(i/5),col=i%5;
  const x=[-15,-8,4.8,12,20][col]+(row-1)*1.43+(hash(i,11)-.5)*1.3,z=-11-row*6.9+(hash(i,12)-.5)*2;
  return {x,z,id:(row+col)%4,angle:(hash(i,13)-.5)*.68,size:.83+hash(i,14)*.34};
});
export function fieldTent(b:Build,id:number) {
  const linen=id===2?photo('linen','#c77d75',.002):canvas(),binding=trim();
  if(id%2===1){ // Bell tent with sewn gores and a split fly.
    const n=18,at=(u:number,v:number):V3=>{const a=(.042+.916*u)*TAU,r=lerp(1.68,.035,v)-.10*Math.sin(Math.PI*v);
      return [r*Math.sin(a),.30+v*2.64,r*Math.cos(a)];};
    sheet(b,n,8,at,both(linen),[8,2.5]);
    sheet(b,n,1,(u,v)=>{const [x,,z]=at(u,0);return[x,v*.30,z];},both(linen),[8,.4]);
    for(let j=0;j<=n;j+=2){const u=j/n,p=at(u,0);
      tube(b,[at(u,1),at(u,.5),p],.012,ropeMat(),8);
      b.rod(p,[p[0]*1.28,.02,p[2]*1.28],.009,ropeMat(),.008,4);}
    b.rod([0,0,0],[0,3.08,0],.034,teak(),.019);
  }else{
    const ridge=2.47,w=1.48,d=1.77;
    for(const s of signs){
      sheet(b,6,8,(u,v)=>[s*w*v,lerp(ridge,.64,v)-.075*Math.sin(Math.PI*v)*Math.sin(Math.PI*u),lerp(-d,d,u)],both(linen),[3,2]);
      b.box([s*w,.33,0],[.035,.65,d*2],linen);
      for(const end of signs)sheet(b,6,4,(u,v)=>[s*lerp(.18+.32*(1-v),w,u),lerp(0,lerp(ridge-.23,.64,u),v),end*d],both(linen),[1,2]);
      for(const z of [-d,0,d])b.rod([s*w,.62,z],[s*(w+.6),.02,z+.18],.014,ropeMat(),.009,5);
    }
    b.rod([0,ridge,-d-.08],[0,ridge,d+.08],.035,binding);
    for(const z of signs)b.rod([0,.01,z*d],[0,ridge+.08,z*d],.029,teak());
  }
}
export function gunCarriage(b:Build) {
  for(const s of signs){
    b.torus([s*.51,.47,0],.43,.045,iron(),[0,Math.PI/2,0],22);
    for(let j=0;j<8;j++){const a=TAU*j/8;b.rod([s*.51,.47,0],[s*.51,.47+.41*Math.cos(a),.41*Math.sin(a)],.029,teak(),.023,6);}
    b.rod([s*.29,.63,.21],[s*.13,.10,-1.31],.092,teak(),.059,6);
  }
  b.rod([-.57,.47,0],[.57,.47,0],.074,iron());
  b.rod([0,.70,-.64],[0,.94,.92],.145,iron(),.105,14);
  b.rod([0,.928,.84],[0,.943,.95],.122,iron(),.123,14);
  b.ball([0,.69,-.65],[.15,.14,.12],iron(),10);
}
export const flagMat=()=>both(painted('Company ensign 1707',ct('Company ensign',520,260,g=>{
  for(let i=0;i<13;i++){g.fillStyle=i%2?'#f5e9d4':'#b52f39';g.fillRect(0,i*20,520,20);}
  g.save();g.beginPath();g.rect(0,0,226,140);g.clip();g.fillStyle='#233e65';g.fillRect(0,0,226,140);
  g.strokeStyle='#f8efdb';g.lineWidth=25;g.beginPath();g.moveTo(0,0);g.lineTo(226,140);g.moveTo(226,0);g.lineTo(0,140);g.stroke();
  for(const [width,col] of [[37,'#f8efdb'],[22,'#ac2536']] as const){
    g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(113,0);g.lineTo(113,140);g.moveTo(0,70);g.lineTo(226,70);g.stroke();}
  g.restore();
}),{rough:.92,bump:.0004}));
export function Ensign({t}:Timed) {
  const geo=useMemo(()=>new THREE.PlaneGeometry(1,1,24,6),[]),pos=geo.attributes.position;
  for(let j=0;j<=6;j++)for(let i=0;i<=24;i++){const u=i/24,v=1-j/6;
    pos.setXYZ(j*25+i,u*3.08,6.0+v*1.53-u*.21+.11*u*Math.sin(u*7-t*2+v),u*(.27*Math.sin(u*10-t*2.4)+.085*Math.sin(u*18+v*3-t*3)));}
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  return <group position={[-6,groundY(-6,-8),-8]}>
    <Contact p={[0,0,0]} w={.6} d={.52}/><Parts k="Ensign staff" make={b=>{b.rod([0,0,0],[0,7.71,0],.064,teak(),.033);b.ball([0,7.76,0],[.064,.104,.064],gilt());b.rod([.057,.34,0],[.057,7.53,0],.009,ropeMat());}}/>
    <mesh material={flagMat()} geometry={geo} castShadow receiveShadow/>
  </group>;
}
export const fires=[[-4,-12.4],[9.2,-18.3]];
export function Camp({t}:Timed){
  return <><Ensign t={t}/>
    {tentSites.map(({x,z,id,angle,size},i)=><group key={i} position={[x,groundY(x,z),z]} rotation={[0,angle,0]} scale={size}>
      <Contact p={[0,0,0]} w={4.35} d={4.6}/><Parts k={'Camp tent '+id} make={b=>fieldTent(b,id)}/></group>)}
    {([['Stacked muskets',musketStand,-4.9,-9.5],['Stacked muskets',musketStand,8.1,-10.1],['Field gun carriage',gunCarriage,11,-12.6],
      ['Water jars',(b:Build)=>{for(let j=0;j<3;j++){const x=(j-1)*.43;rings(b,[x,0,.1*(j%2)],[[.09,0],[.19,.06],[.213,.24],[.18,.37],[.084,.42],[.078,.48],[.104,.49],[.10,.52],[.076,.51]],j===1?gilt():colour('Red earthenware','#ae5b40'),15);}},-3.8,-9.7]] as [string,Model,number,number][]).map(([id,make,x,z])=>
        <group key={x} position={[x,groundY(x,z),z]} rotation={[0,-.67,0]}><Contact p={[0,0,0]} w={1.73} d={1.63}/><Parts k={id} make={make}/></group>)}
    {fires.map(([x,z],i)=><group key={i} position={[x,groundY(x,z),z]}><Contact p={[0,0,0]} w={1} d={1}/>
      <Parts k="Cook fire" make={b=>{for(let j=0;j<8;j++){const a=j*TAU/8;b.ball([.32*Math.cos(a),.065,.32*Math.sin(a)],[.09,.068,.09],iron(),6);}
        for(let j=0;j<4;j++){const a=j*1.6;b.rod([.27*Math.sin(a),.057,.27*Math.cos(a)],[0,.21,0],.054,mahogany(),.036);
          b.ball([.11*Math.sin(a),.14,.11*Math.cos(a)],[.052,.14,.048],glow('#ff9b3e',2.5),7);}}}/>
      {steps(7).map(j=>{const age=(t*.22+j/7+i*.31)%1;return <Puff key={j} smoke p={[.81*age+.16*Math.sin(age*8+i),.21+age*2.63,age*.26]} size={.26+age*1.12} opacity={Math.sin(Math.PI*age)*.36}/>;})}
    </group>)}
  </>;
}


export const stone=()=>photo(hasPlate('sandstone')?'sandstone':'fieldstone','#cc826a',.023);
export function pavilion(b:Build) {
  const red=stone(),lime=photo('limestone','#edc7a7',.009);
  b.rod([0,0,0],[0,.46,0],2.25,red,2.25,8);
  for(let j=0;j<8;j++){const a=j*TAU/8,x=1.64*Math.cos(a),z=1.64*Math.sin(a);
    rings(b,[x,.45,z],[[.19,0],[.23,.12],[.14,.27],[.126,2.01],[.23,2.17],[.22,2.30]],lime,8);
    const next=(j+1)*TAU/8;b.rod([x,2.68,z],[1.64*Math.cos(next),2.68,1.64*Math.sin(next)],.19,red,.19,6);
  }
  rings(b,[0,2.67,0],[[1.67,0],[2.43,.13],[2.28,.25],[1.72,.43],[1.73,.68],[1.53,.82],[1.61,1.02],[1.48,1.39],[1.17,1.74],[.61,2.09],[.20,2.33],[.15,2.47],[.03,2.91]],lime,24);
}
export function fort(b:Build) {
  const m=stone(),foot=photo('fieldstone','#9b6459',.024),cap=colour('Fort coping','#df997a');
  const gateX=1.5,half=3.65;
  for(const [a,c] of [[-65,gateX-half],[gateX+half,65]]){
    b.box([(a+c)/2,6.5,0],[c-a,13,3.6],m,[0,0,0],3.75);
    b.box([(a+c)/2,1.05,.12],[c-a,2.1,3.62],foot,[0,0,0],3.1);
  }
  // The gateway is cut through the thickness of the wall; voussoirs follow its two arcs.
  const arch=(u:number)=>5.4+4.21*(1-Math.abs(u)**1.62)**.68;
  for(const z of [-1.8,1.8])sheet(b,40,3,(u,v)=>{const d=2*u-1;return[gateX+d*half,lerp(arch(d),13,v),z];},both(m),[2.3,1.4]);
  sheet(b,40,2,(u,v)=>[gateX+(u*2-1)*half,arch(2*u-1),lerp(-1.8,1.8,v)],both(foot),[2.1,1]);
  for(let j=0;j<26;j++)sheet(b,2,1,(u,v)=>{const d=(j+.04+u*.92)/13-1;return[gateX+d*(half+.48*v),arch(d)+v*.56,1.825];},cap);
  for(const s of signs)b.box([gateX+s*(half+.22),2.7,1.83],[.44,5.4,.18],cap);
  for(const y of [11.9,12.88])b.box([0,y,.03],[130,.19,3.89],cap);
  function merlon(x:number,y:number,z:number,angle:number){
    b.box([x,y+.38,z],[.94,.76,.53],m,[0,angle,0],2);
    const g=new THREE.CylinderGeometry(.32,.63,.35,4);g.rotateY(Math.PI/4);g.scale(1,1,.57);b.geo(g,cap,[x,y+.93,z],[0,angle,0]);
  }
  for(let j=0;j<84;j++)merlon(-64+j*1.54,13,1.54,0);
  for(let i=0;i<5;i++){
    const x=[-60,-31,-5.9,10.0,48][i],r=i===0||i===4?5.0:4.15,z=.48;
    rings(b,[x,0,z],[[r+.55,0],[r+.60,.4],[r+.40,2.08],[r,5],[r,12.6],[r+.26,12.85],[r+.28,13.12],[r,13.37],[r,13.78],[0,13.78]],m,26);
    rings(b,[x,0,z],[[r+.62,0],[r+.63,.4],[r+.43,2.05]],foot,26);
    for(let j=0;j<18;j++){const a=j*TAU/18;merlon(x+(r-.2)*Math.sin(a),13.76,z+(r-.2)*Math.cos(a),a);}
    for(let j=0;j<8;j++){const a=(j+.5)*Math.PI/8-Math.PI/2;
      b.box([x+r*Math.sin(a),10.4,z+r*Math.cos(a)],[.16,.74,.065],iron(),[0,a,0]);}
  }
}
export const treeSites=steps(18).map(i=>{
  const rowX=-32+i*7.9+(hash(i,4)-.5)*2.2;
  // Leave a break in the grove on the line from the back curtains to the gateway.
  const x=i<10?(i===3?-13.8:i===4?5.8:rowX):14+hash(i,3)*26;
  const z=i<10?-31-hash(i,5)*15:-28+(i-10)*4.48;
  return {x,z,id:i%3,size:.78+.52*hash(i,2),yaw:TAU*hash(i)};
});
export function palm(b:Build){
  const bark=photo('planks','#926f53',.006);
  tube(b,[[0,-.1,0],[.06,1.5,.08],[.34,3.8,.14],[.53,6.55,0]],.146,bark,18);
  for(let i=0;i<12;i++){const y=.52+i*.48;b.torus([.53*(y/6.55)**1.18,y,.10*Math.sin(y/6.55*Math.PI)],.14,.017,bark,[Math.PI/2,0,0],10);}
  for(let j=0;j<13;j++){
    const a=j*2.4,len=2.36+.57*hash(j),lift=.9+hash(j,1)*.8;
    const spine=(v:number,side=0):V3=>[.53+Math.sin(a)*v*len+Math.cos(a)*side,6.55+Math.sin(Math.PI*v)*lift-v*v*.85-Math.abs(side)*.49,Math.cos(a)*v*len-Math.sin(a)*side];
    tube(b,steps(7).map(i=>spine(i/6)),.037,colour('Palm rachis','#81904c'),8);
    for(let k=1;k<=10;k++)for(const s of signs){
      const v=k/12,w=s*(.17+.31*Math.sin(Math.PI*v));
      sheet(b,1,2,(u,h)=>spine(v+(u-.5)*.11*(1-h)+h*.075,h*w),both(colour('Palm fronds','#527344')));
    }
  }
}
export function Grove(){
  const trees=useMemo(()=>[0,1].map(id=>{
    const f=id===0?FOLIAGE.mediterranean:FOLIAGE.summer;
    const mesh=buildTree({seed:411+id,trunkH:id===0?3.45:3.08,trunkR:id===0?.19:.28,limbs:id===0?4:3,depth:1,lenK:.79,spread:[1.0],up:.37,wobble:.19,
      leafR:id===0?[1.22,1.56]:[1.64,1.93],cardsPerM2:.62,card:id===0?.45:.61,leafCol:f.leaf,squash:id===0?.94:.78,coreK:.94,sun:SUN});
    return [{g:mesh.wood,m:named(barkMaterial('#856952','#453d38','#b7a086',id+2),'Tree bark '+id)},
      {g:mesh.cores,m:named(coreMaterial(f,SUN,id+7),id?'Mango crown':'Neem crown')},{g:mesh.leaves,m:named(leafMaterial(id?'round':'olive',f,SUN),id?'Mango leaves':'Neem leaves')}];
  }),[]);
  return <>{treeSites.map(({x,z,id,yaw,size},i)=><group key={i} position={[x,groundY(x,z),z]} rotation={[0,yaw,0]} scale={size}>
    <Contact p={[0,0,0]} w={4.7} d={4.2}/>{id===2?<Parts k="River palm" make={palm}/>:trees[id].map(({g,m},j)=><mesh key={j} geometry={g} material={m} receiveShadow/>)}
  </group>)}</>;
}
export function river(b:Build) {
  const water=colour('Pale river','#a3c5c6',.28,.20),bank=photo('sand','#dcc3a5',.005);
  const shore=(v:number)=>32+2.8*Math.sin(v*7);
  sheet(b,5,64,(u,v)=>[shore(v)+u*22,.57,v*75-57],water,[2,6],true);
  sheet(b,3,64,(u,v)=>[shore(v)-1.7+u*1.72,.20+u*.38,v*75-57],bank,[1,28],true);
  sheet(b,7,64,(u,v)=>[shore(v)+21.8+7*u,.58+Math.sin(u*Math.PI)*(.77+.36*Math.sin(v*24)),v*75-57],bank,[3,27],true);
  for(let i=0;i<90;i++){const v=hash(i,4),x=shore(v)+.3+hash(i,1)*20;
    b.ball([x,.582,v*75-57],[.19+hash(i,2)*.72,.003,.022],colour('River glints','#d9dfce',.33),6);}
}
export function Horizon(){
  const sky=useMemo(()=>named(skyMaterial({zen:'#2f62b4',hor:'#ffdcad',sun:SUN,sunCol:'#fff0d0',belly:'#e6d3cd',cover:.53,base:.73,thick:1.36,scale:.93,dens:1.1,off:[2.18,-.36]}),'Monsoon sky'),[]);
  return <><mesh material={sky} renderOrder={-1000}><sphereGeometry args={[145,28,14]}/></mesh>
    <group position={[0,groundY(0,-54),-54]}><Contact p={[0,0,0]} w={134} d={12}/><Parts k="Allahabad curtain and bastions" make={fort}/>
      {[-31,10].map(x=><Parts key={x} k="Domed chhatri" make={pavilion} p={[x,13.78,.48]}/>)}</group>
    <Grove/><Parts k="River and far bank" make={river} shadow={false}/></>;
}


import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export const TYPES=[
  ['auto','Auto (from the name)'],['bed','Bed'],['sofa','Sofa'],['desk','Desk'],['wardrobe','Wardrobe'],
  ['table','Dining table'],['shelf','Shelf / bookcase'],['fridge','Fridge'],['washer','Washing machine'],
  ['chair','Chair'],['nightstand','Nightstand / side table'],['tvunit','TV unit with TV'],['rug','Rug'],['plant','Plant'],['lamp','Floor lamp'],['lamp_table','Table lamp'],['pendant','Pendant / ceiling light'],['wall_light','Wall light'],['spot','Ceiling spot'],
  ['armchair','Armchair'],['chest','Chest of drawers'],['art','Artwork (wall)'],['box','Plain box (shows photo)']];
export const LIGHT_TYPES=new Set(['lamp','lamp_table','pendant','wall_light','spot']);
export const LIGHT_DEF={lamp:{lm:800,y:h=>h-.22},lamp_table:{lm:400,y:h=>h*.72},pendant:{lm:1200,y:h=>h*.35},wall_light:{lm:400,y:h=>h*.4},spot:{lm:450,y:h=>.01}};
export function kelvin(k){k=Math.max(1500,Math.min(8000,k||2700))/100;let r,g,b; // Tanner Helland's fit
  if(k<=66){r=255;g=99.47*Math.log(k)-161.12;b=k<=19?0:138.52*Math.log(k-10)-305.04}else{r=329.7*Math.pow(k-60,-.1332);g=288.12*Math.pow(k-60,-.0755);b=255}
  const c=v=>Math.max(0,Math.min(255,v))/255;return new THREE.Color().setRGB(c(r),c(g),c(b),THREE.SRGBColorSpace)}

const RULES=[
  ['pendant',/pendel|pendant|h[aä]ngeleuchte|h[aä]ngelampe|deckenleuchte|deckenlampe|ceiling light|chandelier/i],['wall_light',/wandleuchte|wandlampe|wall light|wall lamp|sconce/i],
  ['spot',/\bspot|strahler|einbauleuchte|downlight/i],['lamp_table',/tischleuchte|tischlampe|table lamp|nachttischlampe|bedside lamp|desk lamp/i],
  ['chest',/kommode|chest of drawers|dresser/i],['armchair',/sessel|armchair|lounge chair/i],
  ['nightstand',/nightstand|nachttisch|bedside|side table|beistelltisch/i],
  ['bed',/\b(bed|bett|matratze|mattress|malm|hemnes bett)\b|bett/i],
  ['sofa',/sofa|couch|schlafsofa|ecksofa|kivik|friheten/i],
  ['desk',/desk|schreibtisch|arbeitstisch|bekant|alex|micke/i],
  ['wardrobe',/wardrobe|kleiderschrank|schrank|pax|armoire|garderobe/i],
  ['fridge',/fridge|k[uü]hl|refrigerator|gefrier/i],
  ['washer',/wasch|washing|waschmaschine|washer/i],
  ['tvunit',/\btv\b|lowboard|sideboard|kommode|besta|tv-?bank/i],
  ['shelf',/shelf|shelving|regal|kallax|billy|b[uü]cherregal|bookcase|ivar/i],
  ['table',/table|tisch|lack|esstisch|couchtisch/i],
  ['chair',/chair|stuhl|sessel|hocker|stool|armchair/i],
  ['rug',/rug|teppich|carpet/i],['plant',/plant|pflanze|monstera|ficus|palm/i],['lamp',/lamp|leuchte|stehlampe/i],['art',/art|bild|poster|painting|print|gem[aä]lde|canvas/i],
];
export function resolveType(it){
  if(it.type==='box'&&!it.img&&/nightstand|nachttisch|bedside/i.test(it.name||''))return 'nightstand';
  if(it.type&&it.type!=='auto')return it.type;
  const n=it.name||'';
  for(const [t,re] of RULES)if(re.test(n))return t;
  return 'box';
}


/* ---------- Blender-built furniture library (assets/furniture, see blender/build_furniture.py) ---------- */
let LIB=null,PERSON=null;
export const personTemplate=()=>PERSON;
const tint=(hex,t)=>{const c=new THREE.Color(hex);return c.lerp(new THREE.Color(t>0?0xffffff:0x000000),Math.abs(t))};
function detailTex(kind){
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');let s=kind.length*977;const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  if(kind==='wood'){x.fillStyle='#fff';x.fillRect(0,0,N,N);
    for(let i=0;i<260;i++){const y=r()*N,a=.025+r()*.07;x.strokeStyle=`rgba(${r()<.7?'60,40,20':'255,255,255'},${a})`;x.lineWidth=.6+r()*2.2;x.beginPath();x.moveTo(-10,y);
      for(let px=0;px<=N+20;px+=32)x.lineTo(px,y+Math.sin(px*.012+i)*3+(r()-.5)*1.5);x.stroke()}}
  else{x.fillStyle='#fff';x.fillRect(0,0,N,N);
    for(let y=0;y<N;y+=2){x.fillStyle=`rgba(0,0,0,${.03+r()*.04})`;x.fillRect(0,y,N,1)}
    for(let px=0;px<N;px+=2){x.fillStyle=`rgba(0,0,0,${.02+r()*.035})`;x.fillRect(px,0,1,N)}
    for(let i=0;i<3000;i++){x.fillStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${r()*.05})`;x.fillRect(r()*N,r()*N,1+r()*3,1+r()*3)}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  if(kind==='wood')t.repeat.set(1.4,1.4);else t.repeat.set(5,5);return t;
}
const WOODY=new Set(['table','desk','wardrobe','shelf','tvunit','nightstand']),SOFT=new Set(['sofa','bed']);
// models load on demand: only the types the current layout uses (phones), the rest when an item needs them
let LIBCFG=null;const LOADING=new Map();
export async function loadLibrary(base,env,v='',types=null){
  if(!LIBCFG){const man=await (await fetch(base+'manifest.json',{cache:'no-cache'})).json();
    LIBCFG={man,base,env,q:v?'?v='+v:'',gl:new GLTFLoader(),tl:new THREE.TextureLoader(),wood:detailTex('wood'),weave:detailTex('weave')};LIB=LIB||{}}
  const want=Object.entries(LIBCFG.man).filter(([n,m])=>!types||types.has(m.type)||m.type==='person');
  await Promise.all(want.map(([name,m])=>{if(!LOADING.has(name))LOADING.set(name,loadOne(name,m));return LOADING.get(name)}));return LIB}
export const libHas=t=>!!LIB?.[t];
export const libKnows=t=>!!LIBCFG&&Object.values(LIBCFG.man).some(m=>m.type===t);
async function loadOne(name,m){
  const {base,env,q,gl,tl,wood,weave}=LIBCFG;const out=LIB;
  {
    const [g,ao]=await Promise.all([gl.loadAsync(base+name+'.glb'+q),tl.loadAsync(base+name+'_ao.webp'+q)]);
    ao.flipY=false;ao.channel=1;
    g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;o.geometry.userData.lib=true;
      const mt=o.material;mt.userData.lib=true;mt.aoMap=ao;mt.aoMapIntensity=1;mt.envMap=env;mt.envMapIntensity=.45;
      if(/^leaf/.test(mt.name)||mt.name==='main'&&m.type==='lamp'){mt.side=THREE.DoubleSide;o.castShadow=mt.name!=='main'}
      if(/^leaf/.test(mt.name))mt.envMapIntensity=.25;
      if(mt.name.startsWith('main')){mt.userData.detail=WOODY.has(m.type)?wood:(SOFT.has(m.type)||name==='chair_office')?weave:null}
      if(mt.name==='bulb'){mt.emissiveIntensity=2;o.castShadow=false}
      if(mt.name==='glass'){mt.transparent=true;mt.opacity=.12;mt.envMapIntensity=1.2;mt.depthWrite=false;o.castShadow=false}
      if(mt.name==='picture'||mt.name==='photo'||mt.name==='pattern'){o.castShadow=mt.name!=='pattern'}
      if(m.type==='art'&&/^(picture|paper|glass)$/.test(mt.name))mt.aoMap=null; // glass occluded these in the AO bake
    });
    if(m.type==='person'){PERSON=g.scene;return}
    (out[m.type]??=[]).push({...m,name,scene:g.scene});
  }
}
function pickVariant(list,it,w,d,h){
  if(list.length===1)return list[0];
  if(list[0].type==='chair'){const off=/desk|office|b[uü]ro|swivel|gaming/i.test(it.name||'');return list.find(v=>v.name===(off?'chair_office':'chair_dining'))||list[0]}
  let best=null,bs=1e9;for(const v of list){const sc=Math.abs(Math.log(w/v.w))+Math.abs(Math.log(d/v.d))+Math.abs(Math.log(h/v.h));if(sc<bs){bs=sc;best=v}}return best;
}
function rugTexture(hex,seed){
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');let s=0;for(const ch of String(seed))s=(s*31+ch.charCodeAt(0))>>>0;
  const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296,C=t=>'#'+tint(hex,t).getHexString();
  const motif=Math.floor(r()*3);
  x.fillStyle=C(0);x.fillRect(0,0,N,N);
  const band=(i,col,wd)=>{x.strokeStyle=col;x.lineWidth=wd;x.strokeRect(i,i,N-2*i,N-2*i)};
  band(30,C(-.35),40);band(70,C(.3),10);band(92,C(-.2),6);
  if(motif===0){for(let i=0;i<9;i++){x.strokeStyle=C(i%2?.22:-.25);x.lineWidth=8;x.beginPath();const k=140+i*45;x.moveTo(N/2,N/2-k);x.lineTo(N/2+k,N/2);x.lineTo(N/2,N/2+k);x.lineTo(N/2-k,N/2);x.closePath();x.stroke()}}
  else if(motif===1){for(let y=140;y<N-140;y+=48)for(let xx=140;xx<N-140;xx+=48){x.fillStyle=C((((xx+y)/48)%2)?.12:-.12);x.beginPath();x.moveTo(xx+24,y);x.lineTo(xx+48,y+24);x.lineTo(xx+24,y+48);x.lineTo(xx,y+24);x.fill()}}
  else{for(let y=130;y<N-130;y+=22){x.fillStyle=C(((y/22)%3===0)?-.18:.06);x.fillRect(130,y,N-260,10)}}
  // pile: dense speckle so it reads as wool, not paint
  const img=x.getImageData(0,0,N,N),a=img.data;for(let i=0;i<a.length;i+=4){const n=(r()-.5)*26;a[i]+=n;a[i+1]+=n;a[i+2]+=n}x.putImageData(img,0,0);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
function fromLibrary(it,type,w,d,h,col,texLoader){
  if(type==='box'&&it.face==='sides')return null;
  const list=LIB?.[type];if(!list)return null;
  const v=pickVariant(list,it,w,d,h);
  const inner=v.scene.clone(true);
  const sx=w/v.w,sy=h/v.h,sz=d/v.d;
  if(type==='plant')inner.scale.setScalar(sy);else inner.scale.set(sx,sy,sz);
  if(type!=='plant'){const top=inner.getObjectByName('top');if(top){const s=Math.min(sx,sz,Math.max(sy,.6));top.scale.set(s/sx,s/sy,s/sz);top.position.y=(h-s*v.h)/sy}}
  const cache={};
  const img=it.img&&texLoader?(()=>{const t=texLoader.load(it.img);t.colorSpace=THREE.SRGBColorSpace;t.flipY=false;t.anisotropy=8;return t})():null;
  inner.traverse(o=>{if(!o.isMesh)return;const mt=o.material;
    if(mt.name==='pattern'){o.material=cache.pattern??=(()=>{const n=mt.clone();n.userData={};n.color.set(0xffffff);n.map=rugTexture(col,it.id||it.name);return n})();return}
    if(mt.name==='picture'||mt.name==='photo'){o.material=cache[mt.name]??=(()=>{const n=mt.clone();n.userData={};if(img){n.color.set(0xffffff);n.map=img}else n.color=tint(col,mt.name==='photo'?.1:-.1);return n})();return}
    if(!mt.name.startsWith('main'))return;
    const c=cache[mt.name]??=(()=>{const n=mt.clone();n.userData={detail:mt.userData.detail};const t=mt.name==='mainD'?-.18:mt.name==='mainL'?.1:0;n.color=tint(col,t);
      if(n.userData.detail){n.map=n.userData.detail}
      if(LIGHT_TYPES.has(type)){n.emissive=kelvin(it.cct);n.emissiveIntensity=0;n.side=THREE.DoubleSide}
      return n})();o.material=c});
  const g=new THREE.Group();g.add(inner);
  addGlow(g,it,type,h,cache.main);
  return g;
}
let blobTex=null;
function contactShadow(w,d){
  if(!blobTex){const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.filter='blur(14px)';x.fillStyle='#000';x.fillRect(26,26,N-52,N-52);blobTex=new THREE.CanvasTexture(c)}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w+.34,d+.34),new THREE.MeshBasicMaterial({color:0x000000,alphaMap:blobTex,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
  m.rotation.x=-Math.PI/2;m.position.y=.004;m.renderOrder=1;m.name='blob';m.raycast=()=>{};return m;
}
function rng(seed){let s=0;for(const ch of String(seed))s=(s*31+ch.charCodeAt(0))>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

function addGlow(g,it,type,h,shade){ // a real light at the bulb: lumens -> candela, colour from the colour temperature
  if(!LIGHT_TYPES.has(type))return;const def=LIGHT_DEF[type],cd=(it.lm||def.lm)/(4*Math.PI);
  const L=type==='spot'?new THREE.SpotLight(kelvin(it.cct),0,0,Math.PI/5,.5,2):new THREE.PointLight(kelvin(it.cct),0,0,2);
  L.position.set(0,def.y(h),0);L.userData.cd=type==='spot'?cd*3.2:cd;L.shadow.mapSize.set(512,512);L.shadow.bias=-.002;L.shadow.radius=4;
  if(type==='spot'){L.target.position.set(0,-2,0);g.add(L.target)}
  g.userData.glow=L;g.userData.shade=shade;g.add(L);
  if(type==='pendant'){const drop=Math.max(.05,2.5-(it.elev||1.6)-h);const cord=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,drop,6),new THREE.MeshStandardMaterial({color:0x111111}));cord.position.y=h+drop/2;g.add(cord);
    const rose=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.02,20),new THREE.MeshStandardMaterial({color:0xf2f0ea}));rose.position.y=h+drop-.01;g.add(rose)}
}
/* plants: a ficus like the Blender renders (pot, braided stems, a crown of a few hundred small glossy leaves) */
let leafTex=null;
function leafCardTex(){if(leafTex)return leafTex;const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');let s=9;const r=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  for(let i=0;i<14;i++){const px=N*(.2+.6*r()),py=N*(.2+.6*r()),a=r()*Math.PI*2,l=16+r()*14,g=70+r()*50|0;x.fillStyle=`rgb(${g*.42|0},${g*.78|0},${g*.3|0})`;
    x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.ellipse(0,0,l*.55,l*.26,0,0,Math.PI*2);x.fill();x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=1;x.beginPath();x.moveTo(-l*.5,0);x.lineTo(l*.5,0);x.stroke();x.restore()}
  leafTex=new THREE.CanvasTexture(c);leafTex.colorSpace=THREE.SRGBColorSpace;return leafTex}
function ficus(it,w,h){
  const small=h<.6,g=new THREE.Group(),r=rng(it.id||it.name),ph=small?h*.42:Math.min(.34,h*.28),pw=small?w*.7:Math.max(.3,w*.75);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(pw*.5,pw*.4,ph,28),new THREE.MeshStandardMaterial({color:small?0xb86b4b:0xd9d3c7,roughness:small?.85:.6}));pot.position.y=ph/2;pot.castShadow=pot.receiveShadow=true;g.add(pot);
  const soil=new THREE.Mesh(new THREE.CylinderGeometry(pw*.46,pw*.46,.01,24),new THREE.MeshStandardMaterial({color:0x2e2219,roughness:1}));soil.position.y=ph-.02;g.add(soil);
  const top=small?ph:h*.5,bark=new THREE.MeshStandardMaterial({color:0x7a6b58,roughness:.7});
  for(let k=0;k<(small?0:3);k++){const st=new THREE.Mesh(new THREE.CylinderGeometry(.006,.009,top-ph+.05,6),bark);const a=k*2.1;st.position.set(Math.cos(a)*.02,(top+ph)/2,Math.sin(a)*.02);st.rotation.z=(r()-.5)*.12;g.add(st)}
  const n=small?140:Math.round(260*Math.max(1,h)),lm=new THREE.MeshStandardMaterial({map:leafCardTex(),alphaTest:.45,side:THREE.DoubleSide,roughness:.45,color:0xd8e4cc});
  const leaves=new THREE.InstancedMesh(new THREE.PlaneGeometry(small?.07:.16,small?.07:.16),lm,n);leaves.castShadow=true;
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new THREE.Vector3(),S=new THREE.Vector3(),ch=h-top,C=new THREE.Color();
  const blobs=Array.from({length:5},()=>({x:(r()-.5)*w*.35,y:top+ch*(.3+.45*r()),z:(r()-.5)*w*.35,R:w*(.24+.1*r())}));
  for(let i=0;i<n;i++){const b=blobs[i%5],d=new THREE.Vector3(r()-.5,(r()-.5)*.9,r()-.5).normalize().multiplyScalar(b.R*(.55+.45*r()));
    const sc=.8+r()*.5;M.compose(P.set(b.x+d.x,Math.min(h-.04,b.y+d.y),b.z+d.z),Q.setFromEuler(E.set(r()*6,r()*6,r()*6)),S.set(sc,sc,sc));leaves.setMatrixAt(i,M);C.setHSL(.27+r()*.04,.4,.45+r()*.15);leaves.setColorAt(i,C)}
  g.add(leaves);return g}
export function buildModel(it,env,texLoader){
  const w=it.w/100,d=it.d/100,h=it.h/100,type=resolveType(it);
  const lg=type==='plant'?ficus(it,w,h):fromLibrary(it,type,w,d,h,it.color,texLoader);
  const g=lg||new THREE.Group();g.userData.id=it.id;
  if(type!=='art'&&type!=='rug'&&!(it.elev>.05))g.add(contactShadow(w,d));
  if(!lg){
  const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:o.r??.7,metalness:o.m??0,envMap:env||null,envMapIntensity:o.e??.35,transparent:!!o.t,opacity:o.o??1});
  const RB=(a,b,c,r=.01)=>new RoundedBoxGeometry(a,b,c,3,Math.max(.001,Math.min(r,a/2-.0005,b/2-.0005,c/2-.0005)));
  // add a box: size, bottom-y, position x,z
  const add=(geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
  const bx=(mat,sw,sh,sd,x,yb,z,r=.008)=>add(RB(sw,sh,sd,r),mat,x,yb+sh/2,z);
  const cyl=(mat,r0,r1,hh,x,yb,z)=>add(new THREE.CylinderGeometry(r0,r1,hh,16),mat,x,yb+hh/2,z);
  const col=it.color;
  const wood=M(tint(col,-.05),{r:.55}), woodD=M(tint(col,-.3),{r:.6});
  const metal=M(0xb9bec4,{r:.3,m:.9,e:.9}), black=M(0x16181b,{r:.4});
  const fabric=M(col,{r:.97,e:.1}), fabricL=M(tint(col,.1),{r:.97,e:.1}), fabricD=M(tint(col,-.12),{r:.97,e:.1});
  const white=M(0xf3f1ec,{r:.85,e:.2});

  if(type==='bed'){
    const lh=.12, fh=.14, mt=Math.max(.16,h-lh-fh), top=lh+fh+mt;
    const fm=M(tint(col,-.35),{r:.6});
    for(const sx of[-1,1])for(const sz of[-1,1])bx(fm,.06,lh,.06,sx*(w/2-.05),0,sz*(d/2-.05),.01);
    bx(fm,w,fh,d,0,lh,0,.012);
    bx(white,w-.04,mt,d-.04,0,lh+fh,0,.05);
    const dl=d*.68;bx(fabric,w+.02,.08,dl,0,top-.045,d/2-dl/2+.01,.035);
    bx(fabricL,w+.02,.025,.22,0,top+.0,d/2-dl+.04,.012); // folded edge
    const np=w>.95?2:1;for(let i=0;i<np;i++){const pw=Math.min(.6,(w-.1)/np-.05);const px=np===1?0:(i?1:-1)*(w/4);
      const p=bx(white,pw,.13,.36,px,top+.0,-d/2+.3,.06);p.rotation.x=-.12}
    bx(M(tint(col,-.2),{r:.8}),w+.02,Math.max(.9,h+.45),.07,0,0,-d/2-.0,.02);
  }
  else if(type==='sofa'){
    const arm=.17,leg=.1,seat=Math.min(.45,h*.52),back=.22,n=Math.max(1,Math.round((w-2*arm)/.7));
    for(const sx of[-1,1])for(const sz of[-1,1])cyl(black,.02,.015,leg,sx*(w/2-.08),0,sz*(d/2-.08));
    bx(fabricD,w,seat-leg-.08,d,0,leg,0,.03);
    for(const sx of[-1,1])bx(fabric,arm,h*.72-leg,d,sx*(w/2-arm/2),leg,0,.05);
    bx(fabric,w-2*arm,h-leg,back,0,leg,-d/2+back/2,.05);
    const cw=(w-2*arm)/n;
    for(let i=0;i<n;i++){const x=-(w-2*arm)/2+cw*(i+.5);
      bx(fabricL,cw-.012,.15,d-back-.01,x,seat-.07,back/2,.06);
      const b=bx(fabricL,cw-.02,h-seat-.02,.15,x,seat+.05,-d/2+back+.03,.065);b.rotation.x=-.16}
  }
  else if(type==='desk'){
    const t=.035,top=M(tint(col,.05),{r:.45}),leg=M(tint(col,-.25),{r:.5});
    bx(top,w,t,d,0,h-t,0,.008);
    const drawers=w>1.2;
    if(drawers){const dw=.42;bx(leg,dw,h-t,d-.06,w/2-dw/2-.02,0,-.0,.008);
      for(let i=0;i<3;i++){bx(M(tint(col,.1),{r:.5}),dw-.02,(h-t-.06)/3-.01,.015,w/2-dw/2-.02,.03+i*((h-t-.06)/3),d/2-.03+.008,.006);
        bx(metal,.12,.012,.015,w/2-dw/2-.02,.03+i*((h-t-.06)/3)+(h-t-.06)/6-.005,d/2-.03+.02,.004)}
      bx(leg,.035,h-t,d-.1,-w/2+.03,0,0,.006)}
    else{for(const sx of[-1,1])bx(leg,.035,h-t,d-.1,sx*(w/2-.03),0,0,.006)}
    bx(leg,w-.1,h*.35,.02,0,h-t-h*.35,-d/2+.06,.004);
  }
  else if(type==='wardrobe'){
    const pl=.06,body=M(tint(col,-.04),{r:.55}),door=M(tint(col,.02),{r:.45});
    bx(woodD,w-.04,pl,d-.04,0,0,0,.004);
    bx(body,w,h-pl,d-.03,0,pl,-.015,.008);
    const n=Math.min(5,Math.max(2,Math.round(w/.5))),dw=w/n;
    for(let i=0;i<n;i++){const x=-w/2+dw*(i+.5);
      bx(door,dw-.004,h-pl-.03,.02,x,pl+.01,d/2-.015,.004);
      const left=i%2===0;bx(metal,.012,.28,.02,x+(left?1:-1)*(dw/2-.04),(h)/2-.1,d/2+.012,.004)}
  }
  else if(type==='table'){
    const t=.04,top=M(tint(col,.04),{r:.45});
    bx(top,w,t,d,0,h-t,0,.014);
    bx(wood,w-.2,.07,d-.2,0,h-t-.07,0,.006);
    for(const sx of[-1,1])for(const sz of[-1,1])cyl(wood,.032,.02,h-t-.0,sx*(w/2-.1),0,sz*(d/2-.1));
  }
  else if(type==='shelf'){
    const th=.02,body=M(tint(col,.02),{r:.5});
    const cubes=/kallax|cube|w[uü]rfel/i.test(it.name||'');
    bx(body,th,h,d,-w/2+th/2,0,0,.004);bx(body,th,h,d,w/2-th/2,0,0,.004);
    bx(body,w-2*th,th,d,0,0,0,.004);bx(body,w-2*th,th,d,0,h-th,0,.004);
    bx(M(tint(col,-.1),{r:.8}),w-2*th,h-2*th,.006,0,th,-d/2+.003,.002);
    const rnd=rng(it.id+it.name);
    if(cubes){const cols=Math.max(1,Math.round(w/.38)),rows=Math.max(1,Math.round(h/.38));
      for(let r=1;r<rows;r++)bx(body,w-2*th,th,d,0,th+(h-2*th)*r/rows-th/2,0,.004);
      for(let c=1;c<cols;c++)bx(body,th,h-2*th,d,-w/2+th+(w-2*th)*c/cols-th/2,th,0,.004);
    }else{
      const n=Math.max(1,Math.round(h/.34)-1),ys=[th];
      for(let i=1;i<=n;i++){const y=th+(h-2*th)*i/(n+1)-th/2;bx(body,w-2*th,th,d,0,y,0,.004);ys.push(y+th)}
      ys.push(h-th);
      const pal=[0x8a3b3b,0x3b5a7a,0xc9a14a,0x4a6b52,0xd8d2c4,0x5a4a6a,0x2f2f33,0xb36a3c];
      for(let s=0;s<ys.length-1;s++){const room=ys[s+1]-ys[s];if(room<.14)continue;let x=-w/2+th+.02;
        while(x<w/2-th-.06){if(rnd()<.18){x+=.08+rnd()*.15;continue}
          const bw=.02+rnd()*.03,bh=Math.min(room-.03,.17+rnd()*.12),bd=Math.min(d-.06,.15+rnd()*.08);
          if(x+bw>w/2-th-.01)break;
          bx(M(pal[Math.floor(rnd()*pal.length)],{r:.85,e:.1}),bw,bh,bd,x+bw/2,ys[s],-d/2+.04+bd/2,.002);x+=bw+.002}}
    }
  }
  else if(type==='fridge'){
    const body=M(col,{r:.35,m:.25,e:.7}),gap=.006,fz=d-.03;
    bx(M(0x2a2c30),w-.06,.03,d-.08,0,0,0,.004);
    bx(body,w,h-.03,fz,0,.03,-.015,.02);
    const split=h>1.5?(h-.03)*.36:0;
    if(split){bx(body,w-.01,split-gap,.03,0,.03,d/2-.015,.012);bx(body,w-.01,h-.03-split-gap,.03,0,.03+split+gap,d/2-.015,.012);
      bx(metal,.022,.3,.03,w/2-.06,.03+split+gap+(h-.03-split)*.55,d/2+.02,.008);bx(metal,.022,.22,.03,w/2-.06,.03+split*.5,d/2+.02,.008)}
    else{bx(body,w-.01,h-.03,.03,0,.03,d/2-.015,.012);bx(metal,.022,.3,.03,w/2-.06,h*.55,d/2+.02,.008)}
  }
  else if(type==='washer'){
    const body=M(0xf4f4f2,{r:.3,e:.5});
    bx(body,w,h,d,0,0,0,.015);
    bx(M(0x2b2f35,{r:.4}),w-.04,.06,.012,0,h-.085,d/2+.001,.004);
    cyl(black,.015,.015,.012,w/2-.08,h-.085,d/2+.01).rotation.x=Math.PI/2;
    const r=Math.min(w,h)*.33,cy=h*.46;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.025,12,32),M(0xcfd3d8,{r:.25,m:.8,e:.9}));ring.position.set(0,cy,d/2+.005);ring.castShadow=true;g.add(ring);
    const glass=new THREE.Mesh(new THREE.CylinderGeometry(r*.92,r*.9,.03,32),M(0x1b2630,{r:.08,m:.4,e:1,t:true,o:.85}));
    glass.rotation.x=Math.PI/2;glass.position.set(0,cy,d/2);g.add(glass);
  }
  else if(type==='chair'){
    const seat=Math.min(.46,h*.52),st=.04;
    bx(M(col,{r:.7}),w,st,d,0,seat-st,0,.015);
    const br=bx(M(col,{r:.7}),w-.02,h-seat-.03,.03,0,seat,-d/2+.03,.012);br.rotation.x=-.07;
    for(const sx of[-1,1])for(const sz of[-1,1])cyl(woodD,.017,.013,seat-st,sx*(w/2-.04),0,sz*(d/2-.04));
  }
  else if(type==='tvunit'){
    const lg=.12,body=M(col,{r:.5});
    for(const sx of[-1,1])for(const sz of[-1,1])cyl(woodD,.022,.015,lg,sx*(w/2-.07),0,sz*(d/2-.06));
    bx(body,w,h-lg,d,0,lg,0,.01);
    const n=w>1.3?3:2,dw=w/n;
    for(let i=0;i<n;i++){bx(M(tint(col,.06),{r:.45}),dw-.01,h-lg-.04,.015,-w/2+dw*(i+.5),lg+.02,d/2+.002,.004);bx(metal,.1,.012,.015,-w/2+dw*(i+.5),lg+(h-lg)*.7,d/2+.015,.004)}
    const tw=Math.min(w*.72,1.3),th=tw*.5625;
    bx(M(0x1e2024,{r:.4}),.3,.012,.18,0,h,0,.004);bx(black,.04,.1,.02,0,h+.012,-.02,.004);
    bx(M(0x0b0c0e,{r:.12,m:.3,e:.9}),tw,th,.028,0,h+.1,-.03,.006);
  }
  else if(type==='rug'){
    const m=M(col,{r:1,e:.05});let mats=m;
    const r=bx(m,w,Math.max(.012,h),d,0,0,0,.006);
    if(it.img&&texLoader){const tex=texLoader.load(it.img);tex.colorSpace=THREE.SRGBColorSpace;r.material=[m,m,new THREE.MeshStandardMaterial({map:tex,roughness:1}),m,m,m]}
    bx(M(tint(col,-.18),{r:1,e:.05}),w-.16,Math.max(.014,h)+.002,d-.16,0,0,0,.004);
  }
  else if(type==='plant'){
    const pot=M(0xc7b9a6,{r:.8}),leaf=[M(0x3f6b3d,{r:.7,e:.15}),M(0x4f7d45,{r:.7,e:.15}),M(0x2f5a3a,{r:.7,e:.15})];
    const pr=Math.min(w,d)*.36,ph=Math.min(.28,h*.28);
    add(new THREE.CylinderGeometry(pr,pr*.78,ph,20),pot,0,ph/2,0);
    cyl(M(0x3a2c22,{r:1}),pr*.9,pr*.9,.01,0,ph-.01,0);
    const rnd=rng(it.id+'p');const n=11;
    for(let i=0;i<n;i++){const a=i/n*Math.PI*2+rnd(),r=pr*(.4+rnd()*1.3),lh=ph+(h-ph)*(.35+rnd()*.65);
      const lf=add(new THREE.SphereGeometry(.09+rnd()*.06,12,10),leaf[i%3],Math.cos(a)*r,lh,Math.sin(a)*r);lf.scale.set(1.1,.45,1.5);lf.rotation.set(rnd()*.8-.4,a,rnd()*.8-.4);
      add(new THREE.CylinderGeometry(.006,.008,lh-ph,6),leaf[2],Math.cos(a)*r*.5,ph+(lh-ph)/2,Math.sin(a)*r*.5).rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25)}
  }
  else if(type==='spot'){
    const ring=M(0xf2f0ea,{r:.4,m:.2});add(new THREE.CylinderGeometry(w/2,w/2*.9,h,24),ring,0,h/2,0);
    const lens=new THREE.Mesh(new THREE.CircleGeometry(w/2*.7,20),new THREE.MeshStandardMaterial({color:0xffffff,emissive:kelvin(it.cct),emissiveIntensity:0}));lens.rotation.x=Math.PI/2;lens.position.y=-.001;g.add(lens);addGlow(g,it,type,h,lens.material);
  }
  else if(type==='lamp'){
    const sh=Math.min(w,d);const metalB=M(0x23252a,{r:.4,m:.6});
    cyl(metalB,sh*.32,sh*.36,.025,0,0,0);cyl(metalB,.01,.01,h-.28,0,.02,0);
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(sh*.38,sh*.5,.26,24,1,true),new THREE.MeshStandardMaterial({color:col,roughness:.9,side:THREE.DoubleSide,emissive:0xffd9a0,emissiveIntensity:.35}));
    shade.position.y=h-.14;shade.castShadow=true;g.add(shade);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),new THREE.MeshBasicMaterial({color:0xfff0c8}));bulb.position.y=h-.16;g.add(bulb);
    addGlow(g,it,type,h,shade.material);
  }
  else if(type==='art'){
    const fr=M(tint(col,-.55),{r:.5}),mat=M(0xf6f3ed,{r:.9,e:.1});const dd=Math.max(.02,d);
    bx(fr,w,h,dd,0,0,0,.004);
    const inset=Math.min(w,h)*.07;bx(mat,w-inset,h-inset,dd+.002,0,inset/2,0,.002);
    const pw=w-inset*2.6,ph=h-inset*2.6;
    const pm=it.img&&texLoader?(()=>{const t=texLoader.load(it.img);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.75})})():M(col,{r:.8});
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),pm);pic.position.set(0,h/2,dd/2+.004);pic.castShadow=false;g.add(pic);
  }
  else{ // plain box (optionally with product photo)
    const mats=Array.from({length:6},()=>M(col,{r:.7}));
    if(it.img&&texLoader){const tex=texLoader.load(it.img);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
      const faces=[4];if(it.face==='sides')faces.push(0,1,5);for(const i of faces)mats[i]=new THREE.MeshStandardMaterial({map:tex,roughness:.8})}
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats);m.position.y=h/2;m.castShadow=m.receiveShadow=true;g.add(m);
  }

  }
  // invisible hit box + selection outline (both match the declared dimensions)
  const hb=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({visible:false}));hb.position.y=h/2;hb.name='hit';g.add(hb);
  const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w,h,d)),new THREE.LineBasicMaterial({color:0x111111}));
  e.position.y=h/2;e.name='edge';e.visible=false;e.raycast=()=>{};g.add(e);
  return g;
}

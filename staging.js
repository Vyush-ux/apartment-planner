/* Staging: style presets, auto-furnishing, generated artwork and floor textures. No dependencies. */
export const STYLES=[
 {id:'min',name:'Minimalist',blurb:'Pale ash floor, white walls, only what you need.',lv:1,wall:'#f6f4ef',floor:{kind:'ash',c:'#e6d8bd'},art:'lines',
  c:{sofa:'#d8d3c8',wood:'#d9c7a5',linen:'#f1eee8',accent:'#bdb5a6',accent2:'#8f8a80',green:'#6f8f66',frame:'#e9e5dc',rug:'#e6e0d3',lamp:'#efe8da',dark:'#ebe8e1',fridge:'#d7dbde'}},
 {id:'scan',name:'Scandinavian',blurb:'Light oak, soft greys, one calm colour.',lv:2,wall:'#f3f1ec',floor:{kind:'oak',c:'#d8bd8f'},art:'arch',
  c:{sofa:'#9aa5ad',wood:'#d6b98c',linen:'#e9eef0',accent:'#7fa6b4',accent2:'#e0b9a2',green:'#6b8f6a',frame:'#3a3a3a',rug:'#d9d5cf',lamp:'#f2ede4',dark:'#f0efec',fridge:'#d7dbde'}},
 {id:'boho',name:'Warm Boho',blurb:'Terracotta, rattan tones, plants everywhere.',lv:3,wall:'#e7d3b6',floor:{kind:'oak',c:'#c29a66'},art:'sun',
  c:{sofa:'#b9744a',wood:'#a97b50',linen:'#ecdcc2',accent:'#c46a3c',accent2:'#4f6b4a',green:'#4f7d45',frame:'#8a6038',rug:'#d6a76b',lamp:'#e8c58a',dark:'#c9a47c',fridge:'#d7dbde'}},
 {id:'max',name:'Maximalist',blurb:'Deep green walls, rich rugs, a gallery of art.',lv:3,wall:'#33584f',floor:{kind:'walnut',c:'#6b4a33'},art:'bold',
  c:{sofa:'#b5432f',wood:'#5a3a26',linen:'#d9a21b',accent:'#d9a21b',accent2:'#7a2d4a',green:'#2f6b3d',frame:'#c8a24a',rug:'#8b2f3c',lamp:'#d9a21b',dark:'#2c3e50',fridge:'#c9ced2'}},
 {id:'moody',name:'Dark & moody',blurb:'Charcoal walls, brass accents, evening light.',lv:2,wall:'#2c3138',floor:{kind:'walnut',c:'#4a3426'},art:'mono',
  c:{sofa:'#34495e',wood:'#2b2320',linen:'#2f3b4a',accent:'#caa86a',accent2:'#5c1f2b',green:'#2e5a45',frame:'#caa86a',rug:'#3b3f46',lamp:'#caa86a',dark:'#252a31',fridge:'#b9bec3'}},
];
export const styleById=id=>STYLES.find(s=>s.id===id);
export const FLOORS=[['orig','As listed (grey screed)','#c4c0b8'],['ash','Pale ash','#e6d8bd'],['oak','Light oak','#d8bd8f'],['warm','Warm oak','#c29a66'],['walnut','Walnut','#6b4a33'],['dark','Dark walnut','#4a3426'],['concrete','Polished concrete','#a9a8a4']];

const rngf=seed=>{let s=0;for(const ch of String(seed))s=(s*31+ch.charCodeAt(0))>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}};
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));const A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};

/* ---- generated artwork (data URL), tinted by the style palette ---- */
export function artURL(style,seed,w=360,h=270){
  const r=rngf(seed+style.id),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),P=style.c;
  const cols=[P.accent,P.accent2,P.green,P.sofa,P.lamp].filter(Boolean);const pick=()=>cols[Math.floor(r()*cols.length)];
  const bg={lines:'#f4f1ea',arch:'#efe9df',sun:mix(style.wall,'#ffffff',.35),bold:mix(style.wall,'#000000',.35),mono:'#1b1e23'}[style.art];
  x.fillStyle=bg;x.fillRect(0,0,w,h);
  if(style.art==='lines'){x.strokeStyle='#2b2b2b';x.lineWidth=2;x.beginPath();x.moveTo(w*.15,h*(.4+r()*.2));x.bezierCurveTo(w*.4,h*r(),w*.6,h,w*.85,h*(.3+r()*.3));x.stroke();
    x.fillStyle=P.accent;x.beginPath();x.arc(w*(.35+r()*.3),h*(.3+r()*.3),h*.14,0,7);x.fill();x.strokeStyle='#2b2b2b';x.beginPath();x.arc(w*.5,h*.55,h*.3,0,7);x.lineWidth=1;x.stroke()}
  else if(style.art==='arch'){for(let i=0;i<3;i++){x.fillStyle=[P.accent,P.accent2,P.green][i];const cx=w*(.22+i*.28),rr=w*.12;x.beginPath();x.arc(cx,h*.58,rr,Math.PI,0);x.lineTo(cx+rr,h*.82);x.lineTo(cx-rr,h*.82);x.fill()}}
  else if(style.art==='sun'){const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,P.accent2);g.addColorStop(1,bg);x.fillStyle=g;x.fillRect(0,0,w,h);
    x.fillStyle=P.accent;x.beginPath();x.arc(w/2,h*.62,h*.3,Math.PI,0);x.fill();for(let i=0;i<4;i++){x.strokeStyle=mix(P.accent,'#ffffff',i*.15);x.lineWidth=5;x.beginPath();x.arc(w/2,h*.62,h*(.34+i*.07),Math.PI,0);x.stroke()}
    x.fillStyle=P.green;x.fillRect(0,h*.62,w,h*.38)}
  else if(style.art==='bold'){for(let i=0;i<5;i++){x.fillStyle=pick();const a=r()*w*.6,b=r()*h*.6,cw=w*(.2+r()*.4),ch=h*(.2+r()*.4);if(r()<.5)x.fillRect(a,b,cw,ch);else{x.beginPath();x.arc(a+cw/2,b+ch/2,Math.min(cw,ch)/2,0,7);x.fill()}}
    x.strokeStyle=P.frame;x.lineWidth=6;x.beginPath();x.arc(w*(.3+r()*.4),h*(.3+r()*.4),h*.25,0,Math.PI*1.5);x.stroke()}
  else{x.strokeStyle=P.accent;x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.arc(w*(.3+i*.1),h*.5,h*(.12+i*.07),Math.PI*(.9+r()*.2),Math.PI*(1.9+r()*.2));x.stroke()}
    x.fillStyle=P.accent2;x.beginPath();x.arc(w*.7,h*.35,h*.09,0,7);x.fill()}
  return c.toDataURL('image/jpeg',.85);
}

/* ---- floor textures ---- */
export function floorTexture(kind,hex){
  const N=1024,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),r=rngf(kind+hex);
  if(kind==='concrete'){x.fillStyle=hex;x.fillRect(0,0,N,N);for(let i=0;i<4000;i++){x.fillStyle=`rgba(${r()<.5?'255,255,255':'0,0,0'},${r()*.04})`;x.fillRect(r()*N,r()*N,2+r()*30,2+r()*30)}return c}
  const pw=56; // ~18 cm planks across a 3 m tile
  for(let row=0;row*pw<N;row++){let px=-r()*300;
    while(px<N){const len=260+r()*320,shade=(r()-.5)*.22;x.fillStyle=mix(hex,shade>0?'#ffffff':'#000000',Math.abs(shade));x.fillRect(px,row*pw,len,pw);
      for(let g=0;g<14;g++){x.strokeStyle=`rgba(${r()<.5?'0,0,0':'255,255,255'},${.03+r()*.05})`;x.lineWidth=1;const y=row*pw+r()*pw;x.beginPath();x.moveTo(px,y);x.bezierCurveTo(px+len*.3,y+(r()-.5)*4,px+len*.7,y+(r()-.5)*4,px+len,y);x.stroke()}
      x.fillStyle='rgba(0,0,0,.35)';x.fillRect(px,row*pw,1.5,pw);px+=len}
    x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,row*pw,N,1.5)}
  return c;
}

/* ---- auto-furnishing ---------------------------------------------------------------
   Each spec: room, type, name, w,d,h (cm), role (colour role), wall N|S|E|W + t (0..1 along it) or at:[x,z], rot, elev (m), lv (min detail level), price */
const SPECS=[
 // Zimmer 1 — living + dining
 {room:'z1',type:'sofa',name:'Sofa',w:220,d:95,h:85,role:'sofa',wall:'W',t:.4,lv:1,price:899},
 {room:'z1',type:'tvunit',name:'TV unit',w:160,d:40,h:50,role:'wood',wall:'E',t:.4,lv:1,price:249},
 {room:'z1',type:'table',name:'Coffee table',w:100,d:55,h:40,role:'wood',at:[4.7,2.8],rot:90,lv:1,price:129},
 {room:'z1',type:'table',name:'Dining table',w:160,d:85,h:75,role:'wood',at:[4.75,1.15],rot:0,lv:1,price:299},
 {room:'z1',type:'chair',name:'Dining chair',w:45,d:45,h:88,role:'accent',at:[4.4,1.85],rot:180,lv:1,price:69},
 {room:'z1',type:'chair',name:'Dining chair',w:45,d:45,h:88,role:'accent',at:[5.1,1.85],rot:180,lv:1,price:69},
 {room:'z1',type:'chair',name:'Dining chair',w:45,d:45,h:88,role:'accent',at:[4.4,.45],rot:0,lv:2,price:69},
 {room:'z1',type:'chair',name:'Dining chair',w:45,d:45,h:88,role:'accent',at:[5.1,.45],rot:0,lv:2,price:69},
 {room:'z1',type:'rug',name:'Living-room rug',w:240,d:170,h:1.2,role:'rug',at:[4.6,2.8],rot:90,lv:2,price:149},
 {room:'z1',type:'shelf',name:'Bookcase',w:80,d:30,h:180,role:'wood',wall:'N',t:.97,lv:2,price:119},
 {room:'z1',type:'lamp',name:'Floor lamp',w:34,d:34,h:160,role:'lamp',at:[6.62,5.25],lv:2,price:59},
 {room:'z1',type:'plant',name:'Plant',w:45,d:45,h:130,role:'green',at:[6.55,4.1],lv:2,price:34},
 {room:'z1',type:'plant',name:'Plant',w:40,d:40,h:100,role:'green',at:[5.6,5.25],lv:3,price:24},
 {room:'z1',type:'art',name:'Artwork above sofa',w:130,d:3,h:85,role:'frame',wall:'W',t:.4,elev:1.2,lv:1,price:79,art:1},
 {room:'z1',type:'art',name:'Artwork above TV',w:90,d:3,h:65,role:'frame',wall:'E',t:.4,elev:1.5,lv:2,price:49,art:1},
 {room:'z1',type:'art',name:'Dining-room print',w:100,d:3,h:70,role:'frame',wall:'N',t:.45,elev:1.3,lv:2,price:49,art:1},
 {room:'z1',type:'art',name:'Gallery print',w:50,d:3,h:70,role:'frame',wall:'N',t:.62,elev:1.4,lv:3,price:29,art:1},
 {room:'z1',type:'art',name:'Gallery print',w:50,d:3,h:50,role:'frame',wall:'N',t:.28,elev:1.55,lv:3,price:29,art:1},
 {room:'z1',type:'art',name:'Gallery print',w:40,d:3,h:55,role:'frame',wall:'W',t:.78,elev:1.5,lv:3,price:29,art:1},
 {room:'z1',type:'rug',name:'Layered runner',w:160,d:80,h:1,role:'accent2',at:[4.75,1.15],rot:0,lv:3,price:59},
 // Zimmer 2 — home office / guest
 {room:'z2',type:'desk',name:'Desk',w:140,d:70,h:75,role:'wood',wall:'S',t:.5,lv:1,price:199},
 {room:'z2',type:'chair',name:'Desk chair',w:50,d:50,h:90,role:'accent2',at:[8.13,4.35],rot:0,lv:1,price:99},
 {room:'z2',type:'wardrobe',name:'Wardrobe',w:100,d:60,h:200,role:'dark',wall:'W',t:.4,lv:1,price:249},
 {room:'z2',type:'shelf',name:'Shelf',w:80,d:30,h:180,role:'wood',wall:'E',t:.4,lv:2,price:99},
 {room:'z2',type:'lamp',name:'Desk-corner lamp',w:30,d:30,h:150,role:'lamp',at:[9.1,4.7],lv:2,price:49},
 {room:'z2',type:'plant',name:'Plant',w:36,d:36,h:110,role:'green',at:[7.15,5.25],lv:2,price:29},
 {room:'z2',type:'art',name:'Office print',w:70,d:3,h:50,role:'frame',wall:'E',t:.85,elev:1.5,lv:2,price:39,art:1},
 {room:'z2',type:'rug',name:'Office rug',w:160,d:110,h:1,role:'rug',at:[8.1,3.9],rot:0,lv:3,price:89},
 {room:'z2',type:'art',name:'Gallery print',w:45,d:3,h:60,role:'frame',wall:'W',t:.85,elev:1.4,lv:3,price:29,art:1},
 // Zimmer 4 — bedroom
 {room:'z4',type:'bed',name:'Bed 160',w:160,d:200,h:45,role:'linen',wall:'E',t:.55,lv:1,price:449},
 {room:'z4',type:'nightstand',name:'Nightstand',w:45,d:40,h:50,role:'wood',at:[12.6,3.65],rot:90,lv:1,price:59},
 {room:'z4',type:'nightstand',name:'Nightstand',w:45,d:40,h:50,role:'wood',at:[12.6,5.8],rot:90,lv:1,price:59},
 {room:'z4',type:'wardrobe',name:'Wardrobe',w:200,d:60,h:230,role:'dark',wall:'W',t:.55,lv:1,price:349},
 {room:'z4',type:'art',name:'Artwork above bed',w:140,d:3,h:90,role:'frame',wall:'E',t:.55,elev:1.15,lv:1,price:89,art:1},
 {room:'z4',type:'rug',name:'Bedroom rug',w:200,d:140,h:1.2,role:'rug',at:[11.5,4.75],rot:90,lv:2,price:129},
 {room:'z4',type:'tvunit',name:'Dresser with TV',w:120,d:40,h:75,role:'wood',wall:'N',t:.9,lv:2,price:179},
 {room:'z4',type:'lamp',name:'Floor lamp',w:34,d:34,h:155,role:'lamp',at:[12.6,6.55],lv:2,price:49},
 {room:'z4',type:'plant',name:'Plant',w:45,d:45,h:120,role:'green',at:[9.8,6.55],lv:2,price:34},
 {room:'z4',type:'plant',name:'Plant',w:40,d:40,h:140,role:'green',at:[12.55,3.05],lv:3,price:39},
 {room:'z4',type:'art',name:'Gallery print',w:50,d:3,h:70,role:'frame',wall:'N',t:.62,elev:1.4,lv:3,price:29,art:1},
 {room:'z4',type:'art',name:'Gallery print',w:40,d:3,h:50,role:'frame',wall:'S',t:.12,elev:1.5,lv:3,price:29,art:1},
 // Küche
 {room:'kitchen',type:'fridge',name:'Fridge',w:60,d:65,h:185,role:'fridge',wall:'W',t:.1,lv:1,price:499},
 {room:'kitchen',type:'washer',name:'Washing machine',w:60,d:60,h:85,role:'fridge',wall:'W',t:.26,lv:1,price:449},
 {room:'kitchen',type:'table',name:'Kitchen table',w:80,d:80,h:75,role:'wood',at:[1.45,5.9],rot:0,lv:1,price:129},
 {room:'kitchen',type:'chair',name:'Kitchen chair',w:42,d:42,h:84,role:'accent',at:[1.45,5.22],rot:0,lv:1,price:49},
 {room:'kitchen',type:'chair',name:'Kitchen chair',w:42,d:42,h:84,role:'accent',at:[1.45,6.58],rot:180,lv:1,price:49},
 {room:'kitchen',type:'shelf',name:'Pantry shelf',w:80,d:30,h:180,role:'wood',wall:'E',t:.1,lv:2,price:99},
 {room:'kitchen',type:'art',name:'Kitchen print',w:60,d:3,h:80,role:'frame',wall:'S',t:.5,elev:1.25,lv:2,price:35,art:1},
 {room:'kitchen',type:'plant',name:'Herb plant',w:30,d:30,h:60,role:'green',at:[.35,6.6],lv:3,price:14},
 // Loggia
 {room:'loggia',type:'table',name:'Bistro table',w:70,d:70,h:72,role:'accent2',at:[5.6,6.2],rot:0,lv:2,price:79},
 {room:'loggia',type:'chair',name:'Bistro chair',w:42,d:42,h:82,role:'accent',at:[5.0,6.2],rot:270,lv:2,price:39},
 {room:'loggia',type:'chair',name:'Bistro chair',w:42,d:42,h:82,role:'accent',at:[6.2,6.2],rot:90,lv:2,price:39},
 {room:'loggia',type:'plant',name:'Balcony plant',w:40,d:40,h:110,role:'green',at:[3.0,6.65],lv:2,price:29},
 {room:'loggia',type:'plant',name:'Balcony plant',w:40,d:40,h:100,role:'green',at:[8.9,6.65],lv:3,price:29},
 {room:'loggia',type:'lamp',name:'Lantern lamp',w:30,d:30,h:90,role:'lamp',at:[7.4,6.6],lv:3,price:35},
];

export function buildLayout(style,R,WT=.12){
  const m=WT/2+.015,out=[];let n=0;
  for(const sp of SPECS){
    if(sp.lv>style.lv)continue;
    const r=R(sp.room),w=sp.w/100,d=sp.d/100,lerp=(a,b,t)=>a+(b-a)*t;
    let x,z,rot=sp.rot||0;
    if(sp.wall){const t=sp.t??.5;
      if(sp.wall==='N'){rot=0;z=r.z1+m+d/2;x=lerp(r.x1+m+w/2,r.x2-m-w/2,t)}
      if(sp.wall==='S'){rot=180;z=r.z2-m-d/2;x=lerp(r.x1+m+w/2,r.x2-m-w/2,t)}
      if(sp.wall==='E'){rot=90;x=r.x2-m-d/2;z=lerp(r.z1+m+w/2,r.z2-m-w/2,t)}
      if(sp.wall==='W'){rot=270;x=r.x1+m+d/2;z=lerp(r.z1+m+w/2,r.z2-m-w/2,t)}
    }else{[x,z]=sp.at}
    const it={name:sp.name,w:sp.w,d:sp.d,h:sp.h,color:style.c[sp.role]||'#cccccc',price:sp.price||0,room:sp.room,status:'idea',type:sp.type,link:'',face:'front',img:null,rot,x,z,role:sp.role};
    if(sp.elev)it.elev=sp.elev;
    if(sp.art){it.seed='a'+(n++);it.img=artURL(style,it.seed,Math.round(360),Math.round(360*sp.h/sp.w))}
    out.push(it);
  }
  return out;
}

/* re-colour an existing layout to another style (keeps furniture and positions) */
export function restyleItems(items,style){
  let n=0;
  for(const it of items){
    if(it.role&&style.c[it.role])it.color=style.c[it.role];
    if(it.type==='art'&&it.seed){it.img=artURL(style,it.seed+(n++),360,Math.round(360*it.h/it.w))}
  }
}

import * as THREE from 'three';
/* Garden around the flat, rebuilt from assets/flat/garden.json (tree spots from the Blender scene):
   a self-made sky dome with clouds, instanced trunks, lumpy crowns and leaf cards. Everything here is procedural. */

function rng(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

export function makeSky(sunDir,photo=null){
  const g=new THREE.SphereGeometry(400,32,16);
  if(photo){   // photographic backdrop (Poly Haven 'residential_garden', CC0), same orientation as the Blender world (blender/flat.py HDRI_ROT=180)
    photo.colorSpace=THREE.SRGBColorSpace;photo.minFilter=THREE.LinearFilter;photo.generateMipmaps=false;
    const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{eve:{value:0},sun:{value:sunDir.clone().negate().normalize()},map:{value:photo}},
      vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader:`uniform float eve;uniform sampler2D map;varying vec3 vD;
        void main(){vec3 d=normalize(vD);vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5);
          vec3 c=texture2D(map,uv).rgb;c=mix(c*1.15,c*vec3(.05,.06,.1),eve);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`});
    const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-1;return o;
  }
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
    uniforms:{eve:{value:0},sun:{value:sunDir.clone().negate().normalize()}},
    vertexShader:`varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:`uniform float eve;uniform vec3 sun;varying vec3 vD;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+vec2(17.,9.);a*=.5;}return s;}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
        vec3 zen=mix(vec3(.30,.48,.78),vec3(.02,.03,.07),eve),hor=mix(vec3(.80,.86,.92),vec3(.16,.13,.18),eve);
        vec3 c=mix(hor,zen,pow(y,.55));
        float s=max(dot(d,sun),0.);c+=mix(vec3(1.,.9,.75)*(pow(s,8.)*.25+pow(s,600.)*2.),vec3(0.),eve);
        vec2 uv=d.xz/(y+.08)*.9;float cl=smoothstep(.52,.75,fbm(uv*1.3))*smoothstep(.02,.25,y);
        c=mix(c,mix(vec3(.97,.97,.98),vec3(.12,.11,.14),eve),cl*.85);
        if(d.y<0.)c=mix(hor,vec3(.35,.4,.3),min(1.,-d.y*6.));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=-1;return o;
}

function leafTexture(){
  const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');const r=rng(7);
  for(let i=0;i<55;i++){const px=N*(.15+.7*r()),py=N*(.15+.7*r()),a=r()*Math.PI*2,l=18+r()*20;
    const g=90+r()*60|0;x.fillStyle=`rgb(${g*.45|0},${g|0},${g*.35|0})`;
    x.save();x.translate(px,py);x.rotate(a);x.beginPath();x.ellipse(0,0,l*.5,l*.22,0,0,Math.PI*2);x.fill();x.restore()}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

export function buildGarden(scene,data,{phone=false,keepOut,photo=false}={}){
  const grp=new THREE.Group();grp.name='garden';
  const trees=photo?[]:data?.trees||[];const r=rng(11);
  const bark=new THREE.MeshStandardMaterial({color:0x4a3d31,roughness:.95});
  const crownM=new THREE.MeshStandardMaterial({color:0x3f5a2c,roughness:.9,flatShading:false});
  const leafM=new THREE.MeshStandardMaterial({map:leafTexture(),alphaTest:.5,side:THREE.DoubleSide,roughness:.8,color:0xb8c8a0});
  // lumpy crown geometry: noise-displaced icosahedron
  const crownG=new THREE.IcosahedronGeometry(1,3);{const p=crownG.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);
    const k=1+.22*Math.sin(v.x*5.1+v.y*3.3)*Math.cos(v.z*4.7-v.y*2.1)+.1*Math.sin(v.x*11+v.z*9);v.multiplyScalar(k);p.setXYZ(i,v.x,v.y,v.z)}crownG.computeVertexNormals()}
  const trunkG=new THREE.CylinderGeometry(.6,1,1,10,1);trunkG.translate(0,.5,0);
  const leafG=new THREE.PlaneGeometry(1,1);
  const nCrown=trees.length*8+(photo?0:phone?60:140),nLeaf=trees.length*(phone?90:220);
  const trunks=new THREE.InstancedMesh(trunkG,bark,trees.length),crowns=new THREE.InstancedMesh(crownG,crownM,nCrown),leaves=new THREE.InstancedMesh(leafG,leafM,nLeaf);
  trunks.castShadow=crowns.castShadow=leaves.castShadow=true;crowns.receiveShadow=leaves.receiveShadow=true;
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),E=new THREE.Euler(),C=new THREE.Color();
  let ci=0,li=0;const spans=[];
  trees.forEach((t,i)=>{const h=t.h||9;const sp={x:t.x,z:t.z,cy:h*.62,R:h*.42,c0:ci,l0:li};spans.push(sp);
    M.compose(P.set(t.x,-.1,t.z),Q.identity(),S.set(h*.05,h*.45,h*.05));trunks.setMatrixAt(i,M);
    const cy=h*(.6+.06*r()),R=h*.36;
    for(let k=0;k<8;k++){const d=new THREE.Vector3(r()-.5,(r()-.5)*.7,r()-.5).normalize().multiplyScalar(R*(.25+.45*r()));const rr=R*(.4+.25*r());
      M.compose(P.set(t.x+d.x,cy+d.y,t.z+d.z),Q.setFromEuler(E.set(r()*3,r()*3,r()*3)),S.set(rr,rr*(.75+.2*r()),rr));crowns.setMatrixAt(ci,M);
      C.setHSL(.24+r()*.05,.32+r()*.1,.2+r()*.07);crowns.setColorAt(ci++,C)}
    const nl=phone?90:220;for(let k=0;k<nl&&li<nLeaf;k++){const d=new THREE.Vector3(r()-.5,(r()-.5)*.8,r()-.5).normalize().multiplyScalar(R*(.75+.35*r()));
      const s=.9+r()*.7;M.compose(P.set(t.x+d.x,cy+d.y,t.z+d.z),Q.setFromEuler(E.set(r()*6,r()*6,r()*6)),S.set(s,s,s));leaves.setMatrixAt(li,M);
      C.setHSL(.23+r()*.06,.35,.42+r()*.12);leaves.setColorAt(li++,C)}
    sp.c1=ci;sp.l1=li;
  });
  // far woods ring: plain lumps at 70-115 m so the lawn meets trees rather than a bare horizon
  const nRing=photo?0:phone?60:140;
  for(let k=0;k<nRing&&ci<nCrown;k++){const a=k/nRing*Math.PI*2+r()*.03,d=70+r()*45,hh=7+r()*9;
    M.compose(P.set(6.8+Math.cos(a)*d,hh*.55,3.6+Math.sin(a)*d),Q.setFromEuler(E.set(r()*3,r()*3,r()*3)),S.set(hh*.5,hh*.5,hh*.5));crowns.setMatrixAt(ci,M);
    C.setHSL(.25,.28,.16+r()*.05);crowns.setColorAt(ci++,C)}
  crowns.count=ci;leaves.count=li;
  [trunks,crowns,leaves].forEach(o=>{o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;grp.add(o)});
  // entrance path and a hedge line along the facade
  const path=new THREE.Mesh(new THREE.PlaneGeometry(1.4,14),new THREE.MeshStandardMaterial({color:0xb9b2a5,roughness:.95}));
  path.rotation.x=-Math.PI/2;path.position.set(keepOut?.doorX??1.45,-.02,-7.1);path.receiveShadow=true;grp.add(path);
  // a tree the camera is inside (or right next to) is hidden, so it never fills the view
  const saved={c:crowns.instanceMatrix.array.slice(),l:leaves.instanceMatrix.array.slice()},hidden=new Set(),Z=new THREE.Matrix4().makeScale(0,0,0);
  // hide a tree if the camera is in it, or if it stands between the camera and what the camera looks at (the flat)
  const segD=(a,b,p)=>{const ab=b.clone().sub(a),t=Math.max(0,Math.min(1,p.clone().sub(a).dot(ab)/ab.lengthSq()));return a.clone().addScaledVector(ab,t).distanceTo(p)};
  const P_=new THREE.Vector3();
  grp.userData.update=(cam,target)=>{let ch=false;
    spans.forEach((sp,i)=>{P_.set(sp.x,sp.cy,sp.z);const d=Math.hypot(cam.x-sp.x,(cam.y-sp.cy)*.8,cam.z-sp.z),hide=d<sp.R*1.25||(target&&cam.y>4&&(segD(cam,target,P_)<sp.R*1.15||Math.hypot(cam.x-sp.x,cam.z-sp.z)<sp.R+9));if(hide===hidden.has(i))return;ch=true;
      if(hide){hidden.add(i);for(let k=sp.c0;k<sp.c1;k++)crowns.setMatrixAt(k,Z);for(let k=sp.l0;k<sp.l1;k++)leaves.setMatrixAt(k,Z)}
      else{hidden.delete(i);crowns.instanceMatrix.array.set(saved.c.subarray(sp.c0*16,sp.c1*16),sp.c0*16);leaves.instanceMatrix.array.set(saved.l.subarray(sp.l0*16,sp.l1*16),sp.l0*16)}});
    if(ch){crowns.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true}};
  scene.add(grp);return grp;
}

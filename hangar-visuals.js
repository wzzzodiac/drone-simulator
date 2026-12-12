import * as THREE from './vendor/three.module.js';

// All surface maps are generated once, independently of the course RNG.
const tau=Math.PI*2;
const solid=(color,metalness=.2,roughness=.48)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
const paint=color=>new THREE.MeshBasicMaterial({color});
const carbon=solid(0x192331,.38),shell=solid(0xeff4f4,.2,.26),signal=solid(0xff5515,.16,.3);
const white=paint(0xfff8dc),cyan=paint(0x74faff);
function mesh(parent,geo,mat,x=0,y=0,z=0){
 const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
}
function box(parent,w,h,d,mat,x,y,z){return mesh(parent,new THREE.BoxGeometry(w,h,d),mat,x,y,z)}
function map(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const g=c.getContext('2d');draw(g,w,h);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.anisotropy=4;return tex;
}
function wash(g,w,h,colors){
 const grad=g.createLinearGradient(0,0,0,h);
 for(const [t,col] of colors) grad.addColorStop(t,col);
 g.fillStyle=grad;g.fillRect(0,0,w,h);
}
function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
function weather(g,w,h){
 const data=g.getImageData(0,0,w,h),a=data.data;let seed=7124;
 for(let i=0;i<a.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const n=(seed>>>28)-8;
  a[i]+=n;a[i+1]+=n;a[i+2]+=n;
 }
 g.putImageData(data,0,0);
}
const aura=map(96,96,g=>{
 const r=g.createRadialGradient(48,48,0,48,48,48);r.addColorStop(0,'white');r.addColorStop(.38,'#ffffff6b');r.addColorStop(1,'#ffffff00');
 g.fillStyle=r;g.fillRect(0,0,96,96);
});
function lamp(parent,x,y,z,color,size){
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:aura,color,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));
 s.position.set(x,y,z);s.scale.setScalar(size);parent.add(s);
}

export function createDrone(){
 const drone=new THREE.Group(),rotors=[];drone.name='DroneRoot';
 // Faceted canopy over a tapered carbon chassis, with a rear cooling grille.
 const pod=new THREE.Group();drone.add(pod);pod.scale.set(.47,.25,.78);
 mesh(pod,new THREE.SphereGeometry(1,12,8),shell,0,.2,0);
 box(drone,.72,.16,1.04,carbon,0,-.076,0);
 const hood=mesh(drone,new THREE.SphereGeometry(1,12,8),signal,0,.105,-.035);
 hood.scale.set(.286,.22,.756);
 for(const side of [-1,1]){
  const rail=box(drone,.048,.052,.74,carbon,side*.26,.245,-.02);rail.rotation.x=.06;
  box(drone,.12,.038,.39,carbon,side*.24,-.24,0);
  box(drone,.042,.25,.08,carbon,side*.24,-.15,.16);
  const fin=box(drone,.038,.34,.058,carbon,side*.22,.285,.35);fin.rotation.z=-side*.5;fin.rotation.x=.45;
 }
 box(drone,.59,.19,.16,carbon,0,.033,.672);
 for(let i=-3;i<=3;i++)box(drone,.025,.113,.025,shell,i*.04,.043,.756);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*.91,z=sz*.62;
  const arm=box(drone,.98,.097,.142,carbon,sx*.525,0,sz*.35);arm.rotation.y=-sx*sz*.61;
  mesh(drone,new THREE.CylinderGeometry(.148,.116,.226,16),carbon,x,.03,z);
  mesh(drone,new THREE.CylinderGeometry(.152,.152,.052,16),signal,x,.08,z);
  const hub=new THREE.Group();hub.position.set(x,.17,z);drone.add(hub);rotors.push(hub);
  for(let i=0;i<3;i++){
   const a=tau*i/3,blade=mesh(hub,new THREE.SphereGeometry(1,8,4),carbon,.232*Math.cos(a),0,.232*Math.sin(a));
   blade.scale.set(.226,.012,.057);blade.rotation.y=-a;blade.rotation.x=.18;
  }
  mesh(hub,new THREE.CylinderGeometry(.072,.083,.05,12),shell,0,.015,0);
  mesh(drone,new THREE.CylinderGeometry(.5,.474,.106,48,1,true),guard,x,.134,z);
  guard.side=THREE.DoubleSide;
  mesh(drone,new THREE.TorusGeometry(.489,.029,6,48),shell,x,.188,z).rotation.x=Math.PI/2;
  const stripe=mesh(drone,new THREE.TorusGeometry(.485,.033,6,24,2.1),signal,x,.121,z);
  stripe.rotation.set(Math.PI/2,0,sz>0?.52:3.66);
  mesh(drone,new THREE.CircleGeometry(.445,40),blur,x,.182,z).rotation.x=-Math.PI/2;
  box(drone,.14,.058,.056,cyan,x,.114,z+.486);lamp(drone,x,.12,z+.535,0x24eeff,.37);
 }
 const lens=mesh(drone,new THREE.CylinderGeometry(.135,.135,.2,16),carbon,0,-.02,-.702);lens.rotation.x=Math.PI/2;
 box(drone,.36,.04,.025,white,0,-.101,.603);lamp(drone,0,-.09,.645,0xff7121,.21);
 return {drone,rotors};
}
const guard=solid(0x26374a,.38);
const blur=new THREE.MeshBasicMaterial({color:0xc9f0ff,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false});

function concrete(g,w,h){
 wash(g,w,h,[[0,'#506571'],[.48,'#667b83'],[1,'#506571']]);
 for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256){
  rect(g,'#26364399',x,y,256,2);rect(g,'#26364399',x,y,2,256);
  rect(g,'#ffffff33',x,y+2,256,1);
 }
 for(const s of [-1,1]){
  const x=w/2+s*351;
  rect(g,'#f8f2d9',x,0,6,h);rect(g,'#f9a442',x+16*s,0,11,h);
  for(let i=0;i<h;i+=64)rect(g,'#e5e9d8',x+26*s,i,16*s,3);
  for(let i=0;i<h;i+=512){
   g.save();g.translate(w/2+s*252,i+208);g.scale(s,1);g.fillStyle='#b8c5bd';
   g.beginPath();g.moveTo(-26,35);g.lineTo(0,0);g.lineTo(26,35);g.lineTo(0,17);g.fill();g.restore();
  }
 }
 for(let y=0;y<h;y+=128)rect(g,'#ebd796',508,y,8,58);
 // Window projections on the apron. The texture and steel ribs share a 26 m period.
 g.save();g.transform(1,-.28,0,1,0,0);
 for(let row=-1;row<=2;row++)for(let j=0;j<4;j++){
  const y=row*512+j*94+42;
  for(let x=67;x<790;x+=149)rect(g,'#fff5d95e',x,y,140,85);
 }
 g.restore();
 const edge=g.createLinearGradient(0,0,w,0);
 for(const [t,c] of [[0,'#08101de6'],[.2,'#0e293330'],[.46,'#fff8df18'],[.8,'#22394430'],[1,'#08101def']])edge.addColorStop(t,c);
 g.fillStyle=edge;g.fillRect(0,0,w,h);weather(g,w,h);
}

function wall(g,w,h){
 wash(g,w,h,[[0,'#1c3441'],[.16,'#748e9c'],[.55,'#acb8b8'],[.86,'#727f87'],[1,'#243642']]);
 for(let i=0;i<16;i++){
  rect(g,'#11253277',i*128,0,3,h);rect(g,'#e1e9db66',i*128+3,0,3,h);
  for(let y=0;y<1024;y+=96)rect(g,'#2f4249',i*128+12,y,5,5);
 }
 rect(g,'#253948',0,703,w,150);rect(g,'#e26624',0,678,w,25);
 for(let i=0;i<2;i++){
  const start=i*1024;
  rect(g,'#162533',start+52,109,920,292);
  for(let x=0;x<8;x++){
   const left=start+64+x*113;
   g.save();g.translate(left,120);
   wash(g,105,265,[[0,'#70b5d7'],[.58,'#daf5ff'],[.93,'#fff9e8'],[1,'#d7e8e4']]);
   rect(g,'#ffffff3d',0,0,x%3===0?102:37,265);
   for(let j=0;j<4;j++)rect(g,'#9cc0cb88',j*28,225+16*Math.sin(x*5+j),30,70);
   rect(g,'#425463',0,110,110,7);rect(g,'#586974',0,210,110,7);g.restore();
  }
  rect(g,'#1b2b36',start+72,498,550,526);
  for(let y=520;y<h;y+=21){rect(g,'#485865',start+91,y,512,18);rect(g,'#70818c',start+91,y,512,2)}
  rect(g,'#223742',start+88,658,514,86);
  for(let j=0;j<4;j++)rect(g,'#132937',start+100+j*126,675,109,54);
  rect(g,'#fffddd',start+215,465,240,9);
  rect(g,i===0?'#d85a1a':'#273b48',start+650,435,296,407);
  g.fillStyle='#ffefd5';g.font='900 198px Arial';if(i===0)g.fillText('07',start+685,644);
  else {
   for(let j=0;j<3;j++){
    const x=start+688+j*74;
    g.beginPath();g.moveTo(x,505);g.lineTo(x+38,505);g.lineTo(x+82,631);
    g.lineTo(x+44,631);g.fill();
   }
  }
  for(let j=0;j<6;j++){
   g.save();g.translate(start+665+j*45,771);g.transform(1,0,-.55,1,0,0);
   rect(g,'#152c36',0,0,24,47);g.restore();
  }
 }
 wash(g,w,h,[[0,'#0a1e2ebb'],[.24,'#ffffff00'],[.4,'#ffeac833'],[.54,'#ffffff00'],[1,'#06101b99']]);
 weather(g,w,h);
}

export function createHangar(scene){
 scene.background=new THREE.Color(0xe4f6fb);
 scene.fog=new THREE.FogExp2(0xb6ccd6,.0195);
 scene.add(new THREE.HemisphereLight(0xebf8ff,0xa9bbc8,1.56));
 const sun=new THREE.DirectionalLight(0xffefd0,2.7);sun.position.set(-6,8,2);scene.add(sun);
 const fill=new THREE.DirectionalLight(0xa6defe,1.05);fill.position.set(1,3,-7);scene.add(fill);
 const floorTex=map(1024,1024,concrete),wallTex=map(2048,1024,wall);
 floorTex.repeat.y=10;wallTex.repeat.x=10;
 const reverse=wallTex.clone();
 reverse.repeat.x=-10;
 const floor=mesh(scene,new THREE.PlaneGeometry(26,260),new THREE.MeshBasicMaterial({map:floorTex}),0,-6,-104);
 floor.rotation.x=-Math.PI/2;
 for(const x of [-13,13]){
  const side=mesh(scene,new THREE.PlaneGeometry(260,16),new THREE.MeshBasicMaterial({map:x<0?wallTex:reverse,side:THREE.DoubleSide}),x,2,-104);
  side.rotation.y=Math.PI/2;
 }
 const roof=map(256,256,(g,w,h)=>{
  rect(g,'#30434f',0,0,w,h);
  for(let i=0;i<256;i+=8){rect(g,'#495961',0,i,w,4);rect(g,'#142d37',0,i,w,1)}
  for(const x of [57,166]){
   rect(g,'#f3ffff',x,6,33,241);
   for(let y=0;y<256;y+=24)rect(g,'#516271',x,y,33,3);
  }
 });roof.repeat.y=20;
 const ceiling=mesh(scene,new THREE.PlaneGeometry(26,260),new THREE.MeshBasicMaterial({map:roof}),0,10,-104);
 ceiling.rotation.x=Math.PI/2;
 const iron=0x20323d,edge=0x657980,safety=0xf2792a;
 const module=new THREE.Group(),pieces=[];
 function beam(x,y,z,w,h,d,color,angle=0){pieces.push([x,y,z,w,h,d,color,angle])}
 for(let k=-1;k<14;k++){
  const z=-k*13;
  for(const s of [-1,1]){
   beam(s*12.32,2,z,.49,16,.48,iron);
   beam(s*12,2,z,.14,16,.74,edge);
   beam(s*12,-4.47,z,.38,3,.8,safety);
   beam(s*12.08,3.54,z-6.5,.58,.21,13,iron);
   beam(s*11.76,3.58,z-6.5,.1,.11,13,0xffd493);
   beam(s*10.86,7.37,z,.3,5.1,.38,iron,s*.65);
   beam(s*11.4,-5.7,z-6.5,.48,.6,13,iron);
   beam(s*11.34,-5.43,z-6.5,.56,.14,13,0xff9641);
   beam(s*8.15,9.21,z-6.5,.17,.32,13,edge);
   beam(s*8.15,9,z-6.5,.24,.14,9,0xffffff);
   for(let j=0;j<4;j++){
    beam(s*11.42,-.8,z-j*3.25,.085,1.26,.085,edge);
    beam(s*11.42,-1.47,z-j*3.25,.15,.13,3.28,iron);
   }
   beam(s*11.42,-.23,z-6.5,.1,.1,13,safety);
   beam(s*12.15,-1.59,z-6.5,1.5,.22,13,iron);
  }
  beam(0,8.48,z,24,.21,.33,iron);
  beam(0,9.74,z,25,.22,.46,iron);
  for(let j=-7;j<7;j++)beam((j+.5)*1.6,9.1,z,.1,2.04,.17,edge,j%2?.91:-.91);
 }
 // Recycle the trusses in a single draw. The nearest new rib is always behind the camera.
 const structure=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),pieces.length);
 pieces.forEach(([x,y,z,w,h,d,color,a],i)=>{
  module.position.set(x,y,z);module.scale.set(w,h,d);module.rotation.z=a;module.updateMatrix();
  structure.setMatrixAt(i,module.matrix);structure.setColorAt(i,new THREE.Color(color));
 });
 scene.add(structure);
 const shadow=mesh(scene,new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:aura,color:0x001320,transparent:true,opacity:.68,depthWrite:false}),0,-5.985,0);
 shadow.rotation.x=-Math.PI/2;
 return {update(distance,x=0,y=0){
  floorTex.offset.y=wallTex.offset.x=(distance/26)%1;reverse.offset.x=-wallTex.offset.x;roof.offset.y=(distance/13)%1;
  structure.position.z=distance%13;
  shadow.position.x=x+.2*(y+6);shadow.scale.setScalar(1+y*.07);
 }};
}

const ringGeometry=new THREE.TorusGeometry(2.55,.218,12,80);
const trimGeometry=new THREE.TorusGeometry(2.55,.088,8,80);
const darkBand=new THREE.TorusGeometry(2.55,.143,8,80);
const idle=paint(0x66ccde),activeLight=paint(0xffde73),rim=solid(0x292f39);
const marker=new THREE.Shape();
marker.moveTo(-.15,0);marker.lineTo(.15,0);marker.lineTo(0,-.23);marker.closePath();
const arrow=new THREE.ShapeGeometry(marker);
// The eight clips share a single indexed mesh per gate.
const clips=new THREE.TorusGeometry(2.55,.242,8,64);
const indices=clips.getIndex(),keep=[];
for(let row=0;row<8;row++)for(let col=0;col<64;col++){
 if(col%8!==0 && col%8!==7)continue;
 const start=(row*64+col)*6;
 for(let j=0;j<6;j++)keep.push(indices.getX(start+j));
}
clips.setIndex(keep);
const lightMap=map(256,256,g=>{
 const r=g.createRadialGradient(128,128,0,128,128,128);
 for(const [t,col] of [[0,'#fff0'],[.56,'#fff0'],[.73,'#fff6'],[.795,'#ffff'],[.84,'#fff6'],[1,'#fff0']])r.addColorStop(t,col);
 g.fillStyle=r;g.fillRect(0,0,256,256);
});
const lightPlane=new THREE.PlaneGeometry(6.4,6.4);
const halo=new THREE.MeshBasicMaterial({map:lightMap,color:0xff9812,transparent:true,opacity:.56,blending:THREE.AdditiveBlending,depthWrite:false});
export function createGate(x,y,z,index){
 const gate=new THREE.Mesh(ringGeometry,solid(0x466075,.39));
 gate.position.set(x,y,z);
 mesh(gate,darkBand,rim,0,0,.129);
 const trim=mesh(gate,trimGeometry,idle,0,0,.211);
 const pointers=new THREE.Group();gate.add(pointers);
 mesh(gate,clips,rim,0,0,.055);
 for(let i=0;i<4;i++){
  const a=i*tau/4;
  mesh(pointers,arrow,activeLight,-Math.sin(a)*2.21,Math.cos(a)*2.21,.26).rotation.z=a;
 }
 mesh(pointers,lightPlane,halo,0,0,.33);
 gate.userData={index,checked:false,trim,pointers};
 return gate;
}
export function styleGate(gate,active){
 gate.material.color.set(active?0xff940e:0x466075);
 gate.userData.trim.material=active?activeLight:idle;
 gate.userData.pointers.visible=active;
}
export function releaseGate(gate){gate.material.dispose()}

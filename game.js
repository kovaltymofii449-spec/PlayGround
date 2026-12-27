import * as THREE from 'three';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x111c2b); scene.fog=new THREE.FogExp2(0x111c2b,.0028);
const camera=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,700);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); renderer.setPixelRatio(Math.min(devicePixelRatio,1.65)); renderer.setSize(innerWidth,innerHeight); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap; renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12; $('#game-container').appendChild(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xaec9e8,0x27313a,1.35); scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffdbad,2.0); sun.position.set(-90,130,70); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;sun.shadow.bias=-.0003;scene.add(sun);
const ambientFill=new THREE.DirectionalLight(0x718ec2,.38);ambientFill.position.set(80,40,-80);scene.add(ambientFill);
const mats={};function mat(color,rough=.75,metal=0,extra={}){return new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra})}
const M=(name,color,rough=.75,metal=0,extra={})=>mats[name]|| (mats[name]=mat(color,rough,metal,extra));
const groundMat=M('ground',0x4b5855),roadMat=M('road',0x202832,.9),sideMat=M('side',0x758083),lineMat=M('line',0xc4c5ba),glassMat=M('glass',0x203744,.3,.35,{emissive:0x11202b,emissiveIntensity:.28}),trimMat=M('trim',0x37434c,.65,.35);
function box(parent,x,y,z,w,h,d,material,cast=true,receive=true){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=receive;parent.add(o);return o}
function cyl(parent,x,y,z,r1,r2,h,material,seg=12){let o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,r,material,seg=12){let o=new THREE.Mesh(new THREE.SphereGeometry(r,seg,Math.max(8,seg-2)),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
function group(parent,x=0,y=0,z=0){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g}

// A broad, handcrafted-feeling city grid, assembled from lightweight procedural geometry.
const floor=box(scene,0,-.48,0,440,.7,500,groundMat,false,true);floor.receiveShadow=true;
const roadXs=[-160,-110,-60,-10,40,90,140,190],roadZs=[-160,-110,-60,-10,40,90,140,190];
for(const x of roadXs){box(scene,x,-.035,15,11,.12,400,roadMat,false);box(scene,x-6.15,-.01,15,1.3,.22,400,sideMat,false);box(scene,x+6.15,-.01,15,1.3,.22,400,sideMat,false);for(let z=-175;z<205;z+=12)box(scene,x,-.006,z, .12,.025,5,lineMat,false,false)}
for(const z of roadZs){box(scene,15,-.035,z,400,.12,11,roadMat,false);box(scene,15,-.01,z-6.15,400,.22,1.3,sideMat,false);box(scene,15,-.01,z+6.15,400,.22,1.3,sideMat,false);for(let x=-175;x<205;x+=12)box(scene,x,-.006,z,5,.025,.12,lineMat,false,false)}
// Crosswalks and corner markings.
for(const x of roadXs)for(const z of roadZs){for(let i=-3;i<=3;i++)for(let j=0;j<2;j++){box(scene,x+i*1.2,.045,z+(j?7.8:-7.8),.68,.025,1.2,M('cross',0x89918e),false,false)}}

const seeded=(n)=>{let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const buildingMats=[0x56616b,0x73716a,0x555e65,0x7b7770,0x444f59,0x827d70,0x6a7476].map((c,i)=>M('facade'+i,c,.82));
const winWarm=M('winWarm',0xffd69a,.26,.1,{emissive:0xffb45b,emissiveIntensity:1.6});const winDim=M('winDim',0x43586a,.35,.2,{emissive:0x182737,emissiveIntensity:.4});
function addBuilding(x,z,w,d,h,idx,kind='city'){
 const base=group(scene,x,0,z), colorMat=buildingMats[idx%buildingMats.length];
 box(base,0,h/2,0,w,h,d,colorMat,true,true);
 // reflective window bands, separated into fine, repeating panels
 const floors=Math.max(2,Math.floor(h/3.4)), cols=Math.max(2,Math.floor(w/2.8));
 const wi=Math.min(1.05,(w-1)/cols*.58), wh=Math.min(1.7,(h-1)/floors*.57);
 const windowGeometry=new THREE.BoxGeometry(wi,wh,.07), inst=new THREE.InstancedMesh(windowGeometry,winDim,Math.min(floors*cols,500));inst.castShadow=false;inst.receiveShadow=false;
 let obj=new THREE.Object3D(),n=0;
 for(let r=0;r<floors;r++)for(let c=0;c<cols;c++){
  if(seeded(idx*71+r*cols+c+x*3+z)>0.28){obj.position.set(-w/2+(c+.5)*w/cols,1.7+r*(h-2)/floors,d/2+.045);obj.scale.set(1,1,1);obj.updateMatrix();inst.setMatrixAt(n,obj.matrix);inst.setColorAt(n,seeded(c*3+r*7+idx+x)>0.77?new THREE.Color(0x795f43):new THREE.Color(0x253746));n++}
 }
 inst.count=n;base.add(inst);
 // window panels on the opposite facade
 const rear=new THREE.InstancedMesh(windowGeometry,winDim,Math.min(floors*cols,500));n=0;
 for(let r=0;r<floors;r++)for(let c=0;c<cols;c++)if(seeded(idx*89+r*cols+c+z)>0.32){obj.position.set(-w/2+(c+.5)*w/cols,1.7+r*(h-2)/floors,-d/2-.045);obj.rotation.y=Math.PI;obj.updateMatrix();rear.setMatrixAt(n++,obj.matrix)}rear.count=n;base.add(rear);
 // roofline, vertical fins, and podium create distinct silhouettes
 box(base,0,h+.17,0,w+.45,.32,d+.45,M('roof'+idx,idx%3===0?0x303c43:0x39454c),false);
 if(h>25){for(let a=-1;a<=1;a+=2)box(base,a*(w/2-.3),h*.52,d/2+.12,.24,h*.94,.16,M('fin'+idx,0x929083,.6,.2),false);box(base,0,h+.75,0,w*.42,.9,d*.42,M('pent'+idx,0x46535a),false)}
 if(kind==='shop'){
  box(base,0,1.1,d/2+.18,w*.8,1.2,.15,M('storeglass',0x163344,.25,.2,{emissive:0x193849,emissiveIntensity:.4}),false);
  box(base,2.5,3.15,d/2+.28,w*.55,.5,.18,M('sign',0x18232b,.3,.1,{emissive:0xb98d4c,emissiveIntensity:1.2}),false);
 }
 return base;
}
// Low/mid-rise urban blocks with a rising downtown skyline.
let bid=1;
for(let ix=0;ix<roadXs.length-1;ix++)for(let iz=0;iz<roadZs.length-1;iz++){
 const cx=(roadXs[ix]+roadXs[ix+1])/2,cz=(roadZs[iz]+roadZs[iz+1])/2;
 if(Math.abs(cx-15)<26&&Math.abs(cz-15)<26)continue;
 const downtown=cx>55&&cz<-35;const count=downtown?2:1+(seeded(ix*7+iz*3)>.62?1:0);
 for(let b=0;b<count;b++){
  const w=(downtown?19:24)+seeded(b+ix*9+iz)*9,d=(downtown?20:25)+seeded(b*3+ix+iz*9)*8;
  const ox=(b?11:-9)+(seeded(b+ix*17+iz*5)-.5)*8,oz=(b?-10:9)+(seeded(b*5+ix+iz*13)-.5)*8;
  const h=downtown?42+seeded(ix*11+iz*17+b)*85:12+seeded(ix*13+iz*3+b*7)*25;
  const special=(ix===4&&iz===4&&b===0);
  addBuilding(cx+ox,cz+oz,w,d,h,bid++,special?'shop':'city');
 }
}
// Distant skyline silhouettes provide depth beyond the playable streets.
for(let i=0;i<34;i++){let a=i/34*Math.PI*2,r=208+seeded(i)*19,x=Math.cos(a)*r,z=Math.sin(a)*r;addBuilding(x,z,14+seeded(i+4)*14,15+seeded(i+2)*14,35+seeded(i+1)*80,i+80)}

// Park squares, tree-lined promenade and street lights.
const trunkMat=M('trunk',0x493b30),leafMats=[M('leaf1',0x38584d),M('leaf2',0x49634e),M('leaf3',0x345344)];
function tree(x,z,s=1){const g=group(scene,x,0,z);cyl(g,0,1*s,0,.22*s,.3*s,2*s,trunkMat,8);sphere(g,0,2.55*s,0,1.32*s,leafMats[Math.floor(seeded(x+z)*3)],10);sphere(g,-.62*s,2.23*s,.15*s,.88*s,leafMats[1],8);sphere(g,.58*s,2.34*s,-.2*s,.84*s,leafMats[0],8)}
for(let x=-180;x<=190;x+=50){for(let z=-170;z<=200;z+=50){if(Math.abs(x-15)<35&&Math.abs(z-15)<35)continue;if(seeded(x+z)>0.44){tree(x-8,z-8,.8+seeded(x*z)*.3);tree(x+8,z+8,.9)}}}
const lampMat=M('lampmetal',0x26313a,.35,.7),lampGlow=M('lampglow',0xffd995,.22,0,{emissive:0xffc86d,emissiveIntensity:3});
for(let x of roadXs)for(let z=-175;z<205;z+=48){const g=group(scene,x+7,0,z+4);cyl(g,0,3.4,0,.09,.13,6.8,lampMat);box(g,.65,6.65,0,1.3,.12,.22,lampMat);sphere(g,1.15,6.57,0,.17,lampGlow,8)}

// Mansion, driveway, pool and garden.
const mansion=group(scene,15,0,15);const cream=M('mcream',0xd4c7ad),stone=M('stone',0x948879),roof=M('roof',0x343940),wood=M('wood',0x543e30),warmWin=M('warmWin',0xffbd72,.28,.05,{emissive:0xff9a4b,emissiveIntensity:1.5});
box(mansion,0,.18,0,43,.35,40,M('lawn',0x465344),false);
box(mansion,0,4.6,0,29,8.7,20,cream);box(mansion,0,9.3,0,31,.55,21,roof);
// wings and portico
box(mansion,-14,3.1,-1,9,6.2,18,stone);box(mansion,-14,6.35,-1,10,.45,19,roof);box(mansion,14,3.4,-1,9,6.8,18,cream);box(mansion,14,7,-1,10,.45,19,roof);
box(mansion,0,1.5,10,13,3,7,cream);box(mansion,0,3.05,10,14,.25,8,roof);for(let x of [-5,5])cyl(mansion,x,1.65,7.5,.25,.3,3.3,cream,12);
for(let x of [-10,-5,0,5,10]){box(mansion,x,4.8,10.12,2.3,3.4,.14,warmWin,false);box(mansion,x,4.8,10.24,.12,3.6,.1,wood,false);box(mansion,x,4.8,10.25,2.4,.12,.1,wood,false)}
for(let x of [-15,15])for(let z of [-6,3])box(mansion,x,3.3,z,2.1,3.4,.18,warmWin,false);
// garage block on west side
box(mansion,-18,2.6,11,7,5.2,12,cream);box(mansion,-18,5.25,11,8,.35,13,roof);box(mansion,-18,1.6,17.08,5.5,3.1,.12,wood,false);box(mansion,-18,1.6,17.17,4.7,2.3,.1,trimMat,false);
// Pool and lights in landscaped rear garden.
const poolWater=M('pool',0x2c8d9d,.19,.25,{transparent:true,opacity:.84,emissive:0x12515e,emissiveIntensity:.5});box(mansion,0,.15,-14,16,.2,6,poolWater,false);for(let x of [-9,9])box(mansion,x,.16,-14,.5,.24,7,cream,false);for(let x of [-8,8])sphere(mansion,x,.6,-10,.17,lampGlow,8);
for(let x of [-18,-13,13,18])tree(15+x,-7,.85);
// family carport, fencing, gate pillars
for(let x of [-22,22]){box(mansion,x,1.1,19,.7,2.2,.7,stone);sphere(mansion,x,2.35,19,.36,lampGlow,8)}
for(let z=-18;z<=18;z+=5){if(Math.abs(z)<4)continue;box(mansion,-22,.55,z,.16,1.1,.16,cream,false);box(mansion,22,.55,z,.16,1.1,.16,cream,false)}
// driveway from the front gates to entry
box(scene,15,.02,34,12,.15,17,M('drive',0x65635e),false);for(let z=28;z<43;z+=4)box(scene,15,.105,z,.25,.02,2.2,M('driveLine',0xa8a28e),false,false);

// Car construction: custom layered body, glass cabin, lights, grille and animated wheels.
const carSpecs=[
 {name:'Koval GT',type:'Grand tourer',color:0xb84734,power:8,price:'COLLECTION',shape:'sport'},
 {name:'Veloce S',type:'Supercar',color:0xd1b477,power:10,price:'COLLECTION',shape:'sport'},
 {name:'Aurum LX',type:'Luxury sedan',color:0x1d3948,power:7,price:'COLLECTION',shape:'sedan'},
 {name:'Atlas X',type:'Performance SUV',color:0x53614f,power:6,price:'COLLECTION',shape:'suv'},
 {name:'Noir RS',type:'Sports coupe',color:0x6a3850,power:9,price:'COLLECTION',shape:'sport'},
 {name:'Eclipse',type:'Electric GT',color:0x9ba5a8,power:8,price:'COLLECTION',shape:'sedan'}
];
const wheelMat=M('rubber',0x111416,.85),rimMat=M('rim',0xa7a8a1,.28,.8),headMat=M('headlight',0xffe7b5,.22,0,{emissive:0xffd078,emissiveIntensity:3}),tailMat=M('taillight',0xff3e34,.25,0,{emissive:0xff1111,emissiveIntensity:2});
function makeCar(spec,x,z,rot=0){const root=group(scene,x,0,z);root.rotation.y=rot;const color=M('car'+spec.name,spec.color,.27,.58);const body=box(root,0,.83,0,2.35,.76,4.65,color);body.geometry=new THREE.BoxGeometry(2.35,.76,4.65);
 box(root,0,1.35,-.12,1.78,.62,2.25,glassMat);box(root,0,1.68,-.28,1.42,.15,1.88,color); // roof lip
 const windshield=box(root,0,1.37,1.02,1.79,.48,.09,glassMat);windshield.rotation.x=-.28;const rearGlass=box(root,0,1.38,-1.18,1.75,.43,.08,glassMat);rearGlass.rotation.x=.31;
 box(root,0,.55,2.27,1.75,.17,.15,trimMat);box(root,0,.55,-2.28,1.75,.17,.14,trimMat);
 for(let side of [-1,1]){box(root,side*1.185,.93,.82,.035,.3,.5,M('chrome',0xb8b8ac,.28,.7));box(root,side*1.2,.86,-.8,.06,.18,.55,trimMat);box(root,side*1.19,1.07,2.31,.15,.17,.11,headMat);box(root,side*1.19,1.08,-2.33,.22,.14,.08,tailMat);}
 box(root,0,.74,2.34,.66,.22,.08,trimMat);
 const wheels=[];for(let sx of [-1,1])for(let sz of [-1,1]){const wg=group(root,sx*1.12,.45,sz*1.42);const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,16),wheelMat);tire.rotation.z=Math.PI/2;tire.castShadow=true;wg.add(tire);const rim=new THREE.Mesh(new THREE.CylinderGeometry(.27,.27,.3,12),rimMat);rim.rotation.z=Math.PI/2;wg.add(rim);wheels.push(wg)}
 root.userData={spec,wheels,body};root.castShadow=true;return root}
const parkedCars=[];
const homeCar=makeCar(carSpecs[0],15,37,-Math.PI/2);parkedCars.push(homeCar);
const lotPositions=[[69,62,Math.PI/2],[76,62,Math.PI/2],[83,62,Math.PI/2],[90,62,Math.PI/2],[97,62,Math.PI/2]];
lotPositions.forEach((p,i)=>parkedCars.push(makeCar(carSpecs[i+1],...p)));
// Additional parked street traffic as world details.
for(let i=0;i<12;i++){let x=-130+seeded(i*8)*280,z=-130+seeded(i*8+2)*280;if(roadXs.some(r=>Math.abs(r-x)<12)||roadZs.some(r=>Math.abs(r-z)<12))continue;makeCar(carSpecs[(i+2)%carSpecs.length],x,z,seeded(i+4)*Math.PI*2)}
// Motor club dealership and illuminated forecourt.
addBuilding(82,63,34,26,11,99,'shop');box(scene,82,.08,82,49,.14,26,M('lot',0x343b3c),false);for(let x=61;x<104;x+=4)box(scene,x,.16,82,.07,.03,24,M('parkingline',0xb7b3a7),false,false);box(scene,82,5.8,76,22,.25,.35,M('dealerSign',0x1c2933,.22,.15,{emissive:0x9d7441,emissiveIntensity:1.3}),false);

// Main character and all named family/friends: individual palette, silhouettes, idles and voice personalities.
const skinTones=[0xd4a17e,0xf0c69f,0x9b684c,0xc98d68,0xe4b88f,0x79513f];
const characterData=[
 {name:'Tymofii',role:'YOU · KOVAL FAMILY',skin:0xd39a76,hair:0x34251f,shirt:0x233c54,pants:0x20242c,age:24,pitch:.98,rate:1.02,lines:['The whole city is ours tonight. Where should we head first?','I have a good feeling about this new chapter.','Let’s make this one worth remembering.']},
 {name:'Lily',role:'SISTER · KOVAL FAMILY',skin:0xf0c8a5,hair:0x72503a,shirt:0x9b5967,pants:0x30374a,age:22,pitch:1.12,rate:1.01,lines:['Tymofii! You made it. The city looks incredible from here.','I saved you a seat in the studio. We have a lot to catch up on.','The pool lights are on. Let’s take a minute before we head out.']},
 {name:'Dima',role:'BROTHER · KOVAL FAMILY',skin:0xc78d6a,hair:0x392920,shirt:0x43695c,pants:0x252b2c,age:19,pitch:.91,rate:1.05,lines:['The new GT is fueled up. Try not to bring it back with a scratch.','I have the playlist ready. Night drive?','The garage is looking pretty good if I do say so myself.']},
 {name:'Mini',role:'LITTLE SISTER · FAMILY',skin:0xf0c59e,hair:0x4f3428,shirt:0xe3a74f,pants:0x585c81,age:8,pitch:1.46,rate:1.06,lines:['Can we go see the big buildings? They have so many lights!','I made a picture for you. It’s our house and the whole city.','I like nighttime best because everything sparkles.']},
 {name:'Coco',role:'FAMILY DOG · GOODEST FRIEND',skin:0xb68358,hair:0x543722,shirt:0x67ad91,pants:0,age:4,pitch:1.5,rate:1.1,lines:['Woof! I know that sound. Is it time for a walk?','Ruff! You smell like the garage. Can we go outside?']},
 {name:'Romy',role:'COUSIN · KOVAL FAMILY',skin:0xb57a5e,hair:0x281f21,shirt:0x89689b,pants:0x27333e,age:20,pitch:1.08,rate:.99,lines:['The gaming room is all yours. I just set up a new stream.','I’m cutting a highlight reel from the last city run.','You should drop by the studio—chat is already asking for you.']},
 {name:'Ava',role:'FRIEND · KOVAL FAMILY',skin:0xe1ae8b,hair:0x38231d,shirt:0x547c9e,pants:0x34333e,age:23,pitch:1.14,rate:1.04,lines:['I found this little café downtown. Best coffee after dark.','The skyline from the park is my favorite view in the city.','Want to hear the new track? We have the studio to ourselves.']},
 {name:'Sasha',role:'FRIEND · KOVAL MEDIA',skin:0xd6a17c,hair:0x251f1f,shirt:0x8f6537,pants:0x30343c,age:25,pitch:.92,rate:.97,lines:['The stream setup is ready whenever you are.','We are live in five. Keep it spontaneous, that’s always the best.','I was testing the new mic. The room sounds great tonight.']},
 {name:'Freddy',role:'FRIEND · CAR ENTHUSIAST',skin:0x94674e,hair:0x252323,shirt:0x4d5964,pants:0x222b36,age:26,pitch:.85,rate:.96,lines:['That GT has a lovely balance. Take the long way to the coast.','I know every shortcut between here and downtown.','A clean line through the boulevard and you’re there in no time.']},
 {name:'Nova',role:'FRIEND · MUSIC PRODUCER',skin:0xe1b895,hair:0x452c3a,shirt:0x77537e,pants:0x313047,age:21,pitch:1.16,rate:1.0,lines:['I’m layering a new synth line. Listen to how the city hums.','The studio is all warm light and good energy tonight.','I left a new mix in the booth for you. Tell me what you think.']},
 {name:'Baby K',role:'BABY · KOVAL FAMILY',skin:0xf0c6a9,hair:0x654b3d,shirt:0xe8d5b2,pants:0x7c91a5,age:1,pitch:1.62,rate:1.08,lines:['Ba-ba!','Da-da!']},
 {name:'Eli',role:'FRIEND · NEIGHBOR',skin:0xc9916b,hair:0x43312c,shirt:0x4b7b69,pants:0x35414c,age:24,pitch:.94,rate:1.03,lines:['The weather’s perfect for a walk by the water.','I’m meeting everyone at the rooftop later. You in?','This neighborhood has changed so much. It feels like home.']},
 {name:'Mateo',role:'FRIEND · KOVAL CARS',skin:0x9c674d,hair:0x211f21,shirt:0x8c4940,pants:0x242d38,age:27,pitch:.89,rate:.99,lines:['The new inventory is lined up at the dealership. Come take a look.','I’ve got the keys to the Veloce if you want a proper test drive.','Beautiful cars are better when you share the road.']},
 {name:'Lia',role:'COUSIN · KOVAL FAMILY',skin:0xedc29e,hair:0x915b44,shirt:0x578c86,pants:0x413a53,age:18,pitch:1.2,rate:1.02,lines:['I was just about to message you. Family movie night?','The cinema is set up with snacks. Pick the film.','We should all go to the beach this weekend.']},
 {name:'Leo',role:'LITTLE COUSIN · FAMILY',skin:0xc78e6f,hair:0x392b25,shirt:0x5274a0,pants:0x464a63,age:10,pitch:1.4,rate:1.07,lines:['I’m building the city in my game. It’s almost as big as this one!','Can you show me how to drive the little go-kart?','I saw a plane over the city. I want to go to the airport!']},
 {name:'Milan',role:'LITTLE COUSIN · FAMILY',skin:0xe4b18f,hair:0x6a4731,shirt:0x59906b,pants:0x635f88,age:12,pitch:1.31,rate:1.04,lines:['We should go explore the park. I found a hidden path.','I bet I can beat your score in the gaming room.','Can we drive past the lights downtown?']}
];
const characterMeshes=[];
function createPerson(data,x,z,player=false){const root=group(scene,x,0,z);const skin=M('skin'+data.name,data.skin),hair=M('hair'+data.name,data.hair),shirt=M('shirt'+data.name,data.shirt),pants=M('pants'+data.name,data.pants||0x33343c),shoe=M('shoe'+data.name,0x252323),eye=M('eye'+data.name,0x151719);
 const human=group(root);const legL=group(human,-.16,.92,0),legR=group(human,.16,.92,0);cyl(legL,0,-.35,0,.105,.13,.72,pants,9);cyl(legR,0,-.35,0,.105,.13,.72,pants,9);box(legL,0,-.72,.09,.2,.13,.34,shoe);box(legR,0,-.72,.09,.2,.13,.34,shoe);
 const torso=box(human,0,1.28,0,.62,.75,.32,shirt);torso.geometry=new THREE.CapsuleGeometry(.24,.42,4,8);torso.scale.set(1,1,1);
 const armL=group(human,-.38,1.52,0),armR=group(human,.38,1.52,0);cyl(armL,0,-.32,0,.095,.12,.65,shirt,9);cyl(armR,0,-.32,0,.095,.12,.65,shirt,9);sphere(armL,0,-.67,0,.105,skin,8);sphere(armR,0,-.67,0,.105,skin,8);
 cyl(human,0,1.78,0,.095,.12,.25,skin,10);sphere(human,0,2.08,0,.29,skin,14);
 // hair cap, bangs, brows and clear animated mouth
 sphere(human,0,2.2,-.035,.3,hair,12);box(human,0,2.04,.22,.37,.12,.12,hair);sphere(human,-.105,2.11,.257,.027,eye,8);sphere(human,.105,2.11,.257,.027,eye,8);const mouth=box(human,0,1.96,.279,.095,.022,.025,M('mouth'+data.name,0x592f2b),false);const nose=sphere(human,0,2.04,.29,.035,skin,7);
 // hair variation and outfit accents
 if(data.name==='Lily'||data.name==='Ava'||data.name==='Nova'||data.name==='Lia'){sphere(human,-.24,2.02,-.02,.14,hair,8);sphere(human,.24,2.02,-.02,.14,hair,8)}
 if(data.name==='Coco'){root.scale.setScalar(.7);human.scale.set(.88,.67,.82);sphere(human,0,1.7,.16,.07,skin,8)}
 if(data.age<13&&data.name!=='Baby K'){root.scale.setScalar(.83)}if(data.name==='Baby K'){root.scale.set(.68,.54,.68);human.scale.set(.9,.8,.9)}
 const dataState={data,root,human,limbs:[armL,armR,legL,legR],mouth,phase:seeded(x+z)*8,talkingUntil:0,isPlayer:player};root.userData.person=dataState;characterMeshes.push(dataState);return root;
}
const personSpots={Lily:[22,37],Dima:[-4,36],Mini:[31,1],Coco:[25,31],Romy:[72,68],Ava:[-34,-53],Sasha:[18,-58],Freddy:[70,78],Nova:[-18,8], 'Baby K':[5,3],Eli:[-65,8],Mateo:[82,75],Lia:[-2,-3],Leo:[30,-5],Milan:[-28,14]};
let player=createPerson(characterData[0],22,44,true);player.rotation.y=Math.PI;
for(const d of characterData.slice(1)){let p=personSpots[d.name];createPerson(d,p[0],p[1]);}

// World activity props: studio annex, cinema, gaming lounge, music room, poolside seating, storefronts.
function interiorRoom(x,z,label,accent){const g=group(scene,x,0,z);box(g,0,1.6,0,12,3.2,8,M('room'+label,0x252a35));box(g,3,1.2,4.05,4,2.4,.12,M('roomglass'+label,accent,.2,.2,{emissive:accent,emissiveIntensity:.5}),false);box(g,0,3.3,0,12,.25,8,roof);box(g,0,3.48,0,9,.09,.12,M('neon'+label,accent,.2,0,{emissive:accent,emissiveIntensity:2}),false);return g}
const streaming=interiorRoom(-21,-28,'STUDIO',0x8758d0);box(streaming,0,1.2,-1,2.3,1.5,.22,M('desk',0x302a28));for(let x of [-2,0,2]){box(streaming,x,2.2,-1,1.2,.8,.1,M('monitor',0x161e27,.2,.1,{emissive:0x173a51,emissiveIntensity:.7}));}cyl(streaming,1,2.05,0,.06,.08,.85,trimMat);sphere(streaming,1,2.52,0,.15,M('micro',0x121417),9);box(streaming,-3,1.35,1,1.5,.08,.9,M('pc',0x202833));
interiorRoom(-68,-30,'GAMING',0x557bce);interiorRoom(-68,-45,'MUSIC',0x4bbda4);interiorRoom(55,-82,'CINEMA',0xc97555);
for(let i=0;i<3;i++){box(scene,22+i*4,.5,-7,2.4,.8,1,M('poolchair',i%2?0x97a5a0:0x765f4a));}

// Street traffic rides loop on the avenue as an ambient city system.
const traffic=[];for(let i=0;i<5;i++){let c=makeCar(carSpecs[(i+1)%carSpecs.length],-10+i*30,.2+(i%2?2:-2),Math.PI/2);c.userData.traffic=true;traffic.push(c)}

// Floating mission marker, rings and district orientation.
const marker=group(scene,22,0,5);const ring=new THREE.Mesh(new THREE.TorusGeometry(1.35,.075,8,28),M('marker',0xe4c18a,.22,.1,{emissive:0xd3a85f,emissiveIntensity:2}));ring.rotation.x=Math.PI/2;ring.position.y=.18;marker.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.14,.9,3.2,16,1,true),new THREE.MeshBasicMaterial({color:0xe4c18a,transparent:true,opacity:.11,side:THREE.DoubleSide}));beam.position.y=1.7;marker.add(beam);

// Session state and persistent progression.
const saved=JSON.parse(localStorage.getItem('koval-city-save')||'{}');let missionStep=Math.min(saved.missionStep||0,3),cash=saved.cash||24850,clockMinutes=saved.clock||21*60+42,weather=saved.weather||'clear',dayMode=saved.dayMode||'night';let activeCar=null,activeCarIndex=0,dialogueTarget=null,gamePaused=false,liveChannel='',live=false,recording=false,flashTimer=0;
$('#cash').textContent='$'+cash.toLocaleString();
const objectives=[
 {title:'A night to remember',copy:'Meet Lily at the mansion, then take the new Koval GT for a city spin.',name:'Meet Lily at the mansion'},
 {title:'Keys to the city',copy:'The Koval GT is waiting outside. Take it for a drive through the boulevard.',name:'Take the Koval GT for a drive'},
 {title:'City lights',copy:'Visit the downtown overlook and take in the Koval City skyline.',name:'Reach the downtown overlook'},
 {title:'A story worth sharing',copy:'Head to the streaming studio and start your first Koval City broadcast.',name:'Go live at the studio'}
];
function updateMission(){const o=objectives[Math.min(missionStep,3)];$('#mission-title').textContent=missionStep>=3?'City life, your way':o.title;$('#mission-copy').textContent=missionStep>=3?'The city is yours. Spend time with family, explore, and make your own story.':o.copy;$('#mission-step').textContent=`${String(Math.min(missionStep+1,3)).padStart(2,'0')} / 03`;$('#mission-progress').style.width=[32,64,84,100][Math.min(missionStep,3)]+'%';renderJournal();}
function advanceMission(){if(missionStep<3){missionStep++;toast(missionStep<3?'New objective · '+objectives[missionStep].name:'Objective complete · Start a broadcast at the studio');updateMission();saveGame()}}
function saveGame(){localStorage.setItem('koval-city-save',JSON.stringify({missionStep,cash,clock:clockMinutes,weather,dayMode}));}
function renderJournal(){const root=$('#journal-list');if(!root)return;root.innerHTML=objectives.slice(0,3).map((o,i)=>`<div class="journal-item ${i<missionStep?'done':''}"><span>${i<missionStep?'✓':String(i+1).padStart(2,'0')}</span><div><b>${o.name}</b><small>${i<missionStep?'Completed':'Story objective'}</small></div></div>`).join('')+`<div class="journal-item ${missionStep>=3?'done':''}"><span>${missionStep>=3?'✓':'04'}</span><div><b>Make your own story</b><small>Explore Koval City and spend time with family</small></div></div>`}
updateMission();

function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(flashTimer);flashTimer=setTimeout(()=>t.classList.remove('show'),2500)}
function openModal(id){closeModals();$(id).classList.add('open');gamePaused=true}
function closeModals(){ $$('.modal.open').forEach(m=>m.classList.remove('open'));gamePaused=false; }
$$('.modal-close').forEach(b=>b.onclick=closeModals);$('#pause-btn').onclick=()=>openModal('#pause-panel');$('#resume-btn').onclick=closeModals;$('#dialogue-close').onclick=()=>$('#dialogue').classList.remove('open');
function closeDialogue(){$('#dialogue').classList.remove('open');dialogueTarget=null}
function speak(data,text){try{if(!('speechSynthesis'in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=data.rate||1;u.pitch=data.pitch||1;u.volume=.88;const voices=speechSynthesis.getVoices();let voice=voices.find(v=>/en/i.test(v.lang)&&(/natural|premium|enhanced/i.test(v.name)))||voices.find(v=>/en/i.test(v.lang));if(voice)u.voice=voice;speechSynthesis.speak(u)}catch(e){}}
function startDialogue(state){if(!state)return;dialogueTarget=state;const d=state.data,text=d.lines[Math.floor(Math.random()*d.lines.length)];$('#dialogue-avatar').textContent=d.name==='Baby K'?'K':d.name[0];$('#dialogue-name').textContent=d.name;$('#dialogue-role').textContent=d.role;$('#dialogue-line').textContent='“'+text+'”';$('#dialogue').classList.add('open');state.talkingUntil=performance.now()+Math.max(2300,text.length*57);speak(d,text);if(d.name==='Lily'&&missionStep===0)advanceMission();}
$('#dialogue-next').onclick=()=>{if(dialogueTarget)startDialogue(dialogueTarget)};

const keys={};let pointer={x:0,y:0,drag:false},cameraYaw=0,cameraPitch=.14,moveVector=new THREE.Vector3(),forwardV=new THREE.Vector3(),rightV=new THREE.Vector3();
window.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.repeat)return;const key=e.key.toLowerCase();if(key==='e')interact();if(key==='p')openModal('#phone-panel');if(key==='g')openModal('#garage-panel');if(key==='j')openModal('#journal-panel');if(key==='escape'){if($('.modal.open'))closeModals();else if($('#dialogue').classList.contains('open'))closeDialogue();else openModal('#pause-panel')}if(key===' '&&activeCar)activeCar.userData.handbrake=true;});window.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='Space'&&activeCar)activeCar.userData.handbrake=false});
renderer.domElement.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;pointer.drag=true;pointer.x=e.clientX;pointer.y=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointerup',()=>pointer.drag=false);renderer.domElement.addEventListener('pointermove',e=>{if(!pointer.drag)return;cameraYaw-=(e.clientX-pointer.x)*.004;cameraPitch=THREE.MathUtils.clamp(cameraPitch+(e.clientY-pointer.y)*.002,-.1,.65);pointer.x=e.clientX;pointer.y=e.clientY});
$$('[data-move]').forEach(btn=>{const k={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD'}[btn.dataset.move];btn.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true});['pointerup','pointercancel','pointerleave'].forEach(ev=>btn.addEventListener(ev,()=>keys[k]=false))});$$('[data-action="interact"]').forEach(b=>b.onclick=interact);$$('[data-action="sprint"]').forEach(b=>b.onpointerdown=()=>keys.ShiftLeft=true),$$('[data-action="sprint"]').forEach(b=>['pointerup','pointerleave','pointercancel'].forEach(e=>b.addEventListener(e,()=>keys.ShiftLeft=false)));

function nearPerson(){let nearest=null,dist=4.4;for(const c of characterMeshes){if(c.isPlayer)continue;const d=player.position.distanceTo(c.root.position);if(d<dist){dist=d;nearest=c}}return nearest}
function nearestCar(){let nearest=null,dst=4.7;parkedCars.forEach((c,i)=>{if(activeCar===c)return;let d=player.position.distanceTo(c.position);if(d<dst){dst=d;nearest=c;activeCarIndex=i}});return nearest}
function interact(){if($('.modal.open'))return;if($('#dialogue').classList.contains('open')){closeDialogue();return}if(activeCar){exitCar();return}const person=nearPerson();if(person){startDialogue(person);return}const car=nearestCar();if(car){enterCar(car);return}if(player.position.distanceTo(new THREE.Vector3(22,0,5))<5){toast('Meet Lily to get the story started.');return}if(player.position.distanceTo(new THREE.Vector3(-21,0,-28))<9){toast('Streaming studio · use Channels to start a broadcast.');openModal('#channel-panel');return}if(player.position.distanceTo(new THREE.Vector3(82,0,82))<10){openModal('#garage-panel');return}toast('Nothing to interact with nearby. Explore the city!')}
function enterCar(car){activeCar=car;player.visible=false;activeCar.userData.speed=0;toast(`You’re driving the ${car.userData.spec.name}. Press E to step out.`);if(missionStep===1&&car===homeCar)advanceMission()}
function exitCar(){player.position.copy(activeCar.position);player.position.x-=Math.sin(activeCar.rotation.y)*3;player.position.z-=Math.cos(activeCar.rotation.y)*3;player.visible=true;activeCar.userData.speed=0;activeCar=null;toast('Back on foot.');}

// UI actions and interactive phone/garage/broadcast systems.
$$('.quick-actions button').forEach(b=>b.onclick=()=>{let a=b.dataset.action;if(a==='phone')openModal('#phone-panel');if(a==='car')openModal('#garage-panel');if(a==='channel')openModal('#channel-panel');if(a==='journal')openModal('#journal-panel')});
$$('[data-phone]').forEach(b=>b.onclick=()=>{const a=b.dataset.phone;if(a==='save'){saveGame();toast('Game saved to this device.')}else if(a==='map'){closeModals();toast('City map is shown in the lower-right corner.')}else if(a==='weather'){weather=weather==='clear'?'rain':'clear';setWeather(weather);toast('Weather updated · '+weather.toUpperCase())}else if(a==='family'){closeModals();const c=characterMeshes.filter(c=>!c.isPlayer).sort((a,b)=>player.position.distanceTo(a.root.position)-player.position.distanceTo(b.root.position))[0];if(c)toast(`${c.data.name} is nearby · ${Math.round(player.position.distanceTo(c.root.position))} m away`)}else if(a==='camera'){toast('Snapshot captured · looking good!')}else toast('Now playing · Koval City after dark')});
$('#save-btn').onclick=()=>{saveGame();toast('Game saved to this device.')};$$('[data-time]').forEach(b=>b.onclick=()=>setTime(b.dataset.time));$$('[data-weather]').forEach(b=>b.onclick=()=>setWeather(b.dataset.weather));
function buildCarCatalog(){const root=$('#car-catalog');root.innerHTML=carSpecs.map((c,i)=>`<button class="car-option" data-index="${i}"><div class="car-swatch" style="--car-color:#${c.color.toString(16).padStart(6,'0')}"></div><b>${c.name}</b><small>${c.type} · ${c.power} / 10</small><em>IN YOUR COLLECTION</em></button>`).join('');$$('.car-option').forEach(b=>b.onclick=()=>{let idx=+b.dataset.index;let car=parkedCars[idx]||homeCar;closeModals();const pos=car.position.clone();pos.x+=9;player.position.set(pos.x,0,pos.z);toast(`Your ${carSpecs[idx].name} is ready nearby.`)})}buildCarCatalog();
const channelPanel=$('#channel-panel');$$('[data-channel]').forEach(b=>b.onclick=()=>{liveChannel=b.dataset.channel;let old=$('#studio-workspace');if(old)old.remove();const studio=document.createElement('div');studio.id='studio-workspace';studio.className='studio-workspace';studio.innerHTML=`<div class="studio-monitor"><div class="studio-cam">● REC <b>${liveChannel}</b><span>LIVE PREVIEW</span></div><div class="studio-chat"><b>LIVE CHAT</b><small>nova_fan: city looks amazing ✨</small><small>driveclub99: take us downtown!</small><small>lilyk: you got this 💛</small><small id="chat-latest">mateo_k: nice setup!</small></div></div><div class="studio-actions"><button id="live-toggle">${live?'■ END STREAM':'● START LIVE'}</button><button id="record-toggle">${recording?'■ STOP RECORDING':'◉ RECORD VIDEO'}</button><button id="edit-video">✂ OPEN EDITOR</button></div>`;channelPanel.appendChild(studio);$('#live-toggle').onclick=()=>{live=!live;$('#live-toggle').textContent=live?'■ END STREAM':'● START LIVE';toast(live?`You’re live on ${liveChannel}!`:'Broadcast ended · nice work!');if(live&&missionStep===3)advanceMission()};$('#record-toggle').onclick=()=>{recording=!recording;$('#record-toggle').textContent=recording?'■ STOP RECORDING':'◉ RECORD VIDEO';toast(recording?'Recording started. Make it a good one!':'Video saved to your edits.')};$('#edit-video').onclick=()=>toast('Editor opened · clip selected · music bed ready.');});
$$('[data-time]').forEach(b=>b.addEventListener('click',()=>closeModals()));
function setTime(mode){dayMode=mode;if(mode==='day'){sun.intensity=3.05;hemi.intensity=2.0;scene.background.set(0x8caabf);scene.fog.color.set(0x8caabf);scene.fog.density=.0017;renderer.toneMappingExposure=1.1;$$('.top-center').forEach(e=>{});toast('A clear morning settles over the city.')}else{sun.intensity=1.15;hemi.intensity=1.0;scene.background.set(0x111c2b);scene.fog.color.set(0x111c2b);scene.fog.density=.0028;renderer.toneMappingExposure=1.14;toast('City lights are coming alive.')}saveGame()}
function setWeather(w){weather=w;$('#weather-label').textContent=w==='rain'?'RAIN · 18°':'CLEAR · 21°';if(w==='rain'){scene.fog.density=.004;scene.fog.color.set(dayMode==='night'?0x19232e:0x768793);toast('Rain is rolling in over the city.')}else{scene.fog.density=dayMode==='night'?.0028:.0017;scene.fog.color.set(dayMode==='night'?0x111c2b:0x8caabf);toast('The skies are clearing up.')}saveGame()}
if(dayMode==='day')setTime('day');if(weather==='rain')setWeather('rain');

// Minimap: crisp street plan, landmarks, people and player heading.
const map=$('#minimap'),ctx=map.getContext('2d');let mapExpanded=false;$('#map-expand').onclick=()=>{mapExpanded=!mapExpanded;map.parentElement.style.width=mapExpanded?'245px':'174px';toast(mapExpanded?'Expanded city map':'Compact city map')};
function drawMap(){const W=map.width,H=map.height;ctx.clearRect(0,0,W,H);ctx.fillStyle='#15212c';ctx.fillRect(0,0,W,H);const scale= W/390;ctx.save();ctx.translate(W/2-player.position.x*scale,H/2-player.position.z*scale);ctx.fillStyle='#26323b';for(let x of roadXs)ctx.fillRect(x*scale-5.5*scale,-230*scale,11*scale,460*scale);for(let z of roadZs)ctx.fillRect(-230*scale,z*scale-5.5*scale,460*scale,11*scale);ctx.fillStyle='#ac9b7b';for(let x of [-125,-75,-25,25,75,125,175])for(let z of [-125,-75,-25,25,75,125,175]){ctx.fillRect(x*scale-5*scale,z*scale-5*scale,10*scale,10*scale)}ctx.fillStyle='#7de3bd';ctx.beginPath();ctx.arc(15*scale,15*scale,4,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d9c080';ctx.beginPath();ctx.arc(82*scale,82*scale,3,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();ctx.translate(W/2,H/2);ctx.rotate(activeCar?activeCar.rotation.y:player.rotation.y);ctx.fillStyle='#f1d18f';ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore();ctx.strokeStyle='rgba(255,255,255,.1)';ctx.strokeRect(1,1,W-2,H-2)}

// Camera and realtime update: foot movement, vehicle steering, traffic, people and day clock.
let last=performance.now(),time=0;const camTarget=new THREE.Vector3(),lookTarget=new THREE.Vector3();
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;time+=dt;
 if(!gamePaused){
  // background ambient city clock moves naturally and persists
  clockMinutes=(clockMinutes+dt*.2)%(24*60);const hour=Math.floor(clockMinutes/60),minute=Math.floor(clockMinutes%60);$('#clock').textContent=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0');
  const forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);
  if(activeCar){let sp=activeCar.userData.speed||0;sp+=forward*dt*(forward>=0?11:8);sp*=Math.pow(.986,dt*60);if(activeCar.userData.handbrake)sp*=.91;sp=THREE.MathUtils.clamp(sp,-7,25);activeCar.userData.speed=sp;activeCar.rotation.y-=side*dt*Math.min(Math.abs(sp)*.035,.72)*(sp<0?-1:1);activeCar.position.x+=Math.sin(activeCar.rotation.y)*sp*dt;activeCar.position.z+=Math.cos(activeCar.rotation.y)*sp*dt;activeCar.userData.wheels.forEach(w=>w.rotation.x+=sp*dt*1.4);player.position.copy(activeCar.position);if(missionStep===2&&player.position.distanceTo(new THREE.Vector3(4,0,-84))<18)advanceMission();
  }else{moveVector.set(0,0,0);if(forward||side){const speed=keys.ShiftLeft||keys.ShiftRight?8:4.5;const angle=cameraYaw;forwardV.set(-Math.sin(angle),0,-Math.cos(angle));rightV.set(Math.cos(angle),0,-Math.sin(angle));moveVector.addScaledVector(forwardV,forward).addScaledVector(rightV,side).normalize().multiplyScalar(speed*dt);player.position.add(moveVector);player.rotation.y=Math.atan2(moveVector.x,moveVector.z)+Math.PI;const p=characterMeshes[0];p.limbs[0].rotation.x=Math.sin(time*11)*.6;p.limbs[1].rotation.x=-Math.sin(time*11)*.6;p.limbs[2].rotation.x=-Math.sin(time*11)*.65;p.limbs[3].rotation.x=Math.sin(time*11)*.65;}else{const p=characterMeshes[0];p.limbs.forEach(l=>l.rotation.x*=.82)}
   player.position.x=THREE.MathUtils.clamp(player.position.x,-190,205);player.position.z=THREE.MathUtils.clamp(player.position.z,-190,210);
  }
  for(let i=0;i<traffic.length;i++){const c=traffic[i];c.position.x+=dt*(i%2?-6:5);if(c.position.x>205)c.position.x=-190;if(c.position.x< -195)c.position.x=200;c.userData.wheels.forEach(w=>w.rotation.x+=dt*2)}
  for(const c of characterMeshes){c.phase+=dt;const moving=c.isPlayer&&!!(forward||side)&&!activeCar;c.human.position.y=moving?Math.abs(Math.sin(c.phase*9))*.07:Math.sin(c.phase*1.7)*.018;c.limbs.slice(0,2).forEach((l,i)=>{if(!moving)l.rotation.x=Math.sin(c.phase*1.1+i)*.035});if(c.talkingUntil>now){c.mouth.scale.y=.7+Math.abs(Math.sin(now*.018))*.8}else c.mouth.scale.y=.22}
  marker.position.y=.13+Math.sin(time*2)*.12;ring.rotation.z=time*.4;
  // Objective destination, with distance-gated progression.
  if(missionStep===2&&player.position.distanceTo(new THREE.Vector3(4,0,-84))<18)advanceMission();
  if(missionStep===2)marker.position.set(4,0,-84);else if(missionStep===3)marker.position.set(-21,0,-28);else marker.position.set(22,0,5);
 }
 // Smooth chase camera; player world orientation and car travel are both respected.
 const focus=activeCar||player;const carMode=!!activeCar;const yaw=cameraYaw+(carMode?activeCar.rotation.y:player.rotation.y+Math.PI);const distance=carMode?10:9.5,height=carMode?4.3:4.1;camTarget.set(focus.position.x+Math.sin(yaw)*distance,focus.position.y+height+cameraPitch*4,focus.position.z+Math.cos(yaw)*distance);camera.position.lerp(camTarget,1-Math.pow(.001,dt));lookTarget.set(focus.position.x,focus.position.y+(carMode?1.1:1.55),focus.position.z);camera.lookAt(lookTarget);
 const near=activeCar?null:nearPerson(),carNear=activeCar?null:nearestCar();let hint='';if(near)hint=`Talk to ${near.data.name}`;else if(activeCar)hint='Step out of vehicle';else if(carNear)hint=`Drive ${carNear.userData.spec.name}`;else if(player.position.distanceTo(new THREE.Vector3(-21,0,-28))<9)hint='Open streaming studio';$('#hint-copy').textContent=hint;$('#interaction-hint').classList.toggle('visible',!!hint&&!$('#dialogue').classList.contains('open'));
 $('#location-name').textContent=player.position.distanceTo(new THREE.Vector3(15,0,15))<35?'KOVAL MANSION':player.position.distanceTo(new THREE.Vector3(82,0,72))<32?'KOVAL MOTOR CLUB':player.position.z<-65&&player.position.x>0?'DOWNTOWN OVERLOOK':player.position.x< -35&&player.position.z<-20?'KOVAL MEDIA DISTRICT':'WEST HAVEN';$('#district-label').textContent=player.position.x>45&&player.position.z<0?'DOWNTOWN':player.position.x< -30?'MEDIA DISTRICT':'WEST HAVEN';
 drawMap();renderer.render(scene,camera);
}
requestAnimationFrame(animate);

// Initial camera, and an intentionally brief build-in so the generated city appears immediately.
camera.position.set(28,6.5,39);camera.lookAt(new THREE.Vector3(18,2.0,24));setTimeout(()=>{$('#loading-screen').style.opacity='0';setTimeout(()=>$('#loading-screen').remove(),550);toast('Welcome home, Tymofii. Find Lily to get started.');},850);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))});

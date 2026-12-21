import { Engine, Scene, Vector3, HemisphericLight, DirectionalLight, FreeCamera, MeshBuilder, StandardMaterial, Color3, Color4, GlowLayer } from '@babylonjs/core';
import HavokPhysics from '@babylonjs/havok';
import { HavokPlugin } from '@babylonjs/core/Physics/v2/Plugins/havokPlugin';
import { PhysicsAggregate, PhysicsShapeType } from '@babylonjs/core/Physics/v2';

const canvas=document.createElement('canvas');canvas.id='renderCanvas';document.querySelector('#game').appendChild(canvas);
const engine=new Engine(canvas,true,{preserveDrawingBuffer:false,stencil:true,antialias:true});
const scene=new Scene(engine);scene.clearColor=new Color4(.035,.055,.09,1);scene.collisionsEnabled=true;scene.gravity=new Vector3(0,-9.81,0);
const camera=new FreeCamera('playerCamera',new Vector3(0,1.7,-9),scene);camera.attachControl(canvas,true);camera.minZ=.08;camera.fov=1.05;camera.angularSensibility=3800;camera.keysUp=[87,38];camera.keysDown=[83,40];camera.keysLeft=[65,37];camera.keysRight=[68,39];camera.speed=.16;camera.checkCollisions=true;camera.applyGravity=true;camera.ellipsoid=new Vector3(.42,.88,.42);camera.ellipsoidOffset=new Vector3(0,.88,0);scene.activeCamera=camera;
const havokInstance=await HavokPhysics();
const havokPlugin=new HavokPlugin(true,havokInstance);
scene.enablePhysics(new Vector3(0,-9.81,0),havokPlugin);
new HemisphericLight('ambient',new Vector3(0,1,0),scene).intensity=.72;
const sun=new DirectionalLight('sun',new Vector3(-.5,-1,.4),scene);sun.position=new Vector3(15,25,-10);sun.intensity=1.25;
const glow=new GlowLayer('spellGlow',scene);glow.intensity=.45;
function mat(name,color,emissive=null){const m=new StandardMaterial(name,scene);m.diffuseColor=Color3.FromHexString(color);if(emissive)m.emissiveColor=Color3.FromHexString(emissive);return m}
const stone=mat('warm limestone','#817b75'),dark=mat('roof slate','#29364b'),gold=mat('ancient gold','#b98b4e'),grass=mat('emerald grass','#344f42'),glowMat=mat('arcane crystal','#5b9edb','#2d8be8'),wood=mat('oak wood','#513d32');
function box(name,pos,size,material){const m=MeshBuilder.CreateBox(name,{width:size[0],height:size[1],depth:size[2]},scene);m.position=new Vector3(...pos);m.material=material;m.checkCollisions=true;return m}
function tower(x,z,h=12){const base=MeshBuilder.CreateCylinder('academy tower',{height:h,diameter:4,tessellation:12},scene);base.position.set(x,h/2,z);base.material=stone;base.checkCollisions=true;const roof=MeshBuilder.CreateCylinder('spire roof',{height:4,diameterTop:0,diameterBottom:4.8,tessellation:12},scene);roof.position.set(x,h+2,z);roof.material=dark;roof.checkCollisions=true;const tip=MeshBuilder.CreateSphere('spire jewel',{diameter:.45},scene);tip.position.set(x,h+4.1,z);tip.material=glowMat}
const ground=MeshBuilder.CreateGround('academy courtyard',{width:90,height:90,subdivisions:2},scene);ground.material=grass;ground.checkCollisions=true;new PhysicsAggregate(ground,PhysicsShapeType.MESH,{mass:0,restitution:0,friction:.9},scene);
box('main hall facade',[0,7,23],[27,14,7],stone);box('grand entrance',[0,3.2,19.35],[5,6.4,.35],wood);box('front stairs',[0,.25,15],[10,.5,5],stone);
tower(-11,20,16);tower(11,20,16);tower(-19,31,11);tower(19,31,11);
for(let x=-8;x<=8;x+=4){const w=MeshBuilder.CreateBox('arched window',{width:1.2,height:3,depth:.18},scene);w.position.set(x,8,19.35);w.material=glowMat}
box('left cloister',[-23,3,2],[8,6,38],stone);box('right cloister',[23,3,2],[8,6,38],stone);
for(let z=-12;z<15;z+=7){for(const x of [-23,23]){const p=MeshBuilder.CreateCylinder('arcade pillar',{height:6,diameter:.8},scene);p.position.set(x,3,z);p.material=gold}}
function tree(x,z){const trunk=MeshBuilder.CreateCylinder('tree trunk',{height:3,diameter:.65},scene);trunk.position.set(x,1.5,z);trunk.material=wood;const crown=MeshBuilder.CreateSphere('tree crown',{diameter:4,segments:5},scene);crown.position.set(x,4,z);crown.material=grass}
for(const p of [[-34,-15],[-30,4],[-34,22],[34,-15],[30,4],[34,22],[-13,-28],[14,-30]])tree(...p);
for(let i=0;i<7;i++){const c=MeshBuilder.CreateSphere('floating rune',{diameter:.35},scene);c.position.set(-5+i*1.7,1.3,-1+Math.sin(i)*1.5);c.material=glowMat}
const dummy=MeshBuilder.CreateBox('training golem body',{width:1.2,height:2.1,depth:.8},scene);dummy.position.set(0,1.05,7);dummy.material=wood;dummy.checkCollisions=true;new PhysicsAggregate(dummy,PhysicsShapeType.BOX,{mass:0,restitution:.05,friction:.8},scene);const head=MeshBuilder.CreateSphere('golem head',{diameter:.8},scene);head.position.set(0,2.55,7);head.material=gold;
const fireMat=mat('fire core','#ff9b35','#ff5a16');let mana=100;
function cast(){if(mana<15)return;mana-=15;document.querySelector('#mana').style.width=mana+'%';const dir=camera.getForwardRay(1).direction;const orb=MeshBuilder.CreateSphere('firebolt',{diameter:.38},scene);orb.position=camera.position.add(dir.scale(1.1));orb.material=fireMat;const start=performance.now();const tick=scene.onBeforeRenderObservable.add(()=>{const dt=engine.getDeltaTime()/1000;orb.position.addInPlace(dir.scale(24*dt));if(Vector3.Distance(orb.position,dummy.position)<1.4){dummy.scaling.y=.75;setTimeout(()=>dummy.scaling.y=1,350);scene.onBeforeRenderObservable.remove(tick);orb.dispose()}if(performance.now()-start>1800){scene.onBeforeRenderObservable.remove(tick);orb.dispose()}});setTimeout(()=>{mana=Math.min(100,mana+15);document.querySelector('#mana').style.width=mana+'%'},900)}
document.querySelector('#cast').addEventListener('pointerdown',e=>{e.preventDefault();cast()});window.addEventListener('keydown',e=>{if(e.code==='Space')cast()});
const stick=document.querySelector('#stick'),knob=document.querySelector('#knob');let stickId=null,origin=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;origin={x:e.clientX,y:e.clientY};stick.setPointerCapture(stickId)});
stick.addEventListener('pointermove',e=>{if(e.pointerId!==stickId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;const len=Math.hypot(dx,dy),s=Math.min(30,len)/(len||1);knob.style.transform='translate('+dx*s+'px,'+dy*s+'px)';const forward=camera.getDirection(Vector3.Forward());const right=camera.getDirection(Vector3.Right());const move=forward.scale(-dy*s*.006).add(right.scale(dx*s*.006));move.y=0;camera.moveWithCollisions(move)});
const reset=()=>{stickId=null;knob.style.transform=''};stick.addEventListener('pointerup',reset);stick.addEventListener('pointercancel',reset);
let lookId=null,last=null;canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&e.clientX>innerWidth*.35){lookId=e.pointerId;last={x:e.clientX,y:e.clientY};canvas.setPointerCapture(lookId)}});canvas.addEventListener('pointermove',e=>{if(e.pointerId!==lookId||!last)return;camera.rotation.y+=(e.clientX-last.x)*.004;camera.rotation.x=Math.max(-1.25,Math.min(1.25,camera.rotation.x+(e.clientY-last.y)*.003));last={x:e.clientX,y:e.clientY}});canvas.addEventListener('pointerup',()=>{lookId=null;last=null});
engine.runRenderLoop(()=>scene.render());window.addEventListener('resize',()=>engine.resize());

import * as THREE from 'three';
const canvas=document.querySelector('#world');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9bc9df);scene.fog=new THREE.Fog(0x9bc9df,48,135);
const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,180);
scene.add(new THREE.HemisphereLight(0xe5f3ff,0x526344,1.65));
const sun=new THREE.DirectionalLight(0xffedcf,3.0);sun.position.set(-18,28,14);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=28;sun.shadow.camera.bottom=-28;sun.shadow.bias=-0.00025;scene.add(sun);
const mat=(c,r=.8)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const green=mat(0x62b94c),dark=mat(0x328347),wood=mat(0xa85d2a),gold=mat(0xffcf3f),white=mat(0xf7f4e9),skin=mat(0xd99b70);
const obstacles=[],powers=[],coins=[];
// Terreno amplo com textura procedural de grama, sem depender de imagens externas
function makeGroundTexture(base,seed,count){const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);let n=seed;for(let i=0;i<count;i++){n=(n*1664525+1013904223)>>>0;let x=n%256;n=(n*1664525+1013904223)>>>0;let y=n%256;n=(n*1664525+1013904223)>>>0;let a=.035+(n%100)/1000;ctx.fillStyle='rgba(20,55,18,'+a+')';ctx.fillRect(x,y,1+(n%3),1+(n%3));}const tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.colorSpace=THREE.SRGBColorSpace;return tex}
const grassTex=makeGroundTexture('#65964b',927,2600);grassTex.repeat.set(7,18);
const groundMat=new THREE.MeshStandardMaterial({map:grassTex,color:0xffffff,roughness:1});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(54,180),groundMat);floor.rotation.x=-Math.PI/2;floor.position.set(0,-.08,-65);floor.receiveShadow=true;scene.add(floor);
const trailTex=makeGroundTexture('#8d805b',311,1900);trailTex.repeat.set(2,19);
const trail=new THREE.Mesh(new THREE.PlaneGeometry(11.5,150),new THREE.MeshStandardMaterial({map:trailTex,color:0xffffff,roughness:1}));trail.rotation.x=-Math.PI/2;trail.position.set(0,-.035,-65);trail.receiveShadow=true;scene.add(trail);
// Faixas de vegetação nas bordas da trilha
for(let s of [-1,1]){let verge=new THREE.Mesh(new THREE.PlaneGeometry(.45,116),mat(0x477c3c));verge.rotation.x=-Math.PI/2;verge.position.set(s*5.85,-.025,-65);scene.add(verge)}
// Árvores com troncos, galhos e copas em camadas
for(let i=0;i<30;i++){let z=10-i*3.75;for(let s of [-1,1]){let x=s*(10+Math.random()*5),h=2.1+Math.random()*1.1;let tr=new THREE.Mesh(new THREE.CylinderGeometry(.13,.27,h,9),wood);tr.position.set(x,h/2-.02,z);tr.castShadow=true;tr.receiveShadow=true;scene.add(tr);for(let b=0;b<2;b++){let branch=new THREE.Mesh(new THREE.CylinderGeometry(.055,.1,.9,7),wood);branch.position.set(x+(b?-.38:.38),h*.68,z);branch.rotation.z=b?-.65:.65;branch.rotation.x=.25;scene.add(branch)}for(let layer=0;layer<3;layer++){let crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05-layer*.12,2),layer===1?dark:green);crown.position.set(x+(layer-1)*.16,h+layer*.55,z);crown.scale.set(1.15,.9,1.05);crown.castShadow=true;crown.receiveShadow=true;scene.add(crown)}}}
// Arbustos, pedras e pequenos tufos para quebrar a repetição do cenário
for(let i=0;i<58;i++){let s=i%2?1:-1,x=s*(7+Math.random()*8),z=7-Math.random()*112;if(i%3===0){let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.35,0),mat(0x77796f));rock.position.set(x,.18,z);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;scene.add(rock)}else{let bush=new THREE.Group();for(let j=0;j<4;j++){let leaf=new THREE.Mesh(new THREE.IcosahedronGeometry(.38+Math.random()*.2,1),j%2?dark:green);leaf.position.set((Math.random()-.5)*.65,.35+Math.random()*.25,(Math.random()-.5)*.55);leaf.castShadow=true;bush.add(leaf)}bush.position.set(x,0,z);scene.add(bush)}}
// Morros suaves no horizonte
for(let s of [-1,1])for(let i=0;i<4;i++){let hill=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat(i%2?0x668d69:0x789b78));hill.scale.set(13+i*2,4+i*.8,9);hill.position.set(s*(24+i*4),-1.2,-78-i*16);scene.add(hill)}
function obstacle(x,z,crate=false){let m;if(crate){m=new THREE.Group();let b=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.35,1.35),mat(0x81502e,.55));b.castShadow=true;m.add(b);const rivetMat=mat(0xf4b942,.4);for(const sx of [-1,1])for(const sy of [-1,1]){const rivet=new THREE.Mesh(new THREE.SphereGeometry(.075,8,8),rivetMat);rivet.position.set(sx*.57,sy*.57,.69);m.add(rivet)}for(let a of [-1,1]){let bar=new THREE.Mesh(new THREE.BoxGeometry(1.45,.12,.12),gold);bar.position.set(0,a*.34,.69);bar.rotation.z=a*.78;m.add(bar)}m.position.set(x,.72,z)}else{m=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.3,1.3),wood);m.position.set(x,.65,z)}scene.add(m);obstacles.push({mesh:m,half:new THREE.Vector3(.8,.8,.8),crate,alive:true})}
for(let i=0;i<8;i++){obstacle(-3.5,-8-i*10);obstacle(3.5,-13-i*10,true)}
const hazards=[];
function makeHazard(x,z,kind){
 const g=new THREE.Group(),metal=mat(0x354454,.42),danger=mat(0xff4a35,.35);
 if(kind==='spikes'){
  const base=new THREE.Mesh(new THREE.BoxGeometry(2.2,.2,1.15),metal);base.position.y=.12;g.add(base);
  for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.23,.85,6),mat(0xc7d5df,.3));spike.position.set(-.85+i*.425,.62,0);spike.castShadow=true;g.add(spike)}
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.25,.07,1.2),danger);stripe.position.y=.25;g.add(stripe);
 }else if(kind==='gate'){
  for(const sx of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.3,2.7,.38),metal);post.position.set(sx*1.18,1.35,0);post.castShadow=true;g.add(post)}
  const bar=new THREE.Mesh(new THREE.BoxGeometry(2.8,.4,.5),mat(0xffb52e,.4));bar.position.y=1.65;g.add(bar);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),danger);lamp.position.set(0,2.12,0);g.add(lamp);
 }else{
  const drum=new THREE.Mesh(new THREE.CylinderGeometry(.58,.58,1.5,12),mat(0xd8492e,.4));drum.rotation.z=Math.PI/2;drum.position.y=.8;drum.castShadow=true;g.add(drum);
  for(let i=0;i<4;i++){const band=new THREE.Mesh(new THREE.TorusGeometry(.59,.07,6,16),gold);band.rotation.y=Math.PI/2;band.position.x=-.48+i*.32;g.add(band)}
 }
 g.position.set(x,0,z);scene.add(g);hazards.push({mesh:g,x,z,r:kind==='gate'?1.55:1.35,kind,hit:false});
}
for(const z of [-28,-57,-88,-111])makeHazard(0,z,'spikes');
for(const z of [-155,-185,-218,-240])makeHazard(z%2?2.25:-2.25,z,'gate');
for(const z of [-285,-315,-345,-370])makeHazard(z%2?0:2.2,z,'roller');

function power(x,z,type,color){let g=new THREE.Group(),cube=new THREE.Mesh(new THREE.BoxGeometry(1.35,1.35,1.35),mat(color,.4));cube.castShadow=true;g.add(cube);let mark=new THREE.Mesh(new THREE.BoxGeometry(.55,.55,.12),white);mark.position.z=.69;g.add(mark);g.position.set(x,2.1,z);scene.add(g);powers.push({mesh:g,type,used:false})}
power(-3,-20,'VELOCIDADE',0x25baff);power(3,-42,'FORÇA',0xff6848);power(0,-63,'MALABARISMO',0xb56aff);power(-3,-82,'SUPER CHUTE',0xffc42e);
for(let i=0;i<18;i++){let c=new THREE.Mesh(new THREE.TorusGeometry(.3,.11,8,16),gold);c.position.set(i%2?2.5:-2.5,1.35,-5-i*5);c.rotation.y=Math.PI/2;scene.add(c);coins.push(c)}
const goal=new THREE.Group();for(let x of [-4,4]){let p=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,4,10),white);p.position.set(x,2,-96);goal.add(p)}let cross=new THREE.Mesh(new THREE.BoxGeometry(8.2,.2,.2),gold);cross.position.set(0,4,-96);goal.add(cross);scene.add(goal);
// Novas regiões: deserto dourado e montanhas geladas, cada uma com seu próprio trecho de pista
function makeStageArch(z,color){const g=new THREE.Group();for(const x of [-4,4]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,4,10),mat(color));p.position.set(x,2,z);p.castShadow=true;g.add(p)}const bar=new THREE.Mesh(new THREE.BoxGeometry(8.3,.22,.22),mat(color));bar.position.set(0,4,z);g.add(bar);scene.add(g);return g}
const stageGoals=[goal,makeStageArch(-256,0xf2b84b),makeStageArch(-386,0x9bd7ed)];
function addStageTerrain(z,groundColor,pathColor,seed){const gtex=makeGroundTexture(groundColor,seed,2300);gtex.repeat.set(7,15);const ptex=makeGroundTexture(pathColor,seed+31,1800);ptex.repeat.set(2,15);const floor2=new THREE.Mesh(new THREE.PlaneGeometry(54,152),new THREE.MeshStandardMaterial({map:gtex,roughness:1}));floor2.rotation.x=-Math.PI/2;floor2.position.set(0,-.08,z);floor2.receiveShadow=true;scene.add(floor2);const road=new THREE.Mesh(new THREE.PlaneGeometry(11.5,148),new THREE.MeshStandardMaterial({map:ptex,roughness:1}));road.rotation.x=-Math.PI/2;road.position.set(0,-.035,z);road.receiveShadow=true;scene.add(road)}
addStageTerrain(-190,'#c6a66d','#8b6844',551);
addStageTerrain(-320,'#d8e6ed','#8fa8b5',771);
// Cactos e formações rochosas no deserto
for(let i=0;i<18;i++){const s=i%2?1:-1,x=s*(8+Math.random()*5),z=-135-Math.random()*96;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.65+Math.random()*.8,1),mat(0xa98555));rock.position.set(x,.35,z);rock.castShadow=true;scene.add(rock);if(i%2===0){const cactus=new THREE.Group();const stem=new THREE.Mesh(new THREE.CylinderGeometry(.18,.22,1.8,8),mat(0x4f8c50));stem.position.y=.9;cactus.add(stem);const arm=new THREE.Mesh(new THREE.CylinderGeometry(.12,.14,.75,8),mat(0x4f8c50));arm.position.set(.28,.9,0);arm.rotation.z=-.9;cactus.add(arm);cactus.position.set(x+.8,0,z-1);scene.add(cactus)}}
// Pinheiros e rochas de gelo nas montanhas
for(let i=0;i<24;i++){const s=i%2?1:-1,x=s*(8+Math.random()*6),z=-265-Math.random()*96;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.1,.18,1.5,7),mat(0x65452f));trunk.position.set(x,.75,z);scene.add(trunk);for(let k=0;k<3;k++){const crown=new THREE.Mesh(new THREE.ConeGeometry(.8-k*.13,1.35,8),mat(0x397d78));crown.position.set(x,1.35+k*.55,z);crown.castShadow=true;scene.add(crown)}const ice=new THREE.Mesh(new THREE.DodecahedronGeometry(.35+Math.random()*.35,0),mat(0xc5e3ed));ice.position.set(x+s*.8,.25,z-1);scene.add(ice)}
// Obstáculos, poderes e moedas exclusivos de cada nova fase
for(let i=0;i<8;i++){const z=-138-i*11;obstacle(i%2?3.5:-3.5,z,i%2===0);obstacle(i%2?-3.5:3.5,z-4,true)}
power(-3,-150,'VELOCIDADE',0x25baff);power(3,-180,'FORÇA',0xff6848);power(0,-215,'SUPER CHUTE',0xffc42e);
power(3,-280,'MALABARISMO',0xb56aff);power(-3,-320,'VELOCIDADE',0x25baff);power(0,-355,'SUPER CHUTE',0xffc42e);
for(let i=0;i<40;i++){const stage=i<20?1:2,j=i%20,z=stage===1?-135-j*5:-265-j*5,c=new THREE.Mesh(new THREE.TorusGeometry(.3,.11,8,16),gold);c.position.set(j%2?2.5:-2.5,1.35,z);c.rotation.y=Math.PI/2;scene.add(c);coins.push(c)}
const player=new THREE.Group();scene.add(player);player.position.set(0,0,7);
function sphere(parent,r,material,pos){let m=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),material);m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const jersey=mat(0xf7f7f2,.62),navy=mat(0x172535,.7),red=mat(0xd52b35,.55),shoeMat=mat(0x20252b,.5),sockMat=mat(0xe9edf0,.8),hairMat=mat(0x30231d,.9),eyeMat=mat(0x171717,.35);
// Tronco anatômico: ombros largos, cintura mais estreita e peito com volume
const torsoProfile=[new THREE.Vector2(.24,-.57),new THREE.Vector2(.31,-.49),new THREE.Vector2(.34,-.25),new THREE.Vector2(.39,.12),new THREE.Vector2(.48,.43),new THREE.Vector2(.43,.55),new THREE.Vector2(.29,.59),new THREE.Vector2(0,.59)];
const torso=new THREE.Mesh(new THREE.LatheGeometry(torsoProfile,24),jersey);torso.position.y=1.48;torso.castShadow=true;torso.receiveShadow=true;player.add(torso);
for(const s of [-1,1]){const shoulder=sphere(player,.235,jersey,[s*.43,1.79,0]);shoulder.scale.set(.9,.82,.9);}
// Camisa com faixas esportivas frontais e laterais
for(const x of [-.16,.16]){let stripe=new THREE.Mesh(new THREE.BoxGeometry(.085,.88,.035),x<0?red:navy);stripe.position.set(x,1.48,-.405);player.add(stripe)}
let collar=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,8,20),navy);collar.position.set(0,1.91,0);collar.rotation.x=Math.PI/2;player.add(collar);
let neck=new THREE.Mesh(new THREE.CylinderGeometry(.13,.15,.22,12),skin);neck.position.y=2.02;player.add(neck);
const head=sphere(player,.34,skin,[0,2.37,0]);head.scale.set(.91,1.08,.91);
// Cabelo modelado como uma cobertura arredondada, com franja e costeletas
let hair=sphere(player,.355,hairMat,[0,2.57,.025]);hair.scale.set(1,.58,1.02);
const fringe=new THREE.Mesh(new THREE.SphereGeometry(.22,16,12),hairMat);fringe.position.set(0,2.57,-.285);fringe.scale.set(1,.48,.42);player.add(fringe);
for(const s of [-1,1]){
 sphere(player,.075,skin,[s*.315,2.35,0]);
 sphere(player,.067,white,[s*.125,2.405,-.292]);
 sphere(player,.031,eyeMat,[s*.125,2.405,-.35]);
 const brow=new THREE.Mesh(new THREE.BoxGeometry(.115,.027,.035),hairMat);brow.position.set(s*.125,2.49,-.31);brow.rotation.z=s*-.12;player.add(brow);
}
let nose=new THREE.Mesh(new THREE.SphereGeometry(.058,14,12),skin);nose.position.set(0,2.32,-.355);nose.scale.set(.78,1,.78);player.add(nose);
const mouth=new THREE.Mesh(new THREE.BoxGeometry(.115,.018,.025),mat(0x713e37));mouth.position.set(0,2.215,-.329);player.add(mouth);
const chin=sphere(player,.105,skin,[0,2.205,-.23]);chin.scale.set(1,.48,.65);
const shorts=new THREE.Mesh(new THREE.BoxGeometry(.72,.38,.5),navy);shorts.position.y=.91;shorts.castShadow=true;player.add(shorts);
const legs=[],arms=[];
for(let s of [-1,1]){
 const hip=new THREE.Group();hip.position.set(s*.22,.82,0);player.add(hip);
 let thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.155,.36,5,12),navy);thigh.position.y=-.22;thigh.castShadow=true;hip.add(thigh);
 let shin=new THREE.Mesh(new THREE.CapsuleGeometry(.115,.32,5,12),sockMat);shin.position.y=-.55;shin.castShadow=true;hip.add(shin);
 let shoe=new THREE.Mesh(new THREE.BoxGeometry(.27,.15,.43),shoeMat);shoe.position.set(0,-.77,-.09);shoe.castShadow=true;hip.add(shoe);
 let sole=new THREE.Mesh(new THREE.BoxGeometry(.275,.035,.44),red);sole.position.set(0,-.84,-.09);hip.add(sole);
 legs.push(hip);
 const armPivot=new THREE.Group();armPivot.position.set(s*.48,1.78,0);player.add(armPivot);
 let upper=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.34,5,12),jersey);upper.position.y=-.22;upper.rotation.z=s*.13;upper.castShadow=true;armPivot.add(upper);
 let fore=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.31,5,12),skin);fore.position.set(s*.035,-.58,-.015);fore.rotation.z=-s*.08;armPivot.add(fore);
 sphere(armPivot,.11,skin,[s*.035,-.79,-.015]);
 arms.push(armPivot);
}
const ball=new THREE.Group(),ballCore=new THREE.Mesh(new THREE.SphereGeometry(.38,24,18),white);ballCore.castShadow=true;ball.add(ballCore);for(let i=0;i<5;i++){let patch=new THREE.Mesh(new THREE.CircleGeometry(.105,5),mat(0x17232d));patch.position.set(Math.sin(i*1.256)*.365,Math.cos(i*1.256)*.365,.02);ball.add(patch)}scene.add(ball);
let free=false,returning=false,kickAge=0,bv=new THREE.Vector3(),velocity=new THREE.Vector3(),vy=0,onGround=true,kickCD=0,score=0,coinCount=0,lives=3,invulnerable=0,powerType='',powerTime=0,state='menu',stageIndex=0;
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='KeyE'||e.code==='Enter')kick();if(e.code==='Escape')pause()});addEventListener('keyup',e=>keys[e.code]=false);
const input={x:0,y:0},joy=document.querySelector('#joy'),knob=document.querySelector('#knob');let pointer=null;
joy.addEventListener('pointerdown',e=>{pointer=e.pointerId;joy.setPointerCapture(pointer);moveJoy(e)});joy.addEventListener('pointermove',e=>{if(pointer===e.pointerId)moveJoy(e)});function moveJoy(e){let r=joy.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2,k=Math.min(1,34/(Math.hypot(dx,dy)||1));input.x=dx*k/34;input.y=dy*k/34;knob.style.transform='translate('+dx*k+'px,'+dy*k+'px)'}function resetJoy(){pointer=null;input.x=input.y=0;knob.style.transform='translate(0,0)'}joy.addEventListener('pointerup',resetJoy);joy.addEventListener('pointercancel',resetJoy);
document.querySelector('#jump').onpointerdown=jump;document.querySelector('#kick').onpointerdown=kick;
function toast(s){let el=document.querySelector('#toast');el.textContent=s;el.classList.remove('hidden');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.add('hidden'),1300)}
function jump(){if(state==='play'&&onGround){vy=8.4;onGround=false}}
function kick(){if(state!=='play'||kickCD>0)return;kickCD=.5;free=true;returning=false;kickAge=0;let f=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);ball.position.copy(player.position).add(new THREE.Vector3(0,1,0)).add(f.clone().multiplyScalar(1.25));bv.copy(f).multiplyScalar(powerType==='SUPER CHUTE'?24:powerType==='FORÇA'?19:14);bv.y=3.4;toast(powerType==='SUPER CHUTE'?'SUPER CHUTE! 💥':'CHUTE!')}
function pause(){if(state==='play'){state='pause';document.querySelector('#pause').classList.remove('hidden')}else if(state==='pause'){state='play';document.querySelector('#pause').classList.add('hidden')}}
document.querySelector('#pauseBtn').onclick=pause;document.querySelector('#resume').onclick=pause;document.querySelector('#restart').onclick=()=>location.reload();document.querySelector('#again').onclick=()=>location.reload();document.querySelector('#gameOverRestart').onclick=()=>location.reload();
document.querySelector('#nextStage').onclick=()=>{if(stageIndex<2){stageIndex++;player.position.set(0,0,7-stageIndex*130);velocity.set(0,0,0);vy=0;free=false;returning=false;ball.position.set(.5,.38,-.85+player.position.z);document.querySelector('#finish').classList.add('hidden');state='play';hud();}};
document.querySelector('#play').onclick=()=>{state='play';document.querySelector('#start').classList.add('hidden');document.querySelector('#hud').classList.remove('hidden');document.querySelector('#pauseBtn').classList.remove('hidden');if(matchMedia('(pointer:coarse)').matches)document.querySelector('#mobile').classList.remove('hidden')};
function hud(){document.querySelector('#lives').textContent=lives;document.querySelector('#coins').textContent=coinCount;document.querySelector('#score').textContent=score;document.querySelector('#power').textContent=powerType?powerType+' '+Math.ceil(powerTime)+'s':'SEM PODER';document.querySelector('#level').textContent=['MUNDO 1 · REINO VERDE','MUNDO 2 · DESERTO DOURADO','MUNDO 3 · MONTANHAS GELADAS'][stageIndex]}
function hitObstacles(){for(let o of obstacles){if(!o.alive)continue;let m=o.mesh;if(Math.abs(ball.position.x-m.position.x)<o.half.x+.38&&Math.abs(ball.position.z-m.position.z)<o.half.z+.38&&ball.position.y<m.position.y+1.25&&ball.position.y>m.position.y-.85){o.alive=false;scene.remove(m);score+=100;toast('💥 OBSTÁCULO DESTRUÍDO!');}}}
function update(dt,t){if(state!=='play')return;let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-input.y,s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+input.x,dir=new THREE.Vector3(s,0,-f);if(dir.lengthSq()>1)dir.normalize();let speed=powerType==='VELOCIDADE'?11.5:7.2;velocity.x=THREE.MathUtils.damp(velocity.x,dir.x*speed,9,dt);velocity.z=THREE.MathUtils.damp(velocity.z,dir.z*speed,9,dt);const oldX=player.position.x,oldZ=player.position.z;player.position.x=THREE.MathUtils.clamp(player.position.x+velocity.x*dt,-5.3,5.3);player.position.z=THREE.MathUtils.clamp(player.position.z+velocity.z*dt,-387,10);for(const h of hazards){if(!h.hit&&invulnerable<=0&&Math.abs(player.position.z-h.z)<1.35&&Math.abs(player.position.x-h.x)<h.r+.45){h.hit=true;lives--;invulnerable=1.8;player.position.set(0,0,7-stageIndex*130);velocity.set(0,0,0);free=false;returning=false;ball.position.set(.5,.38,player.position.z-.85);toast('💔 VOCÊ PERDEU UMA VIDA!');hud();if(lives<=0){state='gameover';document.querySelector('#gameOver').classList.remove('hidden')}break}else if(!h.hit&&Math.abs(player.position.z-h.z)<1.35&&Math.abs(player.position.x-h.x)<h.r+.45){player.position.x=oldX;player.position.z=oldZ;velocity.x=0;velocity.z=0;break}}if(dir.lengthSq()>.02){player.rotation.y=Math.atan2(-dir.x,-dir.z);legs.forEach((l,i)=>l.rotation.x=Math.sin(t*12+i*Math.PI)*.62);arms.forEach((a,i)=>a.rotation.x=Math.sin(t*12+i*Math.PI)*.42)}else{legs.forEach(l=>l.rotation.x=THREE.MathUtils.damp(l.rotation.x,0,8,dt));arms.forEach(a=>a.rotation.x=THREE.MathUtils.damp(a.rotation.x,0,8,dt));}
vy-=22*dt;player.position.y+=vy*dt;if(player.position.y<=0){player.position.y=0;vy=0;onGround=true}
if(free){kickAge+=dt;if(!returning&&kickAge>1.25)returning=true;if(returning){let footTarget=player.position.clone().add(new THREE.Vector3(.38,.34,-.82).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y));let toFoot=footTarget.sub(ball.position);let d=toFoot.length();if(d<.72){free=false;returning=false;bv.set(0,0,0);ball.position.copy(player.position).add(new THREE.Vector3(.38,.34,-.82).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y));}else{toFoot.normalize();bv.lerp(toFoot.multiplyScalar(18),Math.min(1,dt*7));ball.position.addScaledVector(bv,dt);ball.rotation.x+=bv.z*dt*1.8;}}else{bv.y-=12*dt;ball.position.addScaledVector(bv,dt);ball.rotation.x+=bv.z*dt*1.8;hitObstacles();if(ball.position.y<.38){ball.position.y=.38;bv.y=Math.abs(bv.y)*.45;if(Math.abs(bv.y)<1.2)bv.y=0}}}else{let off=new THREE.Vector3(.52,.38,-.85).applyAxisAngle(new THREE.Vector3(0,1,0),player.rotation.y);ball.position.copy(player.position).add(off);ball.position.y+=Math.abs(Math.sin(t*12))*.08;if(powerType==='MALABARISMO'){ball.position.y+=Math.abs(Math.sin(t*10))*.32;ball.rotation.x+=dt*9}}
kickCD=Math.max(0,kickCD-dt);if(powerTime>0){powerTime-=dt;if(powerTime<=0){powerType='';hud()}}
for(let p of powers){p.mesh.rotation.y+=dt*1.4;p.mesh.position.y=2.1+Math.sin(t*2)*.15;if(!p.used&&ball.position.distanceTo(p.mesh.position)<1.3){p.used=true;scene.remove(p.mesh);powerType=p.type;powerTime=10;score+=250;toast('PODER: '+powerType);hud()}}
for(let c of coins){if(c.visible){c.rotation.y+=dt*2;if(c.position.distanceTo(player.position)<1.15){c.visible=false;coinCount++;score+=50;hud()}}}
if(invulnerable>0)invulnerable-=dt;for(const h of hazards){h.mesh.rotation.y+=dt*.35;if(invulnerable<=0&&!h.hit&&Math.abs(player.position.z-h.z)<1.05&&Math.abs(player.position.x-h.x)<h.r){h.hit=true;lives--;invulnerable=1.8;player.position.set(0,0,7-stageIndex*130);velocity.set(0,0,0);free=false;returning=false;ball.position.set(.5,.38,player.position.z-.85);toast('💔 VOCÊ PERDEU UMA VIDA!');hud();if(lives<=0){state='gameover';document.querySelector('#gameOver').classList.remove('hidden')}break}}if(player.position.z<-(stageIndex*130+124)){state='finish';document.querySelector('#finishTitle').textContent=stageIndex===2?'CAMPEÃO! 🏆':'FASE CONCLUÍDA! 🏆';document.querySelector('#finishText').textContent=['Você venceu o Reino Verde! Prepare-se para o Deserto Dourado.','Você atravessou o Deserto Dourado! As Montanhas Geladas esperam por você.','Você conquistou as três regiões! Você é o campeão!'][stageIndex];document.querySelector('#nextStage').classList.toggle('hidden',stageIndex===2);document.querySelector('#again').textContent=stageIndex===2?'JOGAR NOVAMENTE':'RECOMEÇAR';document.querySelector('#finish').classList.remove('hidden')}
let target=new THREE.Vector3(player.position.x*.35,player.position.y+5.2,player.position.z+9.5);camera.position.lerp(target,1-Math.exp(-5*dt));camera.lookAt(player.position.x,player.position.y+1.1,player.position.z-5)}
let last=performance.now();function loop(now){requestAnimationFrame(loop);let dt=Math.min((now-last)/1000,.033);last=now;update(dt,now/1000);renderer.render(scene,camera)}requestAnimationFrame(loop);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))}addEventListener('resize',resize);camera.position.set(0,5,17);camera.lookAt(0,1,-2);hud();
import * as T from 'three'
const $=s=>document.querySelector(s), V=T.Vector3, TAU=2*Math.PI
const canvas=$('#scene'), scene=new T.Scene(), camera=new T.PerspectiveCamera(62,1,.1,600)
report(8,'Starting graphics')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
function resize(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))
 renderer.setSize(innerWidth,innerHeight,false)
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix()
}
resize()
addEventListener('resize',resize)
const fog=scene.fog=new T.FogExp2(0xff9981,.008)
const light=new T.DirectionalLight(0xffdbad,2.4)
light.position.set(-50,38,-24)
scene.add(light,new T.HemisphereLight(0xffedfe,0x905b93,1.7))
const box=new T.BoxGeometry(), basic=color=>new T.MeshBasicMaterial({color})
function mesh(parent,geometry,material,x,y,z){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,y,z);parent.add(m);return m
}
function block(parent,color,x,y,z,w,h,d){
 const m=mesh(parent,box,basic(color),x,y,z)
 m.scale.set(w,h,d);return m
}
let seed=8345
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const buildings=[], roofs=[], step=24, half=8
const course=[[0,-2,14],[1,-4,23],[-1,-6,32],[0,-8,44],[2,-10,58]]
function windows(){
 const c=document.createElement('canvas');c.width=256;c.height=512
 const g=c.getContext('2d')
 g.fillStyle='#ded2e0';g.fillRect(0,0,256,512)
 for(let x=4;x<256;x+=32)for(let y=6;y<512;y+=32){
  g.fillStyle=rand()<.23?'#ffcf87':'#635682';g.fillRect(x,y,23,20)
  g.fillStyle='#392f56';g.fillRect(x,y,23,3);g.fillRect(x+10,y,2,20)
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
const facade=new T.MeshLambertMaterial({map:windows()}), white=new T.MeshLambertMaterial()
const colors=[0x957597,0xad798c,0x856893,0x656593,0xd08c89]
function city(){
 const props=[]
 for(let i=-11;i<=11;i++)for(let j=-14;j<=10;j++){
  const h=course.find(([a,b])=>a===i&&b===j)?.[2]??(i===0&&j===0?10:Math.abs(i)<2&&Math.abs(j)<3?4+rand()*6:3+rand()**2*40)
  const x=i*step,z=j*step
  buildings.push([x,(h-26)/2,z,16,h+26,16,colors[Math.floor(rand()*5)]])
  roofs.push([x,h-.15,z,16.1,.3,16.1,0x584766])
  for(const side of [-1,1]){
   props.push([x+side*7.94,h+.035,z,.13,.07,16,0xffbb8b],[x,h+.035,z+side*7.94,16,.07,.13,0xffbb8b])
  }
  if(rand()<.6){
   props.push([x-6,h+.6,z-6,2.6,1.2,2,0x574968],[x-6,h+1.25,z-6,2.8,.12,2.2,0xb78891])
   if(rand()<.4)props.push([x-6,h+4,z-6,.1,7,.1,0x473753],[x-6,h+7.5,z-6,.26,.3,.26,0xff6644])
  }
 }
 function batch(rows,mat){
  const b=new T.InstancedMesh(box,mat,rows.length),o=new T.Object3D()
  rows.forEach(([x,y,z,w,h,d,c],i)=>{
   o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix()
   b.setMatrixAt(i,o.matrix);b.setColorAt(i,new T.Color(c))
  })
  scene.add(b);return b
 }
 batch(buildings,facade);batch(roofs,white);batch(props,white)
 block(scene,0x302946,0,-25,-48,800,1,800)
}
const hero=new T.Group();scene.add(hero)
block(hero,0x221e40,0,1,0,.62,.78,.39)
mesh(hero,new T.SphereGeometry(.33,16,12),basic(0x211938),0,1.62,0)
block(hero,0xff583e,0,1.36,0,.64,.16,.51)
const scarf=block(hero,0xff563d,0,1.32,.61,.25,.085,1.1)
const limbs=[]
for(const s of [-1,1]){
 const leg=new T.Group(),arm=new T.Group()
 hero.add(leg,arm);leg.position.set(.17*s,.72,0);arm.position.set(.39*s,1.27,0)
 block(leg,0x242044,0,-.32,0,.24,.69,.26)
 block(leg,0xffd58e,0,-.66,-.04,.25,.12,.35)
 block(arm,0x302447,0,-.3,0,.19,.73,.23)
 limbs.push({leg,arm,s})
}
const shadow=mesh(scene,new T.CircleGeometry(.62,24),new T.MeshBasicMaterial({color:0x21182f,transparent:true,opacity:.48}),0,0,0)
shadow.rotation.x=-Math.PI/2
const line=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),basic(0xfff3ca))
line.frustumCulled=false;scene.add(line)
const ring=mesh(scene,new T.TorusGeometry(3,.16,8,48),basic(0xffe989),0,0,0)
const p=hero.position,v=new V(),anchor=new V(),keys={},stick={x:0,y:0}
let yaw=0,pitch=.12,zoom=7,ground=true,attached=false,length=0,phase=0
let mode=false,index=0,elapsed=0,finished=false,night=false,paint=true,sound=false,audio
const dialog=$('dialog'),hint=$('#hint'),meter=$('#meter')
function beep(freq){
 if(!sound)return
 const o=audio.createOscillator(),g=audio.createGain()
 o.frequency.value=freq;g.gain.value=.09;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.2)
}
function marker(){
 const [x,z,h]=course[index]
 ring.position.set(x*step,h+3,z*step)
 ring.visible=mode&&!finished
}
function reset(challenge){
 mode=challenge;index=elapsed=yaw=0;pitch=.12;finished=attached=false;ground=true
 p.set(0,10,3);v.set(0,0,0);hero.rotation.y=0
 $('#place').textContent=mode?'SUMMIT':'STUDIO'
 hint.textContent='';marker()
}
function sky(){
 canvas.style.background=night?'radial-gradient(circle at 62% 14%,#fff5cb 0 4vmin,transparent 4.1vmin),linear-gradient(#141735,#66477a 48%,#e58693)':'radial-gradient(circle at 62% 14%,#fff6b0 0 9vmin,#ffbb7777 9.2vmin,transparent 28vmin),linear-gradient(#735489,#ff8678 31%,#ffca86 53%,#e58a89)'
 fog.color.set(night?0x604978:0xffa182);light.intensity=night?.45:2.4
}
function pause(){
 if(dialog.open){dialog.close();return}
 for(const k in keys)keys[k]=false
 dialog.showModal()
}
const actions={
 Escape:['Resume',pause],KeyR:['Studio',()=>reset(false)],KeyV:['Summit',()=>reset(true)],
 KeyT:['Challenge',()=>reset(true)],KeyM:['Sound',()=>{audio??=new AudioContext();audio.resume();sound=!sound;beep(600)}],
 KeyN:['Time',()=>{night=!night;sky()}],KeyB:['Style',()=>{paint=!paint;facade.map=paint?texture:null;facade.needsUpdate=true}],
 KeyF:['Fullscreen',()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{})}],
 KeyH:['Tips',()=>{$('footer').hidden=!$('footer').hidden}]
}
const texture=facade.map
function buttons(){
 $('#buttons').replaceChildren()
 for(const [k,[label,fn]] of Object.entries(actions)){
  const b=document.createElement('button')
  b.textContent=({KeyM:sound?'Sound on':'Sound off',KeyN:night?'Night':'Dusk',KeyB:paint?'Painted':'Flat'}[k]||label)+' · '+(k==='Escape'?'Esc':k.slice(3))
  b.onclick=()=>{fn();if(['KeyR','KeyV','KeyT'].includes(k))dialog.close();buttons()}
  $('#buttons').append(b)
 }
}
buttons();$('#menu').onclick=pause
dialog.oncancel=e=>{e.preventDefault();pause()}
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(actions[e.code]){e.preventDefault();actions[e.code][1]();buttons();return}
 if(!dialog.open){keys[e.code]=true;if(e.code==='Space')jump()}
})
addEventListener('keyup',e=>keys[e.code]=false)
addEventListener('blur',()=>{if(!dialog.open&&pct===100)pause()})
function jump(){if(ground){v.y=12;ground=false;beep(330)}}
function drag(el,move,end){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);move(e,true)}
 el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))move(e,false)}
 el.onlostpointercapture=end
}
drag(canvas,(e,first)=>{if(!first){yaw-=e.movementX*.005;pitch+=e.movementY*.004}},()=>{})
canvas.onwheel=e=>zoom=T.MathUtils.clamp(zoom+e.deltaY*.01,3,15)
drag($('#stick'),e=>{
 const r=$('#stick').getBoundingClientRect(),x=e.clientX-r.x-61,y=e.clientY-r.y-61,d=Math.max(40,Math.hypot(x,y))
 stick.x=x/d;stick.y=y/d
 $('#stick i').style.transform='translate('+stick.x*40+'px,'+stick.y*40+'px)'
},()=>{stick.x=stick.y=0;$('#stick i').style.transform=''})
$('#jump').onpointerdown=jump
for(const [id,k] of [['swing','KeyE'],['dive','KeyQ']])drag($('#'+id),()=>keys[k]=true,()=>keys[k]=false)

const delta=new V(),target=new V(),back=new V()
const key=k=>keys[k]?1:0
function roof(x,z){
 const i=Math.round(x/step),j=Math.round(z/step)
 if(Math.abs(i)>11||j< -14||j>10||Math.abs(x-i*step)>half+.18||Math.abs(z-j*step)>half+.18)return -26
 return buildings[(i+11)*25+j+14][1]*2+26
}
let lastA=false,lastMenu=false
function padInput(){
 const pad=navigator.getGamepads?.()[0]
 if(!pad)return
 const hit=i=>!!pad.buttons[i]?.pressed,axis=i=>Math.abs(pad.axes[i])>.16?pad.axes[i]:0
 if(hit(9)&&!lastMenu)pause()
 lastMenu=hit(9)
 if(dialog.open)return
 if(hit(0)&&!lastA)jump()
 lastA=hit(0)
 stick.x=axis(0);stick.y=axis(1)
 keys.KeyE=hit(7);keys.KeyQ=hit(1);keys.ShiftLeft=hit(6)
 yaw-=axis(2)*.04;pitch+=axis(3)*.03
 zoom=T.MathUtils.clamp(zoom+(hit(4)-hit(5))*.1,3,15)
}
function tick(dt){
 if(mode&&!finished)elapsed+=dt
 yaw+=(key('ArrowLeft')-key('ArrowRight'))*dt*2.3
 pitch=T.MathUtils.clamp(pitch+(key('ArrowDown')-key('ArrowUp'))*dt,-.55,1.18)
 const c=Math.cos(yaw),s=Math.sin(yaw)
 const x=key('KeyD')-key('KeyA')+stick.x,z=key('KeyS')-key('KeyW')+stick.y
 const d=Math.max(1,Math.hypot(x,z)),dx=(x*c+z*s)/d,dz=(z*c-x*s)/d
 const sprint=keys.ShiftLeft||keys.ShiftRight||Math.hypot(stick.x,stick.y)>.9
 const speed=keys.KeyC?3:sprint?15:9
 if(keys.KeyE&&!attached){
  anchor.set(p.x-s*15,p.y+17,p.z-c*15)
  length=p.distanceTo(anchor);attached=true
  if(ground){v.y=12;ground=false}
  v.x-=s*6;v.z-=c*6;beep(520)
 }
 if(!keys.KeyE)attached=false
 if(ground){
  v.x=T.MathUtils.damp(v.x,dx*speed,15,dt);v.z=T.MathUtils.damp(v.z,dz*speed,15,dt)
 }else{
  const a=attached?16:12
  v.x+=(dx*a-v.x*.12)*dt;v.z+=(dz*a-v.z*.12)*dt
 }
 v.y-=dt*(keys.KeyQ?72:23)
 if(attached){
  length=Math.max(11,length-dt*4)
  delta.subVectors(p,anchor)
  const dist=delta.length();delta.normalize()
  if(dist>=length-.05)v.addScaledVector(delta,-Math.max(0,v.dot(delta)+(dist-length)*10))
 }
 v.clampLength(0,44)
 let climb=false
 for(const axis of ['x','z']){
  const old=p[axis];p[axis]+=v[axis]*dt
  if(roof(p.x,p.z)>p.y+.01){
   p[axis]=old;v[axis]=0
   if(!keys.KeyQ&&Math.abs(axis==='x'?dx:dz)>.1){v.y=9;climb=true}
  }
 }
 const h=roof(p.x,p.z)
 p.y+=dt*v.y
 ground=p.y<=h&&v.y<=0
 if(ground){p.y=h;v.y=0}
 if(p.y< -18||Math.abs(p.x)>275||p.z< -350||p.z>253)reset(mode)
 shadow.position.set(p.x,h+.025,p.z);shadow.visible=h> -25
 const run=Math.hypot(v.x,v.z)
 if(run>.3)hero.rotation.y=Math.atan2(-v.x,-v.z)
 phase+=dt*(climb?12:run*1.25)
 for(const {leg,arm,s} of limbs){
  leg.rotation.x=s*(ground||climb?Math.sin(phase)*Math.min(.85,(run+Number(climb)*7)*.11):.44)
  arm.rotation.x=attached?2.6:-leg.rotation.x+(climb?2:0)
 }
 scarf.rotation.x=.16+Math.sin(phase)*.12
 line.visible=attached
 if(attached){
  const pos=line.geometry.attributes.position
  pos.setXYZ(0,p.x,p.y+1.55,p.z);pos.setXYZ(1,anchor.x,anchor.y,anchor.z);pos.needsUpdate=true
 }
 if(mode&&!finished){
  delta.subVectors(ring.position,p)
  if(Math.hypot(delta.x,delta.z)<3.4&&Math.abs(delta.y-1)<3.6){
   beep(640+index*65);index++
   finished=index===course.length
   if(!finished)marker();else ring.visible=false
  }
 }
}
function draw(){
 target.copy(p);target.y+=1.65
 back.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let dist=.5
 for(;dist<zoom;dist+=.25){
  if(roof(p.x+back.x*dist,p.z+back.z*dist)>target.y+back.y*dist-.2)break
 }
 camera.position.copy(target).addScaledVector(back,dist-.25)
 camera.lookAt(target)
 if(mode){
  meter.textContent=index+' / 5   ·   '+elapsed.toFixed(2)+' s'
  delta.subVectors(ring.position,p)
  const angle=Math.atan2(delta.x*Math.cos(yaw)-delta.z*Math.sin(yaw),-delta.x*Math.sin(yaw)-delta.z*Math.cos(yaw))
  hint.textContent=finished?'SUMMIT COMPLETE · V TO RETRY':['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)+8)%8]+'  '+Math.round(delta.length())+' m'
 }else meter.textContent='V  /  SUMMIT'
 renderer.render(scene,camera)
}
let last=0
function frame(now){
 let dt=Math.min(.066,(now-last)/1000);last=now
 padInput()
 if(!dialog.open){
  while(dt>0){const step=Math.min(dt,1/120);tick(step);dt-=step}
  draw()
 }
 requestAnimationFrame(frame)
}
const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
async function boot(){
 sky();report(24,'Building rooftops');await next()
 city();reset(false);report(60,'Preparing skyline');await next()
 await renderer.compileAsync(scene,camera)
 report(90,'Drawing first frame');await next()
 draw();await next();report(100,'Ready');requestAnimationFrame(frame)
}
boot()


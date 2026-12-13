import {preload,cached,closeCache} from './texture-cache.js'
import {progress,stopTimer} from './loading-time.js'
import {loadPack} from './delivery.js'
import Painter from './paint.worker.js?worker&inline'

// Run independent work during the script download. Never persist the scene.
function preparePixels(){
  if(!window.Worker||navigator.hardwareConcurrency<3)return
  return new Promise(resolve=>{
    const worker=new Painter()
    const timer=setTimeout(()=>finish(),3000)
    function finish(pixels){
      clearTimeout(timer)
      worker.terminate()
      resolve(pixels)
    }
    worker.onmessage=e=>finish(e.data)
    worker.onerror=e=>{e.preventDefault();finish()}
  }).catch(()=>undefined) // The original synchronous painter remains available.
}

async function boot(){
  progress(.02)
  const module=import('./main.js')
  const pixels=preload().then(()=>{
    const hit=cached('weave',512*512*4*16)
    return hit?{hit}:preparePixels()
  })
  const pending={fraction:0}
  pending.file=loadPack(__SCENE_PARTS__,v=>{
    pending.fraction=v
    pending.notify?.(v)
  })
  // Startup checks this promise after the module arrives.
  pending.file.catch(()=>{})
  const {start}=await module
  return start(pending,pixels)
}

boot().catch(error=>{
  closeCache()
  stopTimer()
  console.error(error)
  const screen=document.getElementById('dawn')
  screen.classList.add('error')
  document.getElementById('dawn-message').textContent='The scene could not load.'
  const retry=screen.querySelector('button')
  retry.hidden=false
  retry.onclick=()=>location.reload()
})

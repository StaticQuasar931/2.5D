// Only deterministic, procedurally painted pixels. Never store the delivered
// scene, player data, or GPU state. Each key holds at most one build's version.
const build=import.meta.url
const ready=new Map()
let db,closed=false

export function preload(){
  return new Promise(resolve=>{
    // Never block startup on slow, denied, or unavailable local storage.
    const timer=setTimeout(resolve,80)
    function proceed(){clearTimeout(timer);resolve()}
    const open=indexedDB.open('2.5D-paint',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('textures')
    open.onerror=open.onblocked=proceed
    open.onsuccess=()=>{
      const connection=open.result
      if(closed){connection.close();proceed();return}
      db=connection
      connection.onversionchange=()=>connection.close()
      try{
        const store=connection.transaction('textures').objectStore('textures')
        // Read the surface sheet first to avoid launching its worker on a hit.
        for(const key of ['weave','paper','light','glass','roads','ripples','panes','wear','felt']){
          const read=store.get(key)
          read.onsuccess=()=>{
            const item=read.result
            if(!closed && item?.build===build && item.bytes instanceof Uint8Array)
              ready.set(key,item.bytes)
            if(key==='weave')proceed()
          }
          read.onerror=proceed
        }
      }catch{proceed()}
    }
  }).catch(()=>{})
}

export function cached(key,length){
  const bytes=ready.get(key)
  ready.delete(key)
  if(bytes?.length===length)return bytes
}

export function pixels(key,length,draw){
  const data=cached(key,length)
  if(data)return data
  const bytes=draw()
  try{
    // IndexedDB snapshots the array before Three.js releases it on upload.
    db?.transaction('textures','readwrite').objectStore('textures').put({build,bytes},key)
  }catch{} // Quota limits and private browsing must not prevent play.
  return bytes
}

export function closeCache(){
  closed=true
  ready.clear()
  db?.close()
  db=null
}

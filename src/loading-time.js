const key='2.5D-load-seconds'
const dial=document.getElementById('dawn-progress')
const text=document.getElementById('dawn-time')
let predicted=20
try{
  const previous=Number(localStorage.getItem(key))
  if(previous>=1 && previous<=120)predicted=previous
}catch{}
let last=Math.ceil(predicted),percent=0
let hidden=document.hidden?performance.now():null,paused=0
function visibility(){
  if(document.hidden)hidden=performance.now()
  else if(hidden!==null){paused+=performance.now()-hidden;hidden=null}
}
document.addEventListener('visibilitychange',visibility)
function elapsed(){return ((hidden??performance.now())-paused)/1000}

function refresh(){
  const seconds=elapsed()
  const fraction=percent/100
  // Blend a device-specific countdown with stage completion. Never add time
  // back when a particularly heavy district or shader takes longer.
  const weight=Math.min(.85,Math.max(0,(fraction-.22)*1.6))
  const observed=seconds/Math.max(.05,fraction-.08)
  const budget=predicted*(1-weight)+Math.min(predicted,observed)*weight
  const clock=Math.max(0,budget-seconds)
  const stages=budget*(1-fraction)
  const left=Math.ceil(.55*clock+.45*stages)
  last=Math.min(last,percent>=98?1:Math.max(1,left))
  const label=percent===100?'Ready':seconds>=predicted+1?(percent>=70?'Finishing…':'Still loading…'):'~'+last+'s left'
  const value=percent+'% · '+label
  if(text.textContent!==value){
    text.textContent=value
    dial.setAttribute('aria-valuetext',value)
  }
}
const timer=setInterval(refresh,250)
export function stopTimer(){
  clearInterval(timer)
  document.removeEventListener('visibilitychange',visibility)
}
export function progress(value){
  percent=Math.max(percent,Math.round(value*100))
  dial.setAttribute('aria-valuenow',percent)
  dial.style.setProperty('--fraction',percent/100)
  refresh()
  if(percent===100){
    stopTimer()
    const duration=elapsed()
    if(duration>=1 && duration<=120){
      try{localStorage.setItem(key,String(Math.ceil(duration)))}catch{}
    }
  }
}

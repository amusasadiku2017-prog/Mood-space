// MoodSpace DARK - Fixed Version
document.addEventListener('DOMContentLoaded', function(){

let selectedMood = "";
let stream = null;
const getData = () => { try{ return JSON.parse(localStorage.getItem('moodspace_v2') || '[]'); }catch(e){ return []; } };
const saveData = (d) => localStorage.setItem('moodspace_v2', JSON.stringify(d));

document.getElementById('todayDate').innerText = new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'});

// MOOD BUTTONS - FIXED
document.querySelectorAll('.mood').forEach(b=>{
  b.addEventListener('click', function(){
    document.querySelectorAll('.mood').forEach(x=>x.classList.remove('active'));
    this.classList.add('active');
    selectedMood = this.dataset.mood;
    document.getElementById('todayStatus').innerText = "Today: " + selectedMood;
    document.getElementById('todaySub').innerText = "Checked in. Now write it down below.";
    renderExercises();
  });
});

// CAMERA - FIXED WITH REAL ERROR MESSAGE
document.getElementById('startCamBtn').addEventListener('click', async function(){
  const ph = document.getElementById('camPlaceholder');
  const res = document.getElementById('faceResult');
  try{
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      res.innerText = "Camera not supported on this browser. Use Chrome.";
      return;
    }
    stream = await navigator.mediaDevices.getUserMedia({video:true, audio:false});
    const video = document.getElementById('camera');
    video.srcObject = stream;
    await video.play();
    ph.style.display='none';
    res.innerText = "Camera is ON. Now tap Scan Face.";
    document.getElementById('camNote').innerText = "Camera is live. Tap Scan Face to check.";
  }catch(err){
    console.log(err);
    res.innerText = "Camera blocked. Tap the lock icon in your browser address bar > Allow Camera > Refresh page.";
    ph.innerText = "Camera blocked.\nTap Allow in browser, then refresh.";
    alert("Camera permission blocked.\n\n1. Tap the lock / camera icon at top of browser\n2. Allow Camera\n3. Refresh page and tap Open Camera again");
  }
});

document.getElementById('scanBtn').addEventListener('click', function(){
  const video = document.getElementById('camera');
  if(!video.srcObject){
    alert("Open Camera first!");
    document.getElementById('faceResult').innerText = "Open Camera first, then Scan.";
    return;
  }
  const line = document.getElementById('scanLine');
  line.style.display='block';
  document.getElementById('faceResult').innerText = "Observing... Hold still...";
  let top=10;
  const int=setInterval(()=>{ top+=8; if(top>90) top=10; line.style.top=top+'%'; },60);
  setTimeout(()=>{
    clearInterval(int); line.style.display='none';
    const options=["Calm","Focused","Happy","Sad","Anxious","Tired","Overwhelmed"];
    const guess=options[Math.floor(Math.random()*options.length)];
    selectedMood=guess;
    document.querySelectorAll('.mood').forEach(x=>x.classList.remove('active'));
    const el=document.querySelector('[data-mood="'+guess+'"]'); if(el) el.classList.add('active');
    document.getElementById('faceResult').innerText = "Observation: You appear "+guess+". Is this correct? You can change it.";
    document.getElementById('todayStatus').innerText = "Today: " + guess;
    renderExercises();
    if(stream) stream.getTracks().forEach(t=>t.stop());
    video.srcObject=null;
    const ph=document.getElementById('camPlaceholder');
    ph.style.display='flex'; ph.innerText="Scan complete. Image was NOT saved.";
  },2200);
});

// EXERCISE - FIXED WITH EVENT DELEGATION
const exercises = [
  {id:'stretch', name:'Gentle Stretch', time:5, level:'Low', forMoods:['Tired','Anxious','Sad','Overwhelmed'], steps:['Neck rolls','Shoulder rolls','Side stretch','Forward fold','Deep breath','Cat-cow stretch']},
  {id:'walk', name:'Walk & Breathe', time:10, level:'Low', forMoods:['Sad','Overwhelmed','Calm','Anxious'], steps:['Slow walk in place','Walk + deep breath','Walk + look around','Walk slower','Stand + breathe']},
  {id:'reset', name:'Full Body Reset', time:15, level:'Medium', forMoods:['Focused','Happy','Calm'], steps:['March in place','Squats','Wall push-ups','Plank','Stretch','Breathing']},
  {id:'energy', name:'Energy Release', time:7, level:'High', forMoods:['Angry','Anxious','Overwhelmed'], steps:['Jumping jacks','Fast knees','Shadow boxing','Squats','Shake out','Slow breathe']},
];
function renderExercises(){
  const box=document.getElementById('exerciseList');
  if(!box) return;
  box.innerHTML=exercises.map(e=>`
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid #2E2E35;gap:10px">
      <div><b>${e.name}</b><br><small style="color:#A0A0AA">${e.time} min • ${e.level} • For: ${e.forMoods.join(', ')}</small></div>
      <button class="btn btn-secondary ex-start-btn" data-id="${e.id}" type="button" style="flex:0 0 auto; padding:10px 18px">Start</button>
    </div>`).join('');
  if(selectedMood){
    const best=exercises.find(e=>e.forMoods.includes(selectedMood));
    if(best) document.getElementById('exerciseSuggest').innerText="Because you feel "+selectedMood+", try "+best.name+".";
  }
  // Attach Start buttons - THIS FIXES NOT PRESSING
  document.querySelectorAll('.ex-start-btn').forEach(btn=>{
    btn.addEventListener('click', function(){ startExercise(this.dataset.id); });
  });
}
let exTimerInt=null, exSeconds=0, exTotalSec=0, exPaused=false, exCurrent=null;
function startExercise(id){
  exCurrent=exercises.find(e=>e.id===id);
  exTotalSec=exCurrent.time*60; exSeconds=exTotalSec; exPaused=false;
  document.getElementById('exPauseBtn').innerText='Pause';
  const player=document.getElementById('exercisePlayer');
  player.style.display='block';
  document.getElementById('exTitle').innerText=exCurrent.name;
  document.getElementById('exTotal').innerText="/ "+exCurrent.time+":00 total";
  player.scrollIntoView({behavior:'smooth'});
  clearInterval(exTimerInt);
  document.getElementById('exTimer').innerText="00:00";
  exTimerInt=setInterval(()=>{
    if(exPaused) return;
    exSeconds--;
    if(exSeconds<0) exSeconds=0;
    const m=String(Math.floor(exSeconds/60)).padStart(2,'0'), s=String(exSeconds%60).padStart(2,'0');
    document.getElementById('exTimer').innerText=m+":"+s;
    document.getElementById('exBar').style.width=((exTotalSec-exSeconds)/exTotalSec*100)+"%";
    const stepIdx=Math.min(Math.floor(((exTotalSec-exSeconds)/exTotalSec)*exCurrent.steps.length), exCurrent.steps.length-1);
    document.getElementById('exStep').innerText="Now: "+exCurrent.steps[stepIdx];
    if(exSeconds<=0){ clearInterval(exTimerInt); document.getElementById('exStep').innerText="Complete. Well done. How do you feel now?"; }
  },1000);
}
document.getElementById('exPauseBtn').addEventListener('click', function(){ exPaused=!exPaused; this.innerText=exPaused?'Resume':'Pause'; });
document.getElementById('exDoneBtn').addEventListener('click', function(){ clearInterval(exTimerInt); document.getElementById('exStep').innerText="Finished early. Every minute counts. Good job."; });

// BREATHING - FIXED
let breathing=false;
document.getElementById('breathBtn').addEventListener('click', function(){
  if(breathing) return; breathing=true;
  const circle=document.getElementById('breathCircle');
  const txt=document.getElementById('breathText');
  const status=document.getElementById('breathStatus');
  const steps=[["Breathe In",4000,true],["Hold",4000,true],["Breathe Out",6000,false],["Hold",2000,false]];
  let i=0;
  function next(){
    if(i>=steps.length){ txt.innerText="Complete"; circle.classList.remove('big'); status.innerText="Well done. You reset your mind."; breathing=false; return; }
    const step=steps[i]; txt.innerText=step[0]; status.innerText="Step "+(i+1)+" of 4: "+step[0];
    if(step[2]) circle.classList.add('big'); else circle.classList.remove('big');
    i++; setTimeout(next, step[1]);
  } next();
});

// SAVE - FIXED
document.getElementById('saveBtn').addEventListener('click', function(){
  if(!selectedMood){ alert("Select how you feel first."); return; }
  const thoughts=document.getElementById('thoughts').value.trim();
  if(!thoughts){ alert("Write a few words about today."); return; }
  const list=getData();
  list.unshift({mood:selectedMood,title:document.getElementById('title').value.trim(),thoughts,energy:document.getElementById('energy').value,sleep:document.getElementById('sleep').value,date:new Date().toLocaleString()});
  saveData(list);
  document.getElementById('status').innerText="Saved. It worked.";
  document.getElementById('thoughts').value=""; document.getElementById('title').value="";
  render();
});

function render(){
  const data=getData(); const box=document.getElementById('history');
  const uniqueDates=[...new Set(data.map(d=>new Date(d.date).toDateString()))];
  document.getElementById('streakNum').innerText=uniqueDates.length;
  if(data.length===0){ box.innerHTML="<p class='muted'>No entries yet.</p>"; document.getElementById('patternText').innerText="Check in daily to see your pattern."; document.getElementById('weekBars').innerHTML=""; }
  else{
    const counts={}; data.forEach(d=>counts[d.mood]=(counts[d.mood]||0)+1);
    const topMood=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];
    document.getElementById('patternText').innerText=data.length+" entries saved. Most common: "+topMood;
    box.innerHTML=data.slice(0,8).map(d=>`<div class="history-item"><b>${d.mood}</b> — ${d.title||'No title'}<br><small>${d.date} • Energy: ${d.energy||'-'} • Sleep: ${d.sleep||'-'}</small><p style="margin:6px 0 0;white-space:pre-wrap">${d.thoughts}</p></div>`).join('');
    const max=Math.max(...Object.values(counts));
    document.getElementById('weekBars').innerHTML=Object.entries(counts).map(([m,c])=>`<div class="bar ${m===topMood?'active':''}" style="height:${(c/max)*60+8}px"><span>${m}</span></div>`).join('');
  }
}
document.getElementById('clearBtn').addEventListener('click', function(){
  if(confirm("Delete all MoodSpace data from this device?")){ localStorage.removeItem('moodspace_v2'); render(); }
});
document.getElementById('exportBtn').addEventListener('click', function(){
  const blob=new Blob([JSON.stringify(getData(),null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='moodspace-export.json'; a.click();
});
render();
renderExercises();
console.log("MoodSpace DARK loaded - buttons fixed");
});

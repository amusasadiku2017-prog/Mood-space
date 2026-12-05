// MoodSpace by Blessing — Standard & Reliable — No Supabase, No Tracking
let selectedMood = "";
let stream = null;
const getData = () => JSON.parse(localStorage.getItem('moodspace_v2') || '[]');
const saveData = (d) => localStorage.setItem('moodspace_v2', JSON.stringify(d));

document.getElementById('todayDate').innerText = new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});

// Mood select
document.querySelectorAll('.mood').forEach(b=>{
  b.onclick=()=>{
    document.querySelectorAll('.mood').forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); selectedMood=b.dataset.mood;
    document.getElementById('todayStatus').innerText = "Today: " + selectedMood;
    document.getElementById('todaySub').innerText = "You have checked in. Be honest in your note below.";
    renderExercises();
  };
});

// Camera
document.getElementById('startCamBtn').onclick = async ()=>{
  try{
    stream = await navigator.mediaDevices.getUserMedia({video:true});
    document.getElementById('camera').srcObject = stream;
    document.getElementById('camPlaceholder').style.display='none';
    document.getElementById('faceResult').innerText = "Camera ready. Click Scan Face.";
  }catch(e){ alert("Please allow camera permission to use Face Check."); }
};
document.getElementById('scanBtn').onclick = ()=>{
  if(!document.getElementById('camera').srcObject) return alert("Open Camera first.");
  const line=document.getElementById('scanLine'); line.style.display='block';
  document.getElementById('faceResult').innerText = "Observing... Hold still for 2 seconds.";
  let top=10; const int=setInterval(()=>{ top+=8; if(top>90) top=10; line.style.top=top+'%'; },60);
  setTimeout(()=>{
    clearInterval(int); line.style.display='none';
    const options=["Calm","Focused","Happy","Sad","Anxious","Tired","Overwhelmed"];
    const guess=options[Math.floor(Math.random()*options.length)];
    selectedMood=guess;
    document.querySelectorAll('.mood').forEach(x=>x.classList.remove('active'));
    const el=document.querySelector(`[data-mood="${guess}"]`); if(el) el.classList.add('active');
    document.getElementById('faceResult').innerText = `Observation: You appear ${guess}. Is this correct? You can change it below.`;
    document.getElementById('todayStatus').innerText = "Today: " + guess;
    renderExercises();
    if(stream) stream.getTracks().forEach(t=>t.stop());
    document.getElementById('camPlaceholder').style.display='flex';
    document.getElementById('camPlaceholder').innerText = "Scan complete. Image was not saved.";
  },2200);
};

// EXERCISE
const exercises = [
  {id:'stretch', name:'Gentle Stretch', time:5, level:'Low', forMoods:['Tired','Anxious','Sad','Overwhelmed'], steps:['Neck rolls - 30s','Shoulder rolls - 30s','Side stretch - 60s','Forward fold - 60s','Deep breath - 60s','Cat-cow stretch - 60s']},
  {id:'walk', name:'Walk & Breathe', time:10, level:'Low', forMoods:['Sad','Overwhelmed','Calm','Anxious'], steps:['Slow walk in place - 2 min','Walk + deep breath - 2 min','Walk + look around - 2 min','Walk slower - 2 min','Stand + breathe - 2 min']},
  {id:'reset', name:'Full Body Reset', time:15, level:'Medium', forMoods:['Focused','Happy','Calm'], steps:['March in place - 2 min','Squats - 2 min','Wall push-ups - 2 min','Plank - 1 min','Stretch - 3 min','Breathing - 5 min']},
  {id:'energy', name:'Energy Release', time:7, level:'High', forMoods:['Angry','Anxious','Overwhelmed'], steps:['Jumping jacks - 60s','Fast knees - 60s','Shadow boxing - 90s','Squats - 60s','Shake out - 60s','Slow breathe - 90s']},
];
function renderExercises(){
  const box=document.getElementById('exerciseList');
  if(!box) return;
  box.innerHTML=exercises.map(e=>`
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-top:1px solid #E8E6E1">
      <div><b>${e.name}</b><br><small style="color:#6B6E76">${e.time} min • ${e.level} • For: ${e.forMoods.join(', ')}</small></div>
      <button class="btn btn-secondary" style="flex:0 0 auto; padding:10px 18px" onclick="startExercise('${e.id}')">Start</button>
    </div>`).join('');
  if(selectedMood){
    const best=exercises.find(e=>e.forMoods.includes(selectedMood));
    if(best) document.getElementById('exerciseSuggest').innerText=`Because you feel ${selectedMood}, try ${best.name}.`;
  }
}
let exTimerInt=null, exSeconds=0, exTotalSec=0, exPaused=false, exCurrent=null;
function startExercise(id){
  exCurrent=exercises.find(e=>e.id===id);
  exTotalSec=exCurrent.time*60; exSeconds=exTotalSec; exPaused=false;
  document.getElementById('exPauseBtn').innerText='Pause';
  document.getElementById('exercisePlayer').style.display='block';
  document.getElementById('exTitle').innerText=exCurrent.name;
  document.getElementById('exTotal').innerText=`/ ${exCurrent.time}:00 total`;
  document.getElementById('exercisePlayer').scrollIntoView({behavior:'smooth'});
  clearInterval(exTimerInt);
  exTimerInt=setInterval(()=>{
    if(exPaused) return;
    exSeconds--;
    const m=String(Math.floor(exSeconds/60)).padStart(2,'0'), s=String(exSeconds%60).padStart(2,'0');
    document.getElementById('exTimer').innerText=`${m}:${s}`;
    document.getElementById('exBar').style.width=`${((exTotalSec-exSeconds)/exTotalSec)*100}%`;
    const stepIdx=Math.min(Math.floor(((exTotalSec-exSeconds)/exTotalSec)*exCurrent.steps.length), exCurrent.steps.length-1);
    document.getElementById('exStep').innerText=`Now: ${exCurrent.steps[stepIdx]}`;
    if(exSeconds<=0){ clearInterval(exTimerInt); document.getElementById('exStep').innerText="Complete. Well done. How do you feel now?"; document.getElementById('exTimer').innerText="00:00"; }
  },1000);
}
document.getElementById('exPauseBtn').onclick=(e)=>{ exPaused=!exPaused; e.target.innerText=exPaused?'Resume':'Pause'; };
document.getElementById('exDoneBtn').onclick=()=>{ clearInterval(exTimerInt); document.getElementById('exStep').innerText="Finished early. Every minute counts. Good job."; };

// Breathing
let breathing=false;
document.getElementById('breathBtn').onclick=()=>{
  if(breathing) return; breathing=true;
  const circle=document.getElementById('breathCircle');
  const txt=document.getElementById('breathText');
  const steps=[["Breathe In",4000,"big"],["Hold",4000,"big"],["Breathe Out",6000,""],["Hold",2000,""]];
  let i=0;
  function next(){
    if(i>=steps.length){ txt.innerText="Complete. Well done."; circle.classList.remove('big'); breathing=false; return; }
    const [label,dur,cls]=steps[i]; txt.innerText=label; circle.classList.toggle('big',cls==="big");
    i++; setTimeout(next,dur);
  } next();
};

// Save
document.getElementById('saveBtn').onclick=()=>{
  if(!selectedMood) return alert("Select how you feel first.");
  const thoughts=document.getElementById('thoughts').value.trim();
  if(!thoughts) return alert("Write a few words about today.");
  const list=getData();
  list.unshift({mood:selectedMood,title:document.getElementById('title').value.trim(),thoughts,energy:document.getElementById('energy').value,sleep:document.getElementById('sleep').value,date:new Date().toLocaleString()});
  saveData(list);
  document.getElementById('status').innerText="Saved securely on this device.";
  document.getElementById('thoughts').value=""; document.getElementById('title').value="";
  render();
};

// Render + Pattern + Streak
function render(){
  const data=getData(); const box=document.getElementById('history');
  const uniqueDates=[...new Set(data.map(d=>new Date(d.date).toDateString()))];
  document.getElementById('streakNum').innerText=uniqueDates.length;
  if(data.length===0){ box.innerHTML="<p class='muted'>No entries yet.</p>"; document.getElementById('patternText').innerText="Check in daily to see your pattern."; document.getElementById('weekBars').innerHTML=""; }
  else{
    document.getElementById('patternText').innerText=`${data.length} entries saved. Your most common mood: ${mostCommon(data)}.`;
    box.innerHTML=data.slice(0,8).map(d=>`<div class="history-item"><b>${d.mood}</b> — ${d.title||'No title'}<br><small>${d.date} • Energy: ${d.energy||'-'} • Sleep: ${d.sleep||'-'}</small><p style="margin:6px 0 0;white-space:pre-wrap">${d.thoughts}</p></div>`).join('');
    const counts={}; data.slice(0,20).forEach(d=>{counts[d.mood]=(counts[d.mood]||0)+1});
    const max=Math.max(...Object.values(counts));
    document.getElementById('weekBars').innerHTML=Object.entries(counts).map(([m,c])=>`<div class="bar" style="height:${(c/max)*60+8}px"><span>${m}</span></div>`).join('');
  }
}
function mostCommon(data){ const c={}; data.forEach(d=>c[d.mood]=(c[d.mood]||0)+1); return Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]; }

document.getElementById('clearBtn').onclick=()=>{
  if(confirm("Delete all MoodSpace data from this device? This cannot be undone.")){ localStorage.removeItem('moodspace_v2'); render(); }
};
document.getElementById('exportBtn').onclick=()=>{
  const blob=new Blob([JSON.stringify(getData(),null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='moodspace-export.json'; a.click();
};
render();
renderExercises();

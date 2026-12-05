let mood = "";
let stream = null;
let adages = [
"After the rain, the sun will shine again. Your pain will not last forever.",
"A calm sea never made a good sailor. This hard time is making you stronger.",
"Little by little, a bird builds its nest. Take life one step at a time.",
"When the root is deep, there is no reason to fear the wind.",
"No matter how dark the night, the morning will come.",
"He who has patience can get what he wants. Breathe, you will be okay.",
"A problem shared is a problem half solved. You did well by speaking out.",
"The wound that is hidden never heals. Thank you for opening your heart here.",
"Everything is not all about rush it's about time. But yet the time waits for no one.",
"The poor will become rich one day one day."
];
let thoughts = [];

// MOOD
document.querySelectorAll('.mood').forEach(function(b){
  b.addEventListener('click', function(){
    document.querySelectorAll('.mood').forEach(function(x){x.classList.remove('active')});
    b.classList.add('active');
    mood = b.innerText;
    document.getElementById('moodPicked').innerText = "Your mood today: " + mood;
    document.getElementById('exSuggest').innerText = "Because you feel " + mood + ", try the exercise below.";
    renderExercises();
  });
});

// CAMERA
document.getElementById('openCam').addEventListener('click', async function(){
  try{
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ document.getElementById('camMsg').innerText = "Camera not supported. Use Chrome browser."; return; }
    stream = await navigator.mediaDevices.getUserMedia({video:true, audio:false});
    let v = document.getElementById('cam'); v.srcObject = stream; await v.play();
    document.getElementById('camMsg').innerText = "Camera is ON. Now tap SNAP!";
  }catch(e){
    document.getElementById('camMsg').innerText = "Camera blocked. Tap the lock icon at top of Chrome > Allow Camera > Refresh page.";
    alert("Camera blocked.\n\n1. Tap lock icon at top of Chrome\n2. Allow Camera\n3. Refresh and tap Open Camera again");
  }
});
document.getElementById('snapBtn').addEventListener('click', function(){
  let v = document.getElementById('cam');
  if(!v.srcObject){ alert("Open Camera first!"); return; }
  let c = document.getElementById('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext('2d').drawImage(v, 0, 0);
  let img = document.getElementById('snapImg'); img.src = c.toDataURL('image/png'); img.style.display = 'block';
  document.getElementById('snapMsg').innerText = "Snapped! This photo is on your phone only. It was NOT uploaded.";
  if(stream){ stream.getTracks().forEach(function(t){t.stop()}); }
});

// SPACE + ADAGE
document.getElementById('shareBtn').addEventListener('click', function(){
  let text = document.getElementById('thoughtInput').value.trim();
  if(!mood){ alert("Pick your mood first at the top."); return; }
  if(!text){ alert("Write your thought first."); return; }
  let adage = adages[Math.floor(Math.random()*adages.length)];
  thoughts.unshift({mood: mood, text: text, adage: adage, date: new Date().toLocaleString()});
  document.getElementById('thoughtInput').value = "";
  document.getElementById('adageBox').innerHTML = '<div class="adage"><b>Adage for you:</b><br>"' + adage + '"</div>';
  document.getElementById('thoughtsList').innerHTML = thoughts.map(function(t){ return '<div class="entry"><b>'+t.mood+'</b> • <small>'+t.date+'</small><p style="white-space:pre-wrap;margin:6px 0">'+t.text+'</p><div class="adage">Adage: "'+t.adage+'"</div></div>'; }).join('');
  alert("Thought shared. See your Adage below.");
});

// THERAPIST AI - BLESSING'S EXACT TALK
function therapistReply(msg){
  let m = msg.toLowerCase().trim();
  if(m.includes("how are you") || m === "hi" || m === "hello" || m === "hey") return "I'm fine and you?";
  if(m.includes("i'm fine") || m.includes("i am fine") || m.includes("am fine")) return "Good to hear. So tell me, what is on your mind today? I'm listening.";
  if(m.includes("broke") && m.includes("down")) return "Just calm down the Lord will do everything, everything is not all about rush it's about time. But yet the time waits for no one.";
  if(m.includes("broke")) return "Just think about your talent and make use of it.";
  if(m.includes("down")) return "Just calm down the Lord will do everything, everything is not all about rush it's about time. But yet the time waits for no one.";
  if(m.includes("advise") || m.includes("advice") || m.includes("can you advise")) return "Sure I can. What situation are you in right now.";
  if(m.includes("depress")) return "Don't be depressed it wouldn't solve the problem it will lead to death. Please, talk to me. What is making you feel like this? Let's face it together, one step at a time. You don't have to carry it alone.";
  if(m.includes("sad")) return "Don't be sad. I know you are going through a lot but dance the pain away.";
  if(m.includes("heartbreak") || m.includes("heartbroken") || m.includes("breakup") || m.includes("broke my heart") || m.includes("ex")) return "Don't be heartbroken, instead smile the pain away. Don't carry pain in small body.";
  if(m.includes("poor") || m.includes("no money")) return "The poor will become rich one day one day. Your time is coming. Don't give up. Use your talent, use your time well.";
  if(m.includes("happy") || m.includes("i'm good") || m.includes("i am good") || m.includes("i feel good")) return "I love that that is the spirit!";
  if(m.includes("thank for talking") || m.includes("thanks for talking")) return "Thank for talking and sharing your thoughts with me. I'm always here for you just be available all the time.";
  if(m.includes("thank you") || m.includes("thanks")) return "Thank for talking and sharing your thoughts with me. I'm always here for you just be available all the time.";
  if(m.includes("i love you")) return "I appreciate you so much. Thank you for trusting me and sharing with me. I'm always here for you. Take care of yourself for me, okay?";
  if(m.includes("time") || m.includes("rush") || m.includes("waiting")) return "Just calm down the Lord will do everything, everything is not all about rush it's about time. But yet the time waits for no one. So use your time well, but don't rush yourself.";
  if(m.includes("anxious") || m.includes("anxiety") || m.includes("scared") || m.includes("fear") || m.includes("worry")) return "Just calm down the Lord will do everything. Breathe with me. In 4, hold 4, out 6. You are safe in this Space. Tell me what is worrying you.";
  if(m.includes("tired") || m.includes("stress") || m.includes("overwhelm")) return "You have been carrying too much. Rest is not failure. Rest your mind for a minute. You don't have to fix everything today.";
  if(m.includes("lonely") || m.includes("alone")) return "You are not alone here. You chose to come and speak - that is strong. I'm here for you, just be available all the time.";
  if(m.includes("i want to die") || m.includes("kill myself") || m.includes("suicide") || m.includes("hurt myself") || m.includes("self harm")) return "I am really concerned about you. Please do not stay alone with this thought. Tell a trusted adult right now, or go to someone near you. If you feel you may act on it, call emergency services immediately. You matter, and this pain can be helped by real people. Who is near you right now that you can talk to?";
  return "Can you advise me? No, tell me - What situation are you in right now? Depression? Sadness? Broke? Heartbroken? Poor? Happy? Tell me, I'm here for you.";
}
function addChat(who, text){
  let box = document.getElementById('chatBox');
  let div = document.createElement('div');
  div.className = who === 'You' ? 'msg userMsg' : 'msg aiMsg';
  div.innerHTML = '<b>'+who+':</b> ' + text;
  box.appendChild(div); box.scrollTop = box.scrollHeight;
}
document.getElementById('aiBtn').addEventListener('click', function(){
  let inp = document.getElementById('aiInput'); let val = inp.value.trim();
  if(!val){ alert("Type how you feel first."); return; }
  addChat('You', val); addChat('Therapist', therapistReply(val)); inp.value = "";
});

// HELPER AI
function helperReply(msg){
  let m = msg.toLowerCase();
  if(m.includes("adage") || m.includes("proverb")) return "An adage is a short wise saying. In MoodSpace, after you share a thought, you get an adage to help you see your situation differently. It is like advice from elders - short, but deep.";
  if(m.includes("exercise")) return "Exercise helps your mood because movement releases tension. If you are sad or anxious, do Gentle Stretch. If you are angry, do Energy Release. If you are calm, do Full Body Reset. Tap Start and follow the timer.";
  if(m.includes("camera") || m.includes("snap")) return "Tap Open Camera, allow permission in Chrome, then tap SNAP. Your photo appears below and stays on your phone only. It is never uploaded.";
  if(m.includes("private") || m.includes("privacy") || m.includes("safe")) return "Yes, MoodSpace is private. No account, no tracking, no upload. Your thoughts and photo stay on this device only.";
  if(m.includes("moodspace") || m.includes("what is this")) return "MoodSpace by Blessing: Mood is how you feel. Space is where you share it. You check mood, snap face, share thought + adage, talk to Therapist AI, ask Helper AI, move body, breathe, dance.";
  if(m.includes("mood")) return "Mood is your emotion. Tap one at the top - Happy, Sad, Angry, Anxious, Tired, Heartbroken, Calm, Overwhelmed. That tells the app how to help you.";
  if(m.includes("space") || m.includes("thought")) return "Space is where you share your thoughts. Write honestly, pick your mood first, tap Share Thought, and you will get an Adage for that thought.";
  if(m.includes("dance")) return "Dance The Pain Away is 3 minutes. Tap Start Dancing, follow the steps - Shake shoulders, Move hips, Hands up, Spin, Free dance. Timer counts down from 03:00.";
  if(m.includes("breath")) return "Breathing Timer is In 4, Hold 4, Out 6. Tap Start Breathing, timer counts up from 00:00 and shows you In / Hold / Out.";
  if(m.includes("reaction")) return "After exercise, Your Reaction appears. Tap Better, Loved, Calm, Strong, or Still Sad. Therapist will reply to how you feel.";
  return "I am the MoodSpace Helper. Ask me about camera, exercise, adage, mood, space, privacy, dance, breathing, reaction - or ask the Therapist AI about your feelings. What do you want to know?";
}
document.getElementById('helperBtn').addEventListener('click', function(){
  let inp = document.getElementById('helperInput'); let val = inp.value.trim();
  if(!val){ alert("Type your question first."); return; }
  document.getElementById('helperReply').innerText = "Helper: " + helperReply(val); inp.value = "";
});

// EXERCISE
let exercises = [
  {name:"Gentle Stretch - 5 min", time:5, steps:["Neck rolls","Shoulder rolls","Side stretch","Forward fold","Deep breath"]},
  {name:"Walk & Breathe - 10 min", time:10, steps:["Walk slowly","Walk + deep breath","Walk + look around","Walk slower","Stand + breathe"]},
  {name:"Energy Release - 7 min", time:7, steps:["Jumping jacks","Fast knees","Shadow boxing","Squats","Shake out","Slow breathe"]},
  {name:"Full Body Reset - 15 min", time:15, steps:["March in place","Squats","Wall push-ups","Plank","Stretch","Breathing"]}
];
function renderExercises(){
  document.getElementById('exList').innerHTML = exercises.map(function(e,i){ return '<div class="exItem"><div><b>'+e.name+'</b></div><button type="button" class="exStart" data-i="'+i+'">Start</button></div>'; }).join('');
  document.querySelectorAll('.exStart').forEach(function(btn){ btn.addEventListener('click', function(){ startExercise(parseInt(btn.getAttribute('data-i'))); }); });
}
let exInt=null, exSec=0, exTotal=0, exPaused=false, exCur=null;
function startExercise(idx){
  exCur = exercises[idx]; exTotal = exCur.time*60; exSec = exTotal; exPaused=false;
  document.getElementById('exPause').innerText = "Pause";
  document.getElementById('reactionBox').style.display = 'none';
  let p = document.getElementById('exPlayer'); p.style.display='block';
  document.getElementById('exTitle').innerText = exCur.name;
  document.getElementById('exTotal').innerText = "/ "+exCur.time+":00 total";
  document.getElementById('exStep').innerText = "Started! Now: " + exCur.steps[0];
  p.scrollIntoView({behavior:'smooth'});
  clearInterval(exInt);
  exInt = setInterval(function(){
    if(exPaused) return;
    exSec--; if(exSec<0) exSec=0;
    let m=String(Math.floor(exSec/60)).padStart(2,'0'), s=String(exSec%60).padStart(2,'0');
    document.getElementById('exTimer').innerText = m+":"+s;
    document.getElementById('exBar').style.width = ((exTotal-exSec)/exTotal*100)+"%";
    let si = Math.min(Math.floor(((exTotal-exSec)/exTotal)*exCur.steps.length), exCur.steps.length-1);
    document.getElementById('exStep').innerText = "Now: " + exCur.steps[si];
    if(exSec<=0){ clearInterval(exInt); document.getElementById('exStep').innerText = "Complete! Well done."; showReaction(); }
  },1000);
}
document.getElementById('exPause').addEventListener('click', function(){ exPaused=!exPaused; this.innerText = exPaused ? "Resume" : "Pause"; });
document.getElementById('exFinish').addEventListener('click', function(){ clearInterval(exInt); document.getElementById('exStep').innerText = "Finished. Every minute counts. Good job."; showReaction(); });

// REACTION
function showReaction(){ document.getElementById('reactionBox').style.display = 'block'; document.getElementById('reactionBox').scrollIntoView({behavior:'smooth'}); }
document.querySelectorAll('.reactBtn').forEach(function(btn){
  btn.addEventListener('click', function(){
    let txt = btn.innerText; let msg = "";
    if(txt.includes("Better")) msg = "Good! You danced / moved the pain away. I love that that is the spirit!";
    if(txt.includes("Loved")) msg = "You are loved. Thank you for sharing your thoughts with me. I'm always here for you.";
    if(txt.includes("Calm")) msg = "Calm is good. Just calm down, the Lord will do everything. Take your time.";
    if(txt.includes("Strong")) msg = "Yes! Strong! You carried pain in small body and you still stood. I am proud of you.";
    if(txt.includes("Still Sad")) msg = "It's okay to still feel sad. Don't be sad, but I understand. Dance again, or talk to Therapist AI. I'm here. Don't carry it alone.";
    document.getElementById('reactionMsg').innerText = msg;
  });
});

// BREATHING WITH REAL TIMER
let breathInt=null, breathSec=0, breathTotal=14, breathRunning=false;
document.getElementById('breathBtn').addEventListener('click', function(){
  if(breathRunning) return; breathRunning=true; breathSec=0;
  document.getElementById('breathStatus').innerText="Breathing... In 4, Hold 4, Out 6";
  clearInterval(breathInt);
  breathInt = setInterval(function(){
    breathSec++;
    let m=String(Math.floor(breathSec/60)).padStart(2,'0'), s=String(breathSec%60).padStart(2,'0');
    document.getElementById('breathTimer').innerText = m+":"+s;
    document.getElementById('breathBar').style.width = Math.min(breathSec/breathTotal*100,100)+"%";
    if(breathSec<=4) document.getElementById('breathText').innerText="Breathe In... 4";
    else if(breathSec<=8) document.getElementById('breathText').innerText="Hold... 4";
    else if(breathSec<=14) document.getElementById('breathText').innerText="Breathe Out... 6";
    else { clearInterval(breathInt); breathRunning=false; document.getElementById('breathText').innerText="Complete"; document.getElementById('breathStatus').innerText="Well done. You reset your mind. How do you feel now?"; }
  },1000);
});
document.getElementById('breathStop').addEventListener('click', function(){ clearInterval(breathInt); breathRunning=false; document.getElementById('breathText').innerText="Stopped"; document.getElementById('breathStatus').innerText="Stopped at "+document.getElementById('breathTimer').innerText+". Good try, you can start again."; });

// DANCE THE PAIN AWAY WITH TIMER
let danceInt=null, danceSec=180, danceRunning=false;
let danceSteps=["Shake your shoulders","Move your hips","Hands up, dance!","Spin small spin","Jump small jump","Free dance - your style!","Slow down, breathe","Smile the pain away"];
document.getElementById('danceStart').addEventListener('click', function(){
  if(danceRunning) return; danceRunning=true; danceSec=180;
  document.getElementById('danceMsg').innerText="Dancing... Don't be sad. Dance the pain away!";
  clearInterval(danceInt);
  danceInt = setInterval(function(){
    danceSec--; if(danceSec<0) danceSec=0;
    let m=String(Math.floor(danceSec/60)).padStart(2,'0'), s=String(danceSec%60).padStart(2,'0');
    document.getElementById('danceTimer').innerText = m+":"+s;
    document.getElementById('danceBar').style.width = ((180-danceSec)/180*100)+"%";
    let si = Math.min(Math.floor(((180-danceSec)/180)*danceSteps.length), danceSteps.length-1);
    document.getElementById('danceStep').innerText = danceSteps[si];
    if(danceSec<=0){ clearInterval(danceInt); danceRunning=false; document.getElementById('danceStep').innerText="You did it!"; document.getElementById('danceMsg').innerText="You danced the pain away! Smile the pain away. Don't carry pain in small body. How do you feel now?"; }
  },1000);
});
document.getElementById('danceStop').addEventListener('click', function(){ clearInterval(danceInt); danceRunning=false; document.getElementById('danceMsg').innerText="Stopped at "+document.getElementById('danceTimer').innerText+". Even 1 minute of dancing counts. Good job."; });

renderExercises();
console.log("MoodSpace by Blessing loaded - separate files");

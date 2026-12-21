const $ = s => document.querySelector(s);
const welcome=$("#welcome"),town=$("#town"),room=$("#room"),roomContent=$("#roomContent");
const places=["garden","toyshop","melody","play","observatory","letters"];
const visited=new Set(JSON.parse(localStorage.getItem("ll-visited")||"[]"));
let stars=Number(localStorage.getItem("ll-stars")||0),audioCtx=null,musicOn=false;
function showScreen(target){[welcome,town,room].forEach(x=>x.classList.add("hidden"));target.classList.remove("hidden");window.scrollTo({top:0,behavior:"smooth"});}
function toast(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2400);}
function updateProgress(){
 $("#progressText").textContent=visited.size+" of 6 places explored";
 $("#progressBar").style.width=(visited.size/6*100)+"%";
 $("#starCount").textContent="✦ "+stars;
 document.querySelectorAll(".place[data-room]").forEach(b=>b.classList.toggle("visited",visited.has(b.dataset.room)));
 if(visited.size===6){$(".place-secret").classList.remove("hidden");toast("A little secret place has appeared! ✨");}
}
function addStars(n=1){stars+=n;localStorage.setItem("ll-stars",stars);updateProgress();toast("You found a little star! ✦");}
$("#enterTown").addEventListener("click",()=>{showScreen(town);updateProgress();});
$("#backWelcome").addEventListener("click",()=>showScreen(welcome));
$("#backTown").addEventListener("click",()=>showScreen(town));
$("#dayToggle").addEventListener("click",()=>{document.body.classList.toggle("night-mode");$("#dayToggle span").textContent=document.body.classList.contains("night-mode")?"day mode":"night mode";});
const templates={
 garden:`<div class="room-emoji">🌷</div><h2>The Garden of Roses</h2><p class="room-sub">A garden where every rose keeps a secret.</p><p class="room-text">Some roses bloom only after dark. Touch each bud and see what it has been hiding.</p><div class="flower-pot"><button data-bloom="🌷">🌱</button><button data-bloom="🌼">🌱</button><button data-bloom="🌸">🌱</button><button data-bloom="🪻">🌱</button></div><div class="result-box" id="gardenResult">4 little flowers are waiting for you.</div>`,
 toyshop:`<div class="room-emoji">🧸</div><h2>The Dollhouse</h2><p class="room-sub">A dollhouse full of beautiful little secrets.</p><p class="room-text">Choose a keepsake from the cabinet. Every little thing has been waiting to be found.</p><div class="choice-row"><button class="choice-btn" data-gift="a sleepy bunny plushie 🐰">Bunny plushie</button><button class="choice-btn" data-gift="a tiny star pillow ⭐">Star pillow</button><button class="choice-btn" data-gift="a pocket-sized teddy bear 🧸">Tiny teddy</button><button class="choice-btn" data-gift="a little music box 🎁">Music box</button></div><div class="result-box hidden" id="toyResult"></div>`,
 melody:`<div class="room-emoji">🎶</div><h2>The Symphony Room</h2><p class="room-sub">A quiet room where the music never quite fades.</p><p class="room-text">Touch each note and piece together the melody hidden in the silence.</p><div class="choice-row melody-notes"><button class="choice-btn" data-note="C">♪</button><button class="choice-btn" data-note="E">♫</button><button class="choice-btn" data-note="G">♬</button><button class="choice-btn" data-note="C2">♩</button></div><div class="melody-stage hidden" id="melodyStage"><div class="screen-stars">✦ ♫ ✧</div><p>Your little melody is complete!</p><small>some things are better when we make them together ♡</small></div>`,
 play:`<div class="room-emoji playground-emoji">🎠</div><h2>The Carousel of Secrets</h2><p class="room-sub">A midnight ride beneath a sky without stars.</p><p class="room-text">The carousel has scattered its little stars. Catch eight before the final bell. Shall we?</p><div class="game-score"><span>✦ <b id="gameScore">0</b> / 8</span><span>♡ <b id="gameTime">20</b>s</span></div><button class="primary-btn" id="startGame">Let’s play! ✦</button><p id="gameStatus" class="room-sub game-status">Your little adventure is waiting.</p><div class="game-field playground-field hidden" id="gameField"><div class="playground-cloud">☁</div><div class="playground-cloud cloud-two">☁</div></div><div class="result-box hidden" id="gameReward"></div>`,
 observatory:`<div class="room-emoji">🔭</div><h2>The Observatory of You</h2><p class="room-sub">A silent observatory beneath an endless, watchful sky.</p><p class="room-text">Make a wish, then touch the falling star. Some wishes seem to find their way back.</p><div class="game-field star-field" id="wishField"><button class="game-star" id="wishStar" style="left:46%;top:42%">✦</button></div><div class="result-box hidden" id="wishResult"></div>`,
 letters:`<div class="room-emoji">💌</div><h2>The Letters You Never Sent</h2><p class="room-sub">Some words were never meant to be forgotten.</p><p class="room-text">There is a letter on the desk. The ink is still fresh.</p><button class="reveal-btn" id="openLetter">Open your letter ♡</button><div class="letter hidden" id="letterText">Hello, pretty girl,<br><br>I made this tiny town because I wanted to leave a little something lovely in your day. I hope you find a corner here that makes you smile, a flower that feels like yours, or a small moment that you want to keep.<br><br>May the world be gentle with you, may your days hold lovely surprises, and may you never run out of reasons to smile.<span class="letter-sign">with a little affection, ♡</span></div>`,
 secret:`<div class="room-emoji">🏡</div><h2>The Secret Nook</h2><p class="room-sub">You found the little place between pages.</p><div class="secret-reward">Not every lovely thing needs a grand reason. Some things are lovely simply because they exist — like this tiny corner, and the person who found it.<br><br>Keep this little star. It's yours. ♡</div><button class="primary-btn" id="secretStar">Keep my star ✦</button>`
};
document.querySelectorAll(".place[data-room]").forEach(btn=>btn.addEventListener("click",()=>{
 const key=btn.dataset.room;if(key==="secret"&&visited.size<6)return;
 if(places.includes(key)){visited.add(key);localStorage.setItem("ll-visited",JSON.stringify([...visited]));}
 roomContent.innerHTML=templates[key];showScreen(room);updateProgress();bindRoomActions();
}));
function bindRoomActions(){
 document.querySelectorAll("[data-bloom]").forEach(b=>b.addEventListener("click",()=>{if(b.classList.contains("bloomed"))return;b.textContent=b.dataset.bloom;b.classList.add("bloomed");$("#gardenResult").textContent="A rose for the one who found this place. ♡ "+document.querySelectorAll(".flower-pot .bloomed").length+"/4 flowers have blossomed.";if(document.querySelectorAll(".flower-pot .bloomed").length===4)addStars(2);}));
 document.querySelectorAll("[data-gift]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-gift]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");const r=$("#toyResult");r.textContent="You unwrapped "+b.dataset.gift+". A tiny present, picked just for you. ♡";r.classList.remove("hidden");}));
 const notes=[...document.querySelectorAll("[data-note]")];let foundNotes=new Set();notes.forEach(b=>b.addEventListener("click",()=>{if(foundNotes.has(b.dataset.note))return;foundNotes.add(b.dataset.note);b.classList.add("selected");if(foundNotes.size===4){$("#melodyStage").classList.remove("hidden");addStars(2);}}));
 const start=$("#startGame");if(start)start.addEventListener("click",startStarGame);
 const wish=$("#wishStar");if(wish)wish.addEventListener("click",()=>{$("#wishResult").textContent="Your wish is on its way. May the universe be a little extra kind to you. ✨";$("#wishResult").classList.remove("hidden");wish.textContent="♡";wish.disabled=true;addStars(1);});
 const letter=$("#openLetter");if(letter)letter.addEventListener("click",()=>{$("#letterText").classList.remove("hidden");letter.textContent="A little note for you ♡";});
 const secret=$("#secretStar");if(secret)secret.addEventListener("click",()=>{addStars(5);secret.textContent="Your star is safe ✦";secret.disabled=true;});
}
function startStarGame(){
 const field=$("#gameField"),status=$("#gameStatus"),start=$("#startGame"),score=$("#gameScore"),timeLabel=$("#gameTime"),reward=$("#gameReward");
 field.innerHTML='<div class="playground-cloud">☁</div><div class="playground-cloud cloud-two">☁</div>';
 field.classList.remove("hidden");reward.classList.add("hidden");start.disabled=true;start.textContent="Catching stars…";
 let caught=0,time=20,finished=false;
 score.textContent="0";timeLabel.textContent=time;status.textContent="Tap the stars as they appear!";
 function finish(won){
  if(finished)return;finished=true;clearInterval(clock);clearInterval(spawner);field.querySelectorAll(".game-star").forEach(x=>x.remove());start.disabled=false;start.textContent="Play again ✦";
  if(won){status.textContent="You caught them all!";reward.innerHTML="A little star collector! ✨<br>You earned <b>3 bonus stars</b> and a carousel full of wishes. ♡";reward.classList.remove("hidden");addStars(3);}
  else{status.textContent="The stars are shy today. Give it another try!";reward.textContent="You caught "+caught+" little stars. Every try counts — keep going, pretty girl. ♡";reward.classList.remove("hidden");}
 }
 function spawn(){
  if(finished)return;
  const s=document.createElement("button");s.className="game-star";s.type="button";s.textContent=["✦","★","✧"][Math.floor(Math.random()*3)];s.setAttribute("aria-label","Catch star");s.style.left=(7+Math.random()*84)+"%";s.style.top=(12+Math.random()*70)+"%";
  s.addEventListener("click",()=>{if(finished||!s.isConnected)return;caught++;score.textContent=caught;s.classList.add("caught-star");s.textContent="♡";setTimeout(()=>s.remove(),130);if(caught>=8)finish(true);});
  field.appendChild(s);setTimeout(()=>{if(s.isConnected)s.remove();},1450);
 }
 spawn();const spawner=setInterval(spawn,720);
 const clock=setInterval(()=>{if(finished)return;time--;timeLabel.textContent=time;if(time<=0)finish(caught>=8);},1000);
}
$("#butterflySecret").addEventListener("click",()=>{toast("The butterfly says: you make this little town brighter. ♡");addStars(1);$("#butterflySecret").classList.add("hidden");});
const bgMusic=$("#bgMusic");
$("#musicToggle").addEventListener("click",async()=>{
 const label=$("#musicToggle span");
 if(!bgMusic)return;
 if(!musicOn){
   try{await bgMusic.play();musicOn=true;label.textContent="music on";$("#musicToggle").setAttribute("aria-label","Pause background music");}
   catch(e){toast("Add the soundtrack file to the assets folder first ♡");}
 }else{
   bgMusic.pause();musicOn=false;label.textContent="music off";$("#musicToggle").setAttribute("aria-label","Play background music");
 }
});
bgMusic?.addEventListener("ended",()=>{musicOn=false;$("#musicToggle span").textContent="music off";});

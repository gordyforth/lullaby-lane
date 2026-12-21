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
 garden:`<div class="room-emoji">🌷</div><h2>Flower Street</h2><p class="room-sub">A little garden, just for you.</p><p class="room-text">The flowers are still sleepy. Tap each one to give it a little water and watch the garden wake up.</p><div class="flower-pot"><button data-bloom="🌷">🌱</button><button data-bloom="🌼">🌱</button><button data-bloom="🌸">🌱</button><button data-bloom="🪻">🌱</button></div><div class="result-box" id="gardenResult">4 little flowers are waiting for you.</div>`,
 toyshop:`<div class="room-emoji">🧸</div><h2>The Little Toy Shop</h2><p class="room-sub">A tiny shop full of lovely things.</p><p class="room-text">Every shelf has a little treasure. Pick a gift to unwrap and see what surprise is waiting inside.</p><div class="choice-row"><button class="choice-btn" data-gift="a sleepy bunny plushie 🐰">Bunny plushie</button><button class="choice-btn" data-gift="a tiny star pillow ⭐">Star pillow</button><button class="choice-btn" data-gift="a pocket-sized teddy bear 🧸">Tiny teddy</button><button class="choice-btn" data-gift="a little music box 🎁">Music box</button></div><div class="result-box hidden" id="toyResult"></div>`,
 melody:`<div class="room-emoji">🎶</div><h2>The Melody Garden</h2><p class="room-sub">A garden that sings when you visit.</p><p class="room-text">Tap the little music notes to wake up the garden. Find all four notes to unlock a tiny melody.</p><div class="choice-row melody-notes"><button class="choice-btn" data-note="C">♪</button><button class="choice-btn" data-note="E">♫</button><button class="choice-btn" data-note="G">♬</button><button class="choice-btn" data-note="C2">♩</button></div><div class="melody-stage hidden" id="melodyStage"><div class="screen-stars">✦ ♫ ✧</div><p>Your little melody is complete!</p><small>some things are better when we make them together ♡</small></div>`,
 play:`<div class="room-emoji">🎠</div><h2>The Playground</h2><p class="room-sub">Catch the falling stars!</p><p class="room-text">Tap as many stars as you can before the little timer runs out. Ready?</p><button class="primary-btn" id="startGame">Start the game ✦</button><p id="gameStatus" class="room-sub">Catch 8 stars to win a bonus!</p><div class="game-field hidden" id="gameField"></div>`,
 observatory:`<div class="room-emoji">🔭</div><h2>Wish Observatory</h2><p class="room-sub">A quiet place beneath a thousand stars.</p><p class="room-text">Think of a wish, then tap the falling star to send it into the universe.</p><div class="game-field star-field" id="wishField"><button class="game-star" id="wishStar" style="left:46%;top:42%">✦</button></div><div class="result-box hidden" id="wishResult"></div>`,
 letters:`<div class="room-emoji">💌</div><h2>The Letter House</h2><p class="room-sub">A little note, folded just for you.</p><p class="room-text">Someone left a letter in the mailbox. It has your name on it.</p><button class="reveal-btn" id="openLetter">Open your letter ♡</button><div class="letter hidden" id="letterText">Hello, pretty girl,<br><br>I made this tiny town because I wanted to leave a little something lovely in your day. I hope you find a corner here that makes you smile, a flower that feels like yours, or a small moment that you want to keep.<br><br>May the world be gentle with you, may your days hold lovely surprises, and may you never run out of reasons to smile.<span class="letter-sign">with a little affection, ♡</span></div>`,
 secret:`<div class="room-emoji">🏡</div><h2>The Secret Nook</h2><p class="room-sub">You found the little place between pages.</p><div class="secret-reward">Not every lovely thing needs a grand reason. Some things are lovely simply because they exist — like this tiny corner, and the person who found it.<br><br>Keep this little star. It's yours. ♡</div><button class="primary-btn" id="secretStar">Keep my star ✦</button>`
};
document.querySelectorAll(".place[data-room]").forEach(btn=>btn.addEventListener("click",()=>{
 const key=btn.dataset.room;if(key==="secret"&&visited.size<6)return;
 if(places.includes(key)){visited.add(key);localStorage.setItem("ll-visited",JSON.stringify([...visited]));}
 roomContent.innerHTML=templates[key];showScreen(room);updateProgress();bindRoomActions();
}));
function bindRoomActions(){
 document.querySelectorAll("[data-bloom]").forEach(b=>b.addEventListener("click",()=>{if(b.classList.contains("bloomed"))return;b.textContent=b.dataset.bloom;b.classList.add("bloomed");$("#gardenResult").textContent="A little bloom for a lovely girl. "+document.querySelectorAll(".flower-pot .bloomed").length+"/4 flowers have blossomed.";if(document.querySelectorAll(".flower-pot .bloomed").length===4)addStars(2);}));
 document.querySelectorAll("[data-gift]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-gift]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");const r=$("#toyResult");r.textContent="You unwrapped "+b.dataset.gift+". A tiny present, picked just for you. ♡";r.classList.remove("hidden");}));
 const notes=[...document.querySelectorAll("[data-note]")];let foundNotes=new Set();notes.forEach(b=>b.addEventListener("click",()=>{if(foundNotes.has(b.dataset.note))return;foundNotes.add(b.dataset.note);b.classList.add("selected");if(foundNotes.size===4){$("#melodyStage").classList.remove("hidden");addStars(2);}}));
 const start=$("#startGame");if(start)start.addEventListener("click",startStarGame);
 const wish=$("#wishStar");if(wish)wish.addEventListener("click",()=>{$("#wishResult").textContent="Your wish is on its way. May the universe be a little extra kind to you. ✨";$("#wishResult").classList.remove("hidden");wish.textContent="♡";wish.disabled=true;addStars(1);});
 const letter=$("#openLetter");if(letter)letter.addEventListener("click",()=>{$("#letterText").classList.remove("hidden");letter.textContent="A little note for you ♡";});
 const secret=$("#secretStar");if(secret)secret.addEventListener("click",()=>{addStars(5);secret.textContent="Your star is safe ✦";secret.disabled=true;});
}
function startStarGame(){
 const field=$("#gameField"),status=$("#gameStatus"),start=$("#startGame");field.innerHTML="";field.classList.remove("hidden");start.disabled=true;let caught=0,time=15;status.textContent="Stars caught: 0 · "+time+" seconds";
 function spawn(){if(time<=0)return;const s=document.createElement("button");s.className="game-star";s.textContent="✦";s.style.left=(5+Math.random()*85)+"%";s.style.top=(8+Math.random()*75)+"%";s.addEventListener("click",()=>{if(!s.isConnected)return;caught++;s.remove();status.textContent="Stars caught: "+caught+" · "+time+" seconds";if(caught>=8){clearInterval(clock);clearInterval(spawner);status.textContent="You did it! 3 bonus stars for you. ✨";addStars(3);start.disabled=false;}});field.appendChild(s);setTimeout(()=>s.remove(),1250);}
 spawn();const spawner=setInterval(spawn,650);const clock=setInterval(()=>{time--;status.textContent="Stars caught: "+caught+" · "+time+" seconds";if(time<=0){clearInterval(clock);clearInterval(spawner);field.innerHTML="";status.textContent=caught>=8?"You won!":"Lovely try! You caught "+caught+" stars. Try again?";start.disabled=false;}},1000);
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

const $ = s => document.querySelector(s);
const welcome=$("#welcome"),town=$("#town"),room=$("#room"),roomContent=$("#roomContent");
const places=["garden","cafe","cinema","play","observatory","letters"];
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
 cafe:`<div class="room-emoji">🍰</div><h2>The Little Café</h2><p class="room-sub">A table for a pretty girl.</p><p class="room-text">Choose a treat from today's tiny menu. The baker will prepare it fresh!</p><div class="choice-row"><button class="choice-btn" data-treat="Strawberry shortcake 🍓">Strawberry cake</button><button class="choice-btn" data-treat="Vanilla macarons 🤍">Vanilla macarons</button><button class="choice-btn" data-treat="Cinnamon roll 🍥">Cinnamon roll</button><button class="choice-btn" data-treat="Peach tart 🍑">Peach tart</button></div><div class="result-box hidden" id="cafeResult"></div>`,
 cinema:`<div class="room-emoji">🎞️</div><h2>Cloud Cinema</h2><p class="room-sub">The coziest little screening room.</p><p class="room-text">Pick tonight's feature and settle into your cloud-soft seat.</p><div class="choice-row"><button class="choice-btn" data-film="A soft-hearted romance">Romance</button><button class="choice-btn" data-film="A whimsical fantasy">Fantasy</button><button class="choice-btn" data-film="A silly comedy">Comedy</button><button class="choice-btn" data-film="A mysterious adventure">Mystery</button></div><div class="cinema-screen hidden" id="cinemaScreen"><div class="screen-stars">✦ ✧ ✦</div><p id="filmTitle">Now showing</p><small>please enjoy the show ♡</small></div>`,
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
 document.querySelectorAll("[data-treat]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-treat]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");const r=$("#cafeResult");r.textContent="Freshly made: "+b.dataset.treat+". A little treat, just for you. ♡";r.classList.remove("hidden");}));
 document.querySelectorAll("[data-film]").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll("[data-film]").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");$("#filmTitle").textContent="Now showing: "+b.dataset.film;$("#cinemaScreen").classList.remove("hidden");}));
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
let musicTimer=null;
$("#musicToggle").addEventListener("click",()=>{
 musicOn=!musicOn;const label=$("#musicToggle span");
 if(musicOn){try{audioCtx=new(window.AudioContext||window.webkitAudioContext)();const notes=[261.63,329.63,392,329.63];let i=0;const play=()=>{if(!musicOn||!audioCtx)return;const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type="sine";o.frequency.value=notes[i++%notes.length];g.gain.setValueAtTime(.0001,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.025,audioCtx.currentTime+.08);g.gain.exponentialRampToValueAtTime(.0001,audioCtx.currentTime+.8);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+.85);musicTimer=setTimeout(play,1050);};play();}catch(e){musicOn=false;}}
 else{clearTimeout(musicTimer);if(audioCtx){audioCtx.close();audioCtx=null;}}
 label.textContent=musicOn?"music on":"music off";
});
updateProgress();
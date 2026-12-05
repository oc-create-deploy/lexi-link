import './style.css';
import {Capacitor} from '@capacitor/core';
import {Haptics,ImpactStyle} from '@capacitor/haptics';
import {Game,MODES} from './game.js';
import {Renderer} from './render.js';
import {AudioFX} from './audio.js';
const $=id=>document.getElementById(id),canvas=$('world'),renderer=new Renderer(canvas),audio=new AudioFX();
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('whippop:'+key))??fallback;}catch{return fallback;}};
const write=(key,value)=>{try{localStorage.setItem('whippop:'+key,JSON.stringify(value));}catch{}};
let prefs=read('prefs',{sound:true,haptics:true,calm:matchMedia('(prefers-reduced-motion: reduce)').matches}),records=read('records',{}),level=read('level',1),game=null,paused=false,frame=0,last=0,acc=0,drag=null,hasDragged=false,overlayKind='',hintTime=0;
renderer.resize();addEventListener('resize',()=>renderer.resize());
function applyPrefs(){audio.enabled=prefs.sound;renderer.calm=prefs.calm;for(const key of ['sound','haptics','calm'])$(key).checked=prefs[key];}
applyPrefs();
function haptic(){if(!prefs.haptics)return;if(Capacitor.isNativePlatform())void Haptics.impact({style:ImpactStyle.Light}).catch(()=>{});else navigator.vibrate?.(8);}
function event(kind,e){if(kind==='crack'){audio.play('crack',e.power);renderer.text({x:195,y:485},`CRACK! Mach ${e.mach.toFixed(1)}`);haptic();}
 if(kind==='hit'||kind==='topple'){renderer.burst(e,kind==='hit'?9:15);if(kind==='hit')audio.play('pop',.3);}
 if(kind==='pop'){renderer.burst(e,24);renderer.text(e,e.combo>1?`${e.combo}× COMBO`:`+${e.points}`);audio.play('pop',Math.min(1,e.combo*.2));haptic();}
 if(kind==='bomb'){renderer.burst({...e,color:0},26);audio.play('miss');}
 if(kind==='miss'){$('announcement').textContent=e.reason;audio.play('miss');renderer.text({x:195,y:255},e.reason);}
 if(kind==='finish'){const old=records[game.mode]||0;records[game.mode]=Math.max(old,e.score);write('records',records);if(e.win&&game.mode==='tower'){level=Math.max(level,game.level+1);write('level',level);}audio.play(e.win?'win':'miss');game.whip.release();drag=null;setTimeout(()=>{if(game?.status!=='playing')showResult(e,old);},600);}
}
function start(mode,nextLevel=mode==='tower'?level:1){game?.dispose();game=new Game(mode,nextLevel,event);paused=false;acc=0;drag=null;hasDragged=false;hintTime=0;renderer.particles=[];renderer.floaters=[];$('home').hidden=true;$('overlay').hidden=true;$('preferences').hidden=true;$('hud').hidden=false;$('game-bottom').hidden=false;$('instruction').hidden=false;$('instruction').innerHTML='<strong>Hold the whip’s base</strong><span>Flick back sharply. Only a supersonic tip can hit.</span>';$('mode-label').textContent=MODES[mode].name.toUpperCase();$('goal').textContent=mode==='tower'?'Clear every block off the platform':mode==='fruit'?'45 seconds · Three misses or bombs':'60 seconds · Keep rascals inside the lines';audio.unlock();audio.play('pop');}
function home(){game?.dispose();game=null;drag=null;paused=false;$('home').hidden=false;$('overlay').hidden=true;$('hud').hidden=true;$('instruction').hidden=true;$('game-bottom').hidden=true;$('progress').textContent=level>1?`Tower Tumble · Level ${level} ready`:'All three playgrounds. No waiting.';}
const star='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="m20 3 5 11 12 2-9 9 2 12-10-6-10 6 2-12-9-9 12-2Z"/></svg>';
function sheet(title,copy,primary,kind,details='',stars=0){overlayKind=kind;$('sheet-title').textContent=title;$('sheet-copy').textContent=copy;$('primary').textContent=primary;$('sheet-details').textContent=details;$('sheet-art').innerHTML=star.repeat(stars);$('sheet-art').hidden=!stars;$('secondary').textContent='Back to playgrounds';$('overlay').hidden=false;}
function pause(){if(!game||game.status!=='playing'||paused)return;paused=true;drag=null;game.whip.release();sheet('Take a breather','Your whip and your mischief can wait.','Keep playing','pause',`${MODES[game.mode].name} · ${game.score} points`);audio.suspend();}
function showResult(e,old){const title=e.win?(game.mode==='tower'?'Tower toppled!':'What a flurry!'):'Nice mischief!';const copy=e.win?(game.mode==='tower'?'Every block is off the stage. Ready for a trickier stack?':'That was some seriously snappy work.'):'Three chances used. A fresh playground is one tap away.';sheet(title,copy,e.win&&game.mode==='tower'?'Next tower':'Play again','result',`${e.score.toLocaleString()} points · Best ${Math.max(old,e.score).toLocaleString()}${game.mode==='tower'?` · ${game.cracks} cracks`:''}`,e.win?e.stars:0);$('announcement').textContent=title+' '+e.score+' points';}
for(const btn of document.querySelectorAll('[data-mode]'))btn.onclick=()=>start(btn.dataset.mode);
$('pause').onclick=pause;$('primary').onclick=()=>{audio.unlock();if(overlayKind==='pause'||overlayKind==='help'){paused=false;$('overlay').hidden=true;}else if(game){const m=game.mode,l=game.level+(game.status==='won'&&m==='tower'?1:0);start(m,l);}};$('secondary').onclick=home;
$('help').onclick=()=>{if(!game||game.status!=='playing')return;paused=true;game.whip.release();drag=null;sheet('Flick. Reverse. POP!','Hold the glowing ring at the whip’s base. Your finger moves it directly—there is no handle or lever. Swing across the lower area, then quickly reverse direction. The wave runs up to the free tip. Targets react only when its measured simulation speed exceeds Mach 1 and makes a crack. Slow contact does nothing.','Got it','help');};
$('settings').onclick=()=>{$('preferences').hidden=false;};$('close-settings').onclick=()=>{$('preferences').hidden=true;};for(const key of ['sound','haptics','calm'])$(key).onchange=()=>{prefs[key]=$(key).checked;write('prefs',prefs);applyPrefs();};
canvas.addEventListener('pointerdown',e=>{if(!game||paused||game.status!=='playing'||drag!==null)return;const p=renderer.point(e);if(game.whip.grab(p.x,p.y)){drag=e.pointerId;canvas.setPointerCapture(e.pointerId);audio.unlock();hasDragged=true;$('instruction').hidden=true;}else if(!hasDragged){$('instruction').innerHTML='<strong>Start on the glowing ring</strong><span>Drag the whip’s base in the lower area.</span>';}});
canvas.addEventListener('pointermove',e=>{if(e.pointerId===drag){const p=renderer.point(e);game?.whip.move(p.x,p.y);}});function release(e){if(e.pointerId===drag){game?.whip.release();drag=null;}}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();audio.suspend();}last=0;acc=0;});addEventListener('blur',()=>{if(game&&!$('overlay').hidden)return;pause();});addEventListener('keydown',e=>{if(e.key==='Escape')pause();});
function loop(now){const dt=Math.min((now-last)/1000||0,1/20);last=now;if(game&&!paused&&game.status==='playing'){acc+=dt;let n=0;while(acc>=1/120&&n++<7){game.step(1/120);acc-=1/120;}hintTime+=dt;if(hasDragged&&hintTime>12)$('instruction').hidden=true;$('score').textContent=game.score.toLocaleString();$('tip-speed').textContent=`Mach ${game.machDisplay.toFixed(1)}`;$('tip-speed').classList.toggle('supersonic',game.whip.crackGlow>0);$('metric').textContent=game.mode==='tower'?`LEVEL ${game.level}`:`${Math.ceil(Math.max(0,game.duration-game.time))}s · ${game.lives}/3`;if(game.mode==='tower')$('goal').textContent=`${game.targets.filter(t=>!t.cleared).length} blocks left · ${game.cracks} cracks`;}
 renderer.draw(game,dt,now/1000);frame=requestAnimationFrame(loop);}
// QA observes the real simulation; no state injection or gameplay bypass.
if(import.meta.env.DEV||new URLSearchParams(location.search).has('observe'))window.whipObserve=()=>({state:game?.snapshot()??{status:'menu'},paused,prefs:{...prefs},records:{...records}});
requestAnimationFrame(loop);home();

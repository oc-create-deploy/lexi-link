import Matter from 'matter-js';
import {Whip,segmentCircle,clamp} from './whip.js';
const {Engine,Bodies,Body,Composite}=Matter;
export const MODES={tower:{name:'Tower Tumble',verb:'Topple the whole tower',color:'#ef654e'},fruit:{name:'Fruit Flurry',verb:'Pop fruit. Dodge the bombs.',color:'#169c95'},rush:{name:'Critter Rush',verb:'Keep the little rascals back',color:'#7757b8'}};
export class Game {
 constructor(mode='tower',level=1,onEvent=()=>{},rng=Math.random){this.mode=mode;this.level=level;this.event=onEvent;this.rng=rng;this.whip=new Whip();this.engine=Engine.create({gravity:{x:0,y:1.5}});this.targets=[];this.time=0;this.spawnClock=0;this.score=0;this.combo=0;this.lastHit=-10;this.lives=3;this.status='playing';this.hitTimes=new Map();this.lastControl=-10;this.cracks=0;this.crackCooldown=0;this.settle=0;this.total=0;this.missed=0;this.duration=mode==='fruit'?45:60;
 if(mode==='tower')this.makeTower();else{this.engine.gravity.y=mode==='fruit'?1.2:0;this.spawnClock=.6;}
 }
 add(x,y,w=34,h=34,kind='block',extra={}){const body=kind==='block'?Bodies.rectangle(x,y,w,h,{chamfer:{radius:5},restitution:.15,friction:.55,density:.002}):Bodies.circle(x,y,w/2,{restitution:.3,frictionAir:0});const target={id:body.id,body,kind,w,h,color:Math.floor(this.rng()*4),hit:false,cleared:false,born:this.time,...extra};this.targets.push(target);Composite.add(this.engine.world,body);return target;}
 makeTower(){const floor=Bodies.rectangle(195,552,260,30,{isStatic:true,friction:.6});Composite.add(this.engine.world,floor);this.platform=floor;const rows=3+Math.min(3,Math.floor((this.level-1)/3));const variant=(this.level-1)%3;
 for(let row=0;row<rows;row++){if(variant===1&&row===rows-1){this.add(195,519-row*35,140,30);continue;}const count=variant===0?rows-row:variant===1?(row===rows-1?3:2):3;for(let col=0;col<count;col++){let x=195+(col-(count-1)/2)*35;if(variant===1&&row<rows-1)x=195+(col===0?-53:53);this.add(x,519-row*35,33,33);}}
 this.total=this.targets.length;this.duration=0;
 }
 spawn(){if(this.mode==='fruit'){const bomb=this.time>6&&this.rng()<.15;const t=this.add(55+this.rng()*280,770,42,42,bomb?'bomb':'fruit');Body.setVelocity(t.body,{x:(195-t.body.position.x)*.012+(this.rng()-.5)*2,y:-14-this.rng()*5});Body.setAngularVelocity(t.body,(this.rng()-.5)*.09);}else{const side=this.rng()<.5;const t=this.add(side?-32:422,310+this.rng()*145,44,44,'critter',{direction:side?1:-1});Body.setVelocity(t.body,{x:(side?1:-1)*(1.2+this.time*.025),y:0});}this.total++;}
 step(dt){if(this.status!=='playing')return;this.time+=dt;this.crackCooldown=Math.max(0,this.crackCooldown-dt);const motion=this.whip.step(dt);if(this.whip.held)this.lastControl=this.time;Engine.update(this.engine,dt*1000);
 if(this.whip.held&&motion.speed>1500&&this.crackCooldown===0){this.cracks++;this.crackCooldown=.5;this.event('crack',{x:motion.b.x,y:motion.b.y,power:clamp(motion.speed/3000,0,1)});}
 for(const t of this.targets){if(t.cleared)continue;const p=t.body.position;
 if(this.time-this.lastControl<.65&&motion.speed>680&&segmentCircle(motion.a,motion.b,p,t.w*.58+7)&&this.time-(this.hitTimes.get(t.id)??-10)>.25){this.hitTimes.set(t.id,this.time);this.hit(t,motion);}
 if(t.cleared)continue;
 if(this.mode==='tower'&&(p.y>600||p.x<20||p.x>370)){t.cleared=true;Composite.remove(this.engine.world,t.body);this.score+=75;this.event('topple',{x:p.x,y:Math.min(p.y,580),color:t.color});}
 if(this.mode==='fruit'&&p.y>810&&this.time-t.born>.7){t.cleared=true;Composite.remove(this.engine.world,t.body);if(t.kind!=='bomb')this.loseLife('Missed fruit');}
 if(this.mode==='rush'&&((t.direction>0&&p.x>350)||(t.direction<0&&p.x<40))){t.cleared=true;Composite.remove(this.engine.world,t.body);this.loseLife('A rascal slipped through');}
 }
 if(this.mode!=='tower'){this.spawnClock-=dt;if(this.spawnClock<=0){this.spawn();this.spawnClock=this.mode==='fruit'?.65+this.rng()*.5:Math.max(.55,1.6-this.time*.016);}if(this.time>=this.duration&&this.status==='playing')this.finish(true);this.targets=this.targets.filter(t=>!t.cleared);}
 else if(this.targets.every(t=>t.cleared)){this.settle+=dt;if(this.settle>.45)this.finish(true);}
 }
 hit(t,motion){const p=t.body.position;if(t.kind==='block'){t.strikes=(t.strikes||0)+1;if(t.strikes>=2){t.cleared=true;Composite.remove(this.engine.world,t.body);this.score+=75;this.event('topple',{x:p.x,y:p.y,color:t.color});return;}const dx=motion.b.x-motion.a.x,dy=motion.b.y-motion.a.y,n=Math.hypot(dx,dy)||1;Body.setVelocity(t.body,{x:clamp(dx/n*motion.speed*.009,-24,24),y:clamp(dy/n*motion.speed*.007-3,-22,16)});Body.setAngularVelocity(t.body,(dx>=0?1:-1)*.22);if(!t.hit){this.score+=25;t.hit=true;}this.event('hit',{x:p.x,y:p.y,color:t.color});return;}
 t.cleared=true;Composite.remove(this.engine.world,t.body);if(t.kind==='bomb'){this.combo=0;this.loseLife('Oops! That was a bomb');this.event('bomb',{x:p.x,y:p.y});return;}
 this.combo=this.time-this.lastHit<1.4?this.combo+1:1;this.lastHit=this.time;const points=100*Math.min(5,this.combo);this.score+=points;this.event('pop',{x:p.x,y:p.y,color:t.color,kind:t.kind,points,combo:this.combo});
 }
 loseLife(reason){this.lives=Math.max(0,this.lives-1);this.missed++;this.combo=0;this.event('miss',{reason});if(!this.lives)this.finish(false);}
 finish(win){if(this.status!=='playing')return;this.status=win?'won':'lost';this.event('finish',{win,score:this.score,stars:this.mode==='tower'?this.cracks<=5?3:this.cracks<=10?2:1:this.lives});}
 snapshot(){return {mode:this.mode,level:this.level,status:this.status,score:this.score,lives:this.lives,time:this.time,cracks:this.cracks,remaining:this.targets.filter(t=>!t.cleared).length,targets:this.targets.filter(t=>!t.cleared).map(t=>({id:t.id,x:t.body.position.x,y:t.body.position.y,kind:t.kind})),pommel:{...this.whip.pommel},tip:{...this.whip.nodes.at(-1)},tipSpeed:this.whip.tipSpeed};}
 dispose(){Composite.clear(this.engine.world,false);Engine.clear(this.engine);}
}

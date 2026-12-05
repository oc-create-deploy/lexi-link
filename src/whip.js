export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r;}
// Position-based tapered rope. A moving rigid handle pins the heavy end;
// progressively lighter particles transmit the handle wave toward the free tip.
export class Whip {
 constructor(x=195,y=590){this.reset(x,y);}
 reset(x,y){this.pommel={x,y};this.target={x,y};this.angle=-Math.PI*.65;this.handleLength=43;this.nodes=Array.from({length:33},(_,i)=>{const t=i/32;const px=x-25-Math.sin(t*2.9)*105,py=y-36-t*245;return {x:px,y:py,px,py,inv:1+i*.25};});this.tipSpeed=0;this.held=false;this.energy=0;this.cooldown=0;this.length=288;this.segment=this.length/32;}
 grab(x,y){if(Math.hypot(x-this.pommel.x,y-this.pommel.y)>56)return false;this.held=true;this.move(x,y);return true;}
 move(x,y){this.target={x:clamp(x,25,365),y:clamp(y,260,665)};}
 release(){this.held=false;}
 step(dt){const old={...this.pommel};this.pommel.x+=(this.target.x-this.pommel.x)*.38;this.pommel.y+=(this.target.y-this.pommel.y)*.38;
 const vx=(this.pommel.x-old.x)/dt,vy=(this.pommel.y-old.y)/dt,speed=Math.hypot(vx,vy);
 if(speed>45){const desired=Math.atan2(vy,vx)-Math.PI;let delta=Math.atan2(Math.sin(desired-this.angle),Math.cos(desired-this.angle));this.angle+=clamp(delta,-.24,.24);}
 const root={x:this.pommel.x+Math.cos(this.angle)*this.handleLength,y:this.pommel.y+Math.sin(this.angle)*this.handleLength};
 const tip=this.nodes.at(-1),before={x:tip.x,y:tip.y};this.previousTip=before;
 for(let i=1;i<this.nodes.length;i++){const n=this.nodes[i],dx=clamp((n.x-n.px)*.994,-60,60),dy=clamp((n.y-n.py)*.994,-60,60);n.px=n.x;n.py=n.y;n.x+=dx;n.y+=dy+620*dt*dt;}
 for(let k=0;k<14;k++){Object.assign(this.nodes[0],{x:root.x,y:root.y,px:root.x,py:root.y});for(let i=1;i<this.nodes.length;i++){const a=this.nodes[i-1],b=this.nodes[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,diff=(d-this.segment)/d;const wa=i===1?0:a.inv,wb=b.inv,sum=wa+wb;a.x+=dx*diff*wa/sum;a.y+=dy*diff*wa/sum;b.x-=dx*diff*wb/sum;b.y-=dy*diff*wb/sum;}}
 this.tipSpeed=Math.hypot(tip.x-before.x,tip.y-before.y)/dt;this.energy=Math.max(clamp(this.tipSpeed/2300,0,1),this.energy-dt*2.5);this.cooldown=Math.max(0,this.cooldown-dt);return {a:before,b:{x:tip.x,y:tip.y},speed:this.tipSpeed,handleSpeed:speed};
 }
}

export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r;}
// Finger directly pins the heavy end. No handle, angle or lever offset.
// Progressively lighter particles transmit the wave toward the free tip.
export class Whip {
 constructor(x=195,y=620){this.reset(x,y);}
 reset(x,y){this.base={x,y};this.target={x,y};this.nodes=Array.from({length:37},(_,i)=>{const t=i/36,px=x-Math.sin(t*3.1)*130,py=y-t*310;return {x:px,y:py,px,py,inv:1+i*.25};});this.tipSpeed=0;this.held=false;this.energy=0;this.cooldown=0;this.length=360;this.segment=this.length/36;}
 grab(x,y){if(Math.hypot(x-this.base.x,y-this.base.y)>56)return false;this.held=true;this.move(x,y);return true;}
 move(x,y){this.target={x:clamp(x,25,365),y:clamp(y,455,665)};}
 release(){this.held=false;}
 step(dt){const old={...this.base};this.base.x=this.target.x;this.base.y=this.target.y;
 const speed=Math.hypot(this.base.x-old.x,this.base.y-old.y)/dt,root=this.base;
 const tip=this.nodes.at(-1),before={x:tip.x,y:tip.y};this.previousTip=before;
 for(let i=1;i<this.nodes.length;i++){const n=this.nodes[i],dx=clamp((n.x-n.px)*.994,-60,60),dy=clamp((n.y-n.py)*.994,-60,60);n.px=n.x;n.py=n.y;n.x+=dx;n.y+=dy+620*dt*dt;}
 for(let k=0;k<16;k++){Object.assign(this.nodes[0],{x:root.x,y:root.y,px:root.x,py:root.y});for(let i=1;i<this.nodes.length;i++){const a=this.nodes[i-1],b=this.nodes[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,diff=(d-this.segment)/d;const wa=i===1?0:a.inv,wb=b.inv,sum=wa+wb;a.x+=dx*diff*wa/sum;a.y+=dy*diff*wa/sum;b.x-=dx*diff*wb/sum;b.y-=dy*diff*wb/sum;if(b.y>710)b.y=710;}}
 this.tipSpeed=Math.hypot(tip.x-before.x,tip.y-before.y)/dt;this.energy=Math.max(clamp(this.tipSpeed/2300,0,1),this.energy-dt*2.5);this.cooldown=Math.max(0,this.cooldown-dt);return {a:before,b:{x:tip.x,y:tip.y},speed:this.tipSpeed,baseSpeed:speed};
 }
}

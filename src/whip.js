export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Simulation units: 3 m rope drawn at 120 logical px/m. Physical time is seconds.
export const PIXELS_PER_METER=120;
export const SPEED_OF_SOUND=343; // m/s, dry air near 20 °C
export const WHIP_LENGTH_METERS=3;
export function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r;}
export function segmentBox(a,b,c,w,h,angle=0,pad=3){const co=Math.cos(angle),si=Math.sin(angle),local=p=>({x:(p.x-c.x)*co+(p.y-c.y)*si,y:-(p.x-c.x)*si+(p.y-c.y)*co});a=local(a);b=local(b);let near=0,far=1;for(const [key,half]of [['x',w/2+pad],['y',h/2+pad]]){const d=b[key]-a[key];if(Math.abs(d)<1e-8){if(Math.abs(a[key])>half)return false;continue;}let t1=(-half-a[key])/d,t2=(half-a[key])/d;if(t1>t2)[t1,t2]=[t2,t1];near=Math.max(near,t1);far=Math.min(far,t2);if(near>far)return false;}return true;}
// Weighted position-based rope, with a very light fiber cracker at its free end.
// 16 physical substeps resolve brief tip-speed peaks; no fake speed multiplier.
export class Whip {
 constructor(x=195,y=620){this.reset(x,y);}
 reset(x,y){this.base={x,y};this.target={x,y};this.length=WHIP_LENGTH_METERS*PIXELS_PER_METER;this.segment=this.length/36;let px=x,py=y;this.nodes=Array.from({length:37},(_,i)=>{const t=i/36;if(i){const a=-2.4+1.8*t;px+=Math.cos(a)*this.segment;py+=Math.sin(a)*this.segment;}return {x:px,y:py,px,py,inv:Math.pow(1+t*9,5)};});this.tipSpeed=0;this.tipSpeedMps=0;this.mach=0;this.held=false;this.energy=0;this.crackGlow=0;this.wasSupersonic=false;this.crackCooldown=0;this.sinceCrack=100;}
 grab(x,y){if(Math.hypot(x-this.base.x,y-this.base.y)>56)return false;this.held=true;this.move(x,y);return true;}
 move(x,y){this.target={x:clamp(x,25,365),y:clamp(y,455,665)};}
 release(){this.held=false;}
 step(dt){const old={...this.base},to={...this.target},substeps=16,h=dt/substeps,damping=Math.pow(.997,dt/(1/120)/substeps),sweeps=[],cracks=[];let peak=0;
 for(let step=1;step<=substeps;step++){
 const root={x:old.x+(to.x-old.x)*step/substeps,y:old.y+(to.y-old.y)*step/substeps};const tip=this.nodes.at(-1),before={x:tip.x,y:tip.y};
 for(let i=1;i<this.nodes.length;i++){const n=this.nodes[i],x=n.x,y=n.y;n.x+=(n.x-n.px)*damping;n.y+=(n.y-n.py)*damping+9.81*PIXELS_PER_METER*h*h;n.px=x;n.py=y;}
 for(let k=0;k<12;k++){Object.assign(this.nodes[0],{x:root.x,y:root.y,px:root.x,py:root.y});for(let i=1;i<this.nodes.length;i++){const a=this.nodes[i-1],b=this.nodes[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,diff=(d-this.segment)/d,wa=i===1?0:a.inv,wb=b.inv,sum=wa+wb;a.x+=dx*diff*wa/sum;a.y+=dy*diff*wa/sum;b.x-=dx*diff*wb/sum;b.y-=dy*diff*wb/sum;if(b.y>710)b.y=710;}}
 const after={x:tip.x,y:tip.y},speed=Math.hypot(after.x-before.x,after.y-before.y)/h,speedMps=speed/PIXELS_PER_METER,mach=speedMps/SPEED_OF_SOUND,supersonic=mach>1;
 this.crackCooldown=Math.max(0,this.crackCooldown-h);this.sinceCrack+=h;
 if(supersonic&&!this.wasSupersonic&&this.crackCooldown===0){this.sinceCrack=0;this.crackCooldown=.08;this.crackGlow=.12;cracks.push({x:after.x,y:after.y,mach,speedMps});}
 if(supersonic&&this.sinceCrack<.08)sweeps.push({a:before,b:after,speed,speedMps,mach,supersonic:true,cracked:true});
 this.wasSupersonic=supersonic;peak=Math.max(peak,speedMps);this.previousTip=before;
 }
 this.base=to;this.tipSpeedMps=peak;this.tipSpeed=peak*PIXELS_PER_METER;this.mach=peak/SPEED_OF_SOUND;this.energy=clamp(this.mach,0,1);this.crackGlow=Math.max(0,this.crackGlow-dt);return {sweeps,cracks,mach:this.mach,speedMps:peak};
 }
}

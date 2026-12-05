export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Simulation units: 3 m rope drawn at 120 logical px/m. Physical time is seconds.
export const PIXELS_PER_METER=120;
export const SPEED_OF_SOUND=343; // m/s, dry air near 20 °C
export const WHIP_LENGTH_METERS=3;
export function segmentCircle(a,b,c,r){const dx=b.x-a.x,dy=b.y-a.y,t=clamp(((c.x-a.x)*dx+(c.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(a.x+t*dx-c.x,a.y+t*dy-c.y)<=r;}
export function segmentBox(a,b,c,w,h,angle=0,pad=3){const co=Math.cos(angle),si=Math.sin(angle),local=p=>({x:(p.x-c.x)*co+(p.y-c.y)*si,y:-(p.x-c.x)*si+(p.y-c.y)*co});a=local(a);b=local(b);let near=0,far=1;for(const [key,half]of [['x',w/2+pad],['y',h/2+pad]]){const d=b[key]-a[key];if(Math.abs(d)<1e-8){if(Math.abs(a[key])>half)return false;continue;}let t1=(-half-a[key])/d,t2=(half-a[key])/d;if(t1>t2)[t1,t2]=[t2,t1];near=Math.max(near,t1);far=Math.min(far,t2);if(near>far)return false;}return true;}
// Planar discrete elastic rod: inextensible centreline, tapered mass and EI.
// Effective braided-leather parameters are explicit approximations, not measured data.
export const ROD={density:900,youngModulus:5e7,baseRadius:.006,tipRadius:.00006,airDensity:1.225,dragCoefficient:.35};
export function normalizeRigidity(value){const n=Number(value);return Number.isFinite(n)?clamp(n,-100,100):0;}
export function rigidityMultiplier(value){return 2**(normalizeRigidity(value)*3/100);}
export function rodSection(t){const radius=ROD.baseRadius*(1-t)+ROD.tipRadius*t;return {radius,area:Math.PI*radius**2,bendingRigidity:ROD.youngModulus*Math.PI*radius**4/4};}
// XPBD angle constraint with zero intrinsic curvature. EI scales as radius^4.
function bend(a,b,c,compliance,h,lambda){
 const ux=b.x-a.x,uy=b.y-a.y,vx=c.x-b.x,vy=c.y-b.y,u2=ux*ux+uy*uy,v2=vx*vx+vy*vy;
 if(u2<1e-8||v2<1e-8)return lambda;
 const angle=Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy);
 const ga={x:-uy/u2,y:ux/u2},gc={x:-vy/v2,y:vx/v2},gb={x:-ga.x-gc.x,y:-ga.y-gc.y};
 const alpha=compliance/(h*h),den=a.inv*(ga.x**2+ga.y**2)+b.inv*(gb.x**2+gb.y**2)+c.inv*(gc.x**2+gc.y**2)+alpha;
 const dl=(-angle-alpha*lambda)/den;
 a.x+=a.inv*ga.x*dl;a.y+=a.inv*ga.y*dl;b.x+=b.inv*gb.x*dl;b.y+=b.inv*gb.y*dl;c.x+=c.inv*gc.x*dl;c.y+=c.inv*gc.y*dl;
 return lambda+dl;
}
// 16 physical substeps resolve brief tip-speed peaks; no fake speed multiplier.
export class Whip {
 constructor(x=195,y=620){this.rigidity=0;this.reset(x,y);}
 setRigidity(value){this.rigidity=normalizeRigidity(value);this.rigidityScale=rigidityMultiplier(this.rigidity);}
 reset(x,y){this.setRigidity(this.rigidity);this.base={x,y};this.target={x,y};this.handleLength=40;this.handleAngle=-Math.PI/2;this.handleHeading=this.handleAngle;this.length=WHIP_LENGTH_METERS*PIXELS_PER_METER;this.segment=this.length/36;let px=x,py=y-this.handleLength;this.nodes=Array.from({length:37},(_,i)=>{const t=i/36;if(i){const a=-2.4+1.8*t;px+=Math.cos(a)*this.segment;py+=Math.sin(a)*this.segment;}return {x:px,y:py,px,py,inv:i?1/(ROD.density*rodSection(t).area*(this.segment/PIXELS_PER_METER)):0,radius:rodSection(t).radius,bendingRigidity:rodSection(t).bendingRigidity};});this.tipSpeed=0;this.tipSpeedMps=0;this.mach=0;this.held=false;this.energy=0;this.crackGlow=0;this.wasSupersonic=false;this.crackCooldown=0;this.sinceCrack=100;}
 grab(x,y){if(Math.hypot(x-this.base.x,y-this.base.y)>56)return false;this.held=true;return true;}
 move(x,y){this.target={x:clamp(x,25,365),y:clamp(y,455,665)};}
 release(){this.held=false;}
 handleTip(base=this.base,angle=this.handleAngle){return {x:base.x+Math.cos(angle)*this.handleLength,y:base.y+Math.sin(angle)*this.handleLength};}
 step(dt){const previousAngle=this.handleAngle;const dx=this.target.x-this.base.x,dy=this.target.y-this.base.y;if(Math.hypot(dx,dy)/Math.max(dt,.001)>45)this.handleHeading=Math.atan2(-dy,-dx);const turn=Math.atan2(Math.sin(this.handleHeading-this.handleAngle),Math.cos(this.handleHeading-this.handleAngle));this.handleAngle+=turn*(-Math.expm1(-dt/.018));const old={...this.base},to={...this.target},substeps=16,h=dt/substeps,sweeps=[],cracks=[];let peak=0;
 for(let step=1;step<=substeps;step++){
 const root=this.handleTip({x:old.x+(to.x-old.x)*step/substeps,y:old.y+(to.y-old.y)*step/substeps},previousAngle+(this.handleAngle-previousAngle)*step/substeps);const tip=this.nodes.at(-1),before={x:tip.x,y:tip.y};
 for(let i=1;i<this.nodes.length;i++){const n=this.nodes[i],x=n.x,y=n.y;const vx=(n.x-n.px)/h/PIXELS_PER_METER,vy=(n.y-n.py)/h/PIXELS_PER_METER;
 const tangent=this.nodes[i-1],tx=n.x-tangent.x,ty=n.y-tangent.y,tl=Math.hypot(tx,ty)||1,nx=-ty/tl,ny=tx/tl;
 const vn=vx*nx+vy*ny,drag=ROD.airDensity*ROD.dragCoefficient*n.radius*(this.segment/PIXELS_PER_METER)*n.inv;
 const dv=vn-vn/(1+drag*Math.abs(vn)*h);
 n.x+=(vx-nx*dv)*PIXELS_PER_METER*h;n.y+=(vy-ny*dv)*PIXELS_PER_METER*h+9.81*PIXELS_PER_METER*h*h;n.px=x;n.py=y;}
 const lambdas=new Float64Array(this.nodes.length);
 Object.assign(this.nodes[0],{x:root.x,y:root.y,px:root.x,py:root.y});
 for(let k=0;k<12;k++){
 // Angle gradients use pixels; convert physical EI compliance to pixel units.
 for(let i=1;i<this.nodes.length-1;i++)lambdas[i]=bend(this.nodes[i-1],this.nodes[i],this.nodes[i+1],(this.segment/PIXELS_PER_METER)/(this.nodes[i].bendingRigidity*this.rigidityScale*PIXELS_PER_METER**2),h,lambdas[i]);Object.assign(this.nodes[0],{x:root.x,y:root.y,px:root.x,py:root.y});for(let i=1;i<this.nodes.length;i++){const a=this.nodes[i-1],b=this.nodes[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,diff=(d-this.segment)/d,wa=i===1?0:a.inv,wb=b.inv,sum=wa+wb;a.x+=dx*diff*wa/sum;a.y+=dy*diff*wa/sum;b.x-=dx*diff*wb/sum;b.y-=dy*diff*wb/sum;}}
 const after={x:tip.x,y:tip.y},speed=Math.hypot(after.x-before.x,after.y-before.y)/h,speedMps=speed/PIXELS_PER_METER,mach=speedMps/SPEED_OF_SOUND,supersonic=mach>1;
 this.crackCooldown=Math.max(0,this.crackCooldown-h);this.sinceCrack+=h;
 if(supersonic&&!this.wasSupersonic&&this.crackCooldown===0){this.sinceCrack=0;this.crackCooldown=.08;this.crackGlow=.12;cracks.push({x:after.x,y:after.y,mach,speedMps});}
 if(supersonic&&this.sinceCrack<.08)sweeps.push({a:before,b:after,speed,speedMps,mach,supersonic:true,cracked:true});
 this.wasSupersonic=supersonic;peak=Math.max(peak,speedMps);this.previousTip=before;
 }
 this.base=to;this.tipSpeedMps=peak;this.tipSpeed=peak*PIXELS_PER_METER;this.mach=peak/SPEED_OF_SOUND;this.energy=clamp(this.mach,0,1);this.crackGlow=Math.max(0,this.crackGlow-dt);return {sweeps,cracks,mach:this.mach,speedMps:peak};
 }
}

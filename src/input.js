// Direct 1:1 displacement; off-centre grabs never teleport the base.
export function dragTarget(origin,pointer){return {x:origin.base.x+pointer.x-origin.pointer.x,y:origin.base.y+pointer.y-origin.pointer.y};}

// Time-based input reconstruction: remove event-rate stair steps without changing
// displacement gain. A 12 ms time constant settles 95% within 36 ms.
export class DragMotion {
 constructor(point){this.position={...point};this.target={...point};}
 move(point){this.target={...point};}
 step(dt){const gain=-Math.expm1(-dt/.012);for(const axis of ['x','y']){this.position[axis]+=(this.target[axis]-this.position[axis])*gain;if(Math.abs(this.target[axis]-this.position[axis])<.001)this.position[axis]=this.target[axis];}return {...this.position};}
}

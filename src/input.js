export const DEFAULT_SENSITIVITY=-100;
export function normalizeSensitivity(value){const n=Number(value);return Number.isFinite(n)?Math.max(-200,Math.min(200,n)):DEFAULT_SENSITIVITY;}
// A positive, symmetric control curve: -200 => 1/4x, 0 => 1x, +200 => 4x.
// Scales input displacement only. Never alters measured tip speed or Mach.
export function sensitivityGain(value){return 2**(normalizeSensitivity(value)/100);}
export function dragTarget(origin,pointer,sensitivity){const gain=sensitivityGain(sensitivity);return {x:origin.base.x+(pointer.x-origin.pointer.x)*gain,y:origin.base.y+(pointer.y-origin.pointer.y)*gain};}

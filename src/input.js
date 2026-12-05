// Direct 1:1 displacement; off-centre grabs never teleport the base.
export function dragTarget(origin,pointer){return {x:origin.base.x+pointer.x-origin.pointer.x,y:origin.base.y+pointer.y-origin.pointer.y};}

import {test} from 'node:test';import assert from 'node:assert/strict';
import {dragTarget} from '../src/input.js';import {Whip} from '../src/whip.js';
test('direct displacement ignores removed legacy sensitivity values',()=>{const o={base:{x:195,y:620},pointer:{x:200,y:630}};assert.deepEqual(dragTarget(o,{x:300,y:530},-200),{x:295,y:520});});
test('grabbing the touch ring off centre does not jump the whip base or inject a false flick',()=>{const w=new Whip();assert(w.grab(230,640));assert.deepEqual(w.target,{x:195,y:620});w.step(1/120);assert.deepEqual(w.base,{x:195,y:620});});

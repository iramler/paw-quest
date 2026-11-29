import test from 'node:test';
import assert from 'node:assert/strict';
import { createRng } from '../src/engine/rng.js';
test('same seed reproduces sequence', () => {
 const a=createRng(42), b=createRng(42);
 for(let i=0;i<1000;i++) assert.equal(a(),b());
});
test('different seeds and range', () => {
 const a=createRng(0), b=createRng(1);
 assert.notEqual(a(),b());
 for(let i=0;i<1000;i++){const n=a();assert.ok(n>=0 && n<1);}
});
test('reject invalid seeds', () => {
 for(const seed of [-1,2**32,1.5,NaN,'42']) assert.throws(()=>createRng(seed),RangeError);
});

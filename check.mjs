import assert from 'node:assert/strict'
import {dropsSupply,worldScale,worldDelta,arrivalTime} from './src/combat.ts'
let seed=202606,draws=0
const random=Math.random
try {
 Math.random=()=>{draws++;return (seed=seed*16807%2147483647)/2147483647}
 let count=0
 for(let i=0;i<100000;i++) for(let n=1;n<=8;n++) if(dropsSupply({elite:true,n},i%2===0)) count++
 console.log({draws,count})
 assert.equal(draws,100000)
 assert.ok(Math.abs(count-70000)<600)
 for(const v of [.699999,.7,.700001]){
  Math.random=()=>v
  assert.equal(dropsSupply({elite:true,n:1},false),v<.7)
  assert.equal(dropsSupply({elite:true,n:2},false),false)
 }
 for(const v of [.08499,.085]){
  Math.random=()=>v
  assert.equal(dropsSupply({elite:false,n:2},false),v<.085)
 }
 assert.equal(worldScale,.2)
 assert.equal(worldDelta(9,9),1.8)
 assert.ok(Math.abs(worldDelta(.3,.1)-.22)<1e-6)
 assert.equal(arrivalTime(2.8,9),10)
} finally {Math.random=random}


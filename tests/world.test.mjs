import test from 'node:test'
import assert from 'node:assert/strict'
import {nodes,canEnter,settle} from '../src/world.ts'
import {progress} from '../src/campaign.ts'

test('world uses 30 map locations with the same two routes per reached sector',()=>{
  assert.equal(new Set(nodes.map(n=>`${n.x},${n.z}`)).size,30)
  for(let stage=1;stage<=10;stage++) {
    assert.deepEqual(nodes.filter(n=>canEnter(n,stage)).map(n=>n.id).sort((a,b)=>a-b),Array.from({length:stage*2+1},(_,i)=>i))
  }
})
test('side missions never advance campaign or leak rescues; main victories keep the signal and count',()=>{
  const before={...progress(),stage:4,score:200,saved:5,signal:true}
  const main=nodes.find(n=>n.stage===4&&!n.id)
  const side=nodes.find(n=>n.id===7)
  assert.equal(settle(before,side,2),before)
  assert.equal(settle(before,nodes.at(-1),2),before)
  assert.deepEqual(settle(before,main,2),{...before,stage:5,saved:7})
  const final={...before,stage:10,saved:18}
  assert.equal(settle(final,nodes.find(n=>n.stage===10&&!n.id),2),final)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { save, load } from '../src/campaign.ts'
import { available, completed, complete } from '../src/routes.ts'

test('each campaign stage opens exactly two more routes',()=>{
  for(let stage=1;stage<=10;stage++) {
    for(let id=1;id<=20;id++) assert.equal(available(id,stage),id<=2*stage)
  }
  for(const invalid of [0,-1,1.5,NaN,Infinity,'1']) {
    assert.equal(available(invalid,10),false)
    assert.equal(available(1,invalid),false)
  }
  assert.equal(available(21,10),false)
  assert.equal(available(1,11),false)
})

test('only new unlocked clears persist per mode, without changing the campaign',()=>{
  const slots=new Map(), storage={getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v)}
  const state={stage:6,score:2500,saved:10,signal:true}
  save(storage,'Historia',state)
  assert.deepEqual(completed(storage,'Historia'),[])
  assert.deepEqual(complete(storage,'Historia',1,6),[1])
  const before=new Map(slots)
  for(const id of [1,0,1.5,13,21]) {
    assert.deepEqual(complete(storage,'Historia',id,6),[1])
    assert.deepEqual(slots,before)
  }
  assert.deepEqual(complete(storage,'Historia',12,6),[1,12])
  assert.deepEqual(complete(storage,'Arcade',20,10),[20])
  assert.deepEqual(completed(storage,'Historia'),[1,12])
  assert.deepEqual(completed(storage,'Arcade'),[20])
  assert.deepEqual(load(storage,'Historia'),state)
})

test('malformed saves recover and mixed lists keep only unique valid ids',()=>{
  let raw
  const storage={getItem:()=>raw,setItem:(_,value)=>{raw=value}}
  for(raw of ['{','null','{}']) assert.deepEqual(completed(storage,'Arcade'),[])
  raw='[1,1,0,2.5,"3",20,21,null]'
  assert.deepEqual(completed(storage,'Arcade'),[1,20])
  assert.deepEqual(complete(storage,'Arcade',2,1),[1,20,2])
  assert.deepEqual(completed(storage,'Arcade'),[1,20,2])
})

test('storage failures do not crash play or overwrite unreadable progress',()=>{
  let writes=0
  const storage={getItem(){throw Error('disabled')},setItem(){writes++;throw Error('quota')}}
  assert.deepEqual(completed(storage,'Historia'),[])
  complete(storage,'Historia',1,1)
  assert.equal(writes,0)
  storage.getItem=()=>'[1]'
  assert.deepEqual(complete(storage,'Historia',2,1),[1,2])
  assert.equal(writes,1)
  assert.deepEqual(completed(storage,'Historia'),[1])
})

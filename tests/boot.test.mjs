import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

test('a failed start retries a few times and then asks, even without session storage',async()=>{
  const source=(await readFile(new URL('../index.html',import.meta.url),'utf8')).match(/<script>([\s\S]*?)<\/script>/)[1]
  const boot=storage=>{
    let reloads=0, asked=0
    const run=Function('sessionStorage','location','document','setTimeout',source+';return restart')(storage,{reload:()=>reloads++},
      {createElement:()=>({}),getElementById:()=>({replaceChildren:()=>asked++})},f=>f())
    for(let i=0;i<6;i++) run()
    return [reloads,asked]
  }
  const data=new Map(), open={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)}
  assert.deepEqual(boot(open),[4,2])
  assert.deepEqual(boot({getItem:()=>null,setItem(){throw Error('full')}}),[0,6])
})

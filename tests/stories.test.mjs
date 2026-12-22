import test from 'node:test'
import assert from 'node:assert/strict'
import { stageNames } from '../src/levels.ts'
import { chapters, stories } from '../src/stories.ts'

test('each sector has a chapter and two distinct operations that fit the map',()=>{
  assert.equal(chapters.length,10)
  assert.equal(chapters.length,stageNames.length)
  assert.equal(stories.length,2*chapters.length)
  for(const [field,limit] of Object.entries({chapter:130,title:26,story:130,objective:55,ending:130})) {
    const lines=field==='chapter'?chapters:stories.map(s=>s[field])
    if(field!=='objective') assert.equal(new Set(lines).size,lines.length,field)
    for(const line of lines) {
      assert.equal(typeof line,'string')
      assert.ok(line.trim() && line.length<=limit,`${field}: ${line}`)
    }
  }
})

test('odd operations rescue both civilians, even operations eliminate both elites before extraction',()=>{
  stories.forEach(({objective},index)=>{
    assert.match(objective,index%2===0 ? /^Rescatá a los dos civiles y salí\.$/ : /^Eliminá a los dos subjefes de élite y salí\.$/,`id ${index+1}`)
  })
})

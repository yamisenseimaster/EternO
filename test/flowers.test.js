import test from 'node:test'
import assert from 'node:assert/strict'
import {generateFlower,tulip,lily,sunflower,gerbera} from '../src/math/flowerGenerators.js'

for(const fn of [tulip,lily,sunflower,gerbera]){
  test(fn.name+' surfaces and attributes',()=>{
    for(const u of [0,.5,1]) for(const v of [0,.5,1]){
      assert.ok(fn(u,v,0).toArray().every(Number.isFinite))
    }
    const flower=generateFlower(fn.name)
    for(const [name,data] of Object.entries(flower)){
      const n=data.growthOrder.length
      assert.equal(data.positions.length,n*3)
      assert.equal(data.colors.length,n*3)
      assert.equal(data.uvs.length,n*2)
      assert.ok(Object.values(data).every(a=>a.every(Number.isFinite)))
      assert.ok(data.growthOrder.every(t=>t>=0 && t<=1))
      assert.ok(n>={PTS:40000,HAIR:30000,STREAKS:5000}[name])
      if(name!=='PTS') assert.equal(n%2,0)
    }
  })
}

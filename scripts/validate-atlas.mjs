import fs from 'node:fs';
import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
for(const filename of process.argv[2]?[process.argv[2]]:['atlas.json','tendons.json']){
const base=new URL('../public/models/',import.meta.url),atlas=JSON.parse(fs.readFileSync(new URL(filename,base)));
const ids=new Set(atlas.parts.map(p=>p.id));assert.equal(ids.size,atlas.parts.length);
if(filename==='tendons.json'){
  assert.equal(ids.size,862);
  const tendons=atlas.parts.filter(p=>p.system==='tendon');
  assert.equal(tendons.length,402);
  for(const p of atlas.parts){
    assert.match(p.id,/^za1-[0-9a-f]{16}$/);
    assert.ok(p.sourceObject);
    assert.deepEqual(atlas.concepts.find(c=>c.id===p.conceptId)?.elements,[p.id]);
  }
  for(const side of ['Left','Right']){
    for(const name of ['infraspinatus','long head of biceps brachii','flexor carpi radialis',
      'gluteus medius','rectus femoris','tibialis anterior','calcaneal','flexor digitorum brevis']){
      assert.ok(tendons.some(p=>p.name.startsWith(side+' '+name+' tendon')),side+' '+name);
    }
  }
  for(const chunk of atlas.chunks){
    const bytes=fs.readFileSync(new URL(chunk.url.split('/').pop(),base));
    assert.equal(chunk.url,'/models/za-'+createHash('sha256').update(bytes).digest('hex').slice(0,16)+'.bin');
    const compressed=fs.readFileSync(new URL(chunk.gzip.split('/').pop(),base));
    assert.equal(compressed.length,chunk.gzipBytes);
    assert.deepEqual(gunzipSync(compressed),bytes);
  }
}else{
  assert.equal(atlas.parts.length,2234);assert.equal(atlas.concepts.length,3432);
}
const files=atlas.chunks.map(c=>{const b=fs.readFileSync(new URL(c.url.split('/').pop(),base));assert.equal(b.length,c.bytes);return b;});
let tris=0;
for(const p of atlas.parts){assert.ok(p.name.trim()&&p.name!=='-'&&!p.name.includes('Bounds('));assert.ok(p.conceptId!=='-');assert.ok(p.system);const b=files[p.chunk];assert.ok(p.indices+p.indexCount*4<=b.length);const pos=new Float32Array(b.buffer,b.byteOffset+p.positions,p.vertexCount*3),indices=new Uint32Array(b.buffer,b.byteOffset+p.indices,p.indexCount);assert.ok(indices.length>=3);for(const i of indices)assert.ok(i<p.vertexCount,`${p.id}: invalid vertex`);for(const value of pos)assert.ok(Number.isFinite(value));tris+=p.indexCount/3;}
for(const c of atlas.concepts){assert.ok(c.elements.length);for(const id of c.elements)assert.ok(ids.has(id),`${c.id}: missing ${id}`);}
assert.equal(tris,atlas.triangles);
console.log(`Verified ${ids.size} individually indexed meshes, ${atlas.concepts.length} complete concept mappings, ${tris.toLocaleString()} triangles, and every binary buffer.`);
}

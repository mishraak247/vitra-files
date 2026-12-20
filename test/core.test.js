import test from "node:test";
import assert from "node:assert/strict";
import {classify,previewKind,formatSize,normalizeTag,withTag,toggleFavorite,filterEntries,sortEntries,summarize,STRINGS,DEMO_ENTRIES} from "../src/core.js";

test("classify by extension and folder",()=>{
  assert.equal(classify({name:"a.PNG"}),"image");
  assert.equal(classify({name:"x",kind:"directory"}),"folder");
  assert.equal(classify({name:"noext"}),"other");
});
test("preview kinds",()=>{
  assert.equal(previewKind({name:"a.md"}),"text");
  assert.equal(previewKind({name:"a.jpg"}),"image");
  assert.equal(previewKind({name:"a.zip"}),"metadata");
});
test("formatSize",()=>{
  assert.equal(formatSize(0),"0 B");
  assert.equal(formatSize(1536),"1.5 KB");
  assert.equal(formatSize(-1),"—");
});
test("tags normalize and dedupe",()=>{
  assert.equal(normalizeTag("  My Tag! "),"my-tag");
  assert.deepEqual(withTag({tags:["work"]},"Work").tags,["work"]);
});
test("favorite toggle is immutable",()=>{
  const e={name:"a.txt",favorite:false};
  assert.equal(toggleFavorite(e).favorite,true);
  assert.equal(e.favorite,false);
});
test("filter search category favorites tag",()=>{
  assert.equal(filterEntries(DEMO_ENTRIES,{query:"budget"}).length,1);
  assert.equal(filterEntries(DEMO_ENTRIES,{category:"image"}).length,1);
  assert.equal(filterEntries(DEMO_ENTRIES,{favoritesOnly:true}).length,3);
  assert.equal(filterEntries(DEMO_ENTRIES,{tag:"study"}).length,1);
});
test("sort folders first then size desc",()=>{
  const s=sortEntries(DEMO_ENTRIES,"size",-1);
  assert.equal(s[0].name,"Projects");
  assert.equal(s[1].name,"lecture.mp4");
});
test("summarize",()=>{
  const s=summarize(DEMO_ENTRIES);
  assert.equal(s.count,8); assert.equal(s.favorites,3); assert.ok(s.bytes>0);
});
test("i18n parity EN/HI/MR",()=>{
  const keys=Object.keys(STRINGS.en).sort();
  for(const lang of ["hi","mr"]) assert.deepEqual(Object.keys(STRINGS[lang]).sort(),keys);
});

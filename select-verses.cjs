// Rebuild the selected excerpts from the extracted eBible Korean USFM archive.
// Usage: node select-verses.cjs <directory containing the .usfm files>
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
require("./dist/joy.js");
require("./dist/comfort.js");
const source = process.argv[2];
const books = new Map();
for (const file of fs.readdirSync(source).filter(name => name.endsWith(".usfm"))) {
  const content = fs.readFileSync(path.join(source, file), "utf8");
  const code = content.match(/\\id (\w+)/)[1];
  const name = content.match(/\\toc1 ([^\r\n]+)/)[1].trim().replaceAll(" ", "").replace("요한1서","요한일서").replace("요한2서","요한이서").replace("요한3서","요한삼서");
  const verses = new Map();
  let chapter;
  for (const line of content.split(/\r?\n/)) {
    const c = line.match(/^\\c (\d+)/);
    if (c) chapter = c[1];
    const v = line.match(/^\\v (\d+) (.*)/);
    if (v) verses.set(chapter+":"+v[1],v[2].trim().replace(/\s+/g," "));
  }
  books.set(name,{code,verses});
}
const output = {};
for (const c of [...joyData,...comfortData]) {
  assert.equal(c.emotions.length,10);
  assert.equal(c.pools.length,10);
  assert.equal(new Set(c.verses.map(v=>v[0])).size,30);
  c.pools.forEach((pool,i)=>{
    assert.equal(pool.length,20);
    assert.equal(new Set(pool).size,20);
    assert.equal(c.emotions[i].length,4);
    for(const idx of pool) assert.ok(c.verses[idx]);
    for(let s=0;s<3;s++) assert.ok(pool.includes(3*i+s));
  });
  for (const [ref] of c.verses) {
    const [,name,chapter,first,last] = ref.match(/^(.+) (\d+):(\d+)(?:[-–](\d+))?$/) || [];
    const book = books.get(name?.replaceAll(" ",""));
    assert.ok(book,ref);
    const lines=[];
    for(let i=Number(first);i<=Number(last||first);i++) {
      const line=book.verses.get(chapter+":"+i);
      assert.ok(line && !line.includes("\\"),ref);
      lines.push(line);
    }
    const filename=book.code+chapter.padStart(book.code==="PSA"?3:2,"0");
    output[ref]=[lines.join(" "),"https://ebible.org/kor/"+filename+".htm#V"+first];
  }
}
fs.writeFileSync(path.join(__dirname,"dist/scripture.js"),"globalThis.scripture = "+JSON.stringify(output,null,2)+";\n");
console.log(Object.keys(output).length+" distinct passages. All 60 pools validated.");

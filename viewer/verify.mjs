import fs from "node:fs";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
const manifest = JSON.parse(fs.readFileSync("../web-manifest.json"));
const digest = path => createHash("sha256").update(fs.readFileSync(path)).digest("hex");
for(const [file,hash] of Object.entries(manifest)){
  assert.equal(digest("../template/ios/App/App/public/"+file), hash, file);
}
for(const ext of ["js","css","woff2"]){
  const items=fs.readdirSync("../rebuilt/assets").filter(p=>p.endsWith("."+ext));
  assert.equal(items.length,1);
  const path="assets/"+items[0];
  assert.equal(digest("../rebuilt/"+path),manifest[path],path);
}
console.log("Verified the shipped web payload and rebuilt JS, CSS and font.");

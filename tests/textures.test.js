import test from "node:test";
import assert from "node:assert/strict";
import {textureManifest,validJpeg} from "../src/texture-manifest.js";
import {rock} from "../src/rock.js";
test("six distinct photographic textures, paired albedo and OpenGL normal",()=>{
  assert.equal(textureManifest.length,6);
  assert.equal(new Set(textureManifest.map(x=>x.url)).size,6);
  const m=rock();for(const t of textureManifest){assert.ok(m.uniforms[t.key]);assert.match(t.url,/^https:\/\/dl\.polyhaven\.org\/.+_1k\.jpg$/);}
  assert.match(m.fragmentShader,/tri\(floorColor/);assert.match(m.fragmentShader,/tri\(wallColor/);assert.match(m.fragmentShader,/tri\(roofColor/);
  assert.match(m.fragmentShader,/triRelief\(floorNormal/);
  assert.equal(m.uniforms.photosReady.value,0);
});
test("reject non-image and truncated JPEG",()=>{assert.equal(validJpeg(Buffer.from("html")),false);const b=Buffer.alloc(1025);b.set([255,216,255]);b.set([255,217],1023);assert.ok(validJpeg(b));b[1024]=0;assert.equal(validJpeg(b),false);});

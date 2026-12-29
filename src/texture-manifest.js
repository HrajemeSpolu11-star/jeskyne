export const materials=Object.freeze({floor:"rock_ground",wall:"rock_face_03",roof:"dark_rock"});
export const textureManifest=Object.freeze(Object.entries(materials).flatMap(([zone,asset])=>["diff","nor_gl"].map(map=>Object.freeze({key:zone+(map==="diff"?"Color":"Normal"),asset,map,url:`https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/${asset}/${asset}_${map}_1k.jpg`}))));
export function validJpeg(bytes){return bytes.length>1024&&bytes.length<5_000_000&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes[bytes.length-2]===255&&bytes[bytes.length-1]===217;}

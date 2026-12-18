// Native samples and the historical classification grid share physical
// extents. Only image intensity is interpolated. Never interpolate labels.
import { meshBytes } from "./mobile.js";
const sources = import.meta.glob("./resolution/*.bin", {eager:true,query:"?url",import:"default"});
export async function detail(key, signal) {
  const url = sources["./resolution/native-" + key + ".bin"];
  if (!url) return null;
  const res = await fetch(url,{signal});
  if(!res.ok) throw Error("Missing detail");
  return new Uint8Array(await meshBytes(res));
}
export function imagePlane(data, pos, u, v, k, prior) {
  const raw=data.native || data.grey;
  const dims=data.native ? data.nativeSize : data.size;
  const strides=[1,dims[0],dims[0]*dims[1]], w=dims[u], h=dims[v];
  const plane=prior?.width===w&&prior.height===h?prior:document.createElement("canvas");
  if(plane!==prior){ plane.width=w;plane.height=h; }
  const ctx=plane.getContext("2d"), pixels=plane.pixels??=ctx.createImageData(w,h);
  const words=new Uint32Array(pixels.data.buffer);
  // Clamp to the pixel centres at native boundaries. Never interpolate
  // across source slices in the acquired view or between stations.
  const depth=Math.max(0,Math.min(dims[k]-1,(pos[k]+.5)*dims[k]/data.size[k]-.5));
  const lo=Math.floor(depth),mix=depth-lo,step=strides[k],next=mix?step:0;
  const flip=k===0, reverse=!data.native && data.brain;
  const dx=flip!== (reverse&&u===0)?-strides[u]:strides[u];
  const start=(reverse&&k===0?dims[0]-1-lo:lo)*step+(dx<0?(w-1)*strides[u]:0);
  for(let y=0,i=0;y<h;y++){
    let offset=start+(h-1-y)*strides[v];
    for(let x=0;x<w;x++,offset+=dx){
      const a=raw[offset],gray=mix?Math.round(a+(raw[offset+next]-a)*mix):a;
      words[i++]=0xff000000|gray*0x010101;
    }
  }
  ctx.putImageData(pixels,0,0);
  return plane;
}
export function surface(w,h,rgba) {
  const el=document.createElement("canvas");
  el.width=w;el.height=h;
  el.getContext("2d").putImageData(rgba,0,0);
  return el;
}
// An inward feather smooths the display border. Empty and excluded
// voxels stay fully transparent even at the edge of a neighboring organ.
export function shadePlane(data,pos,id,columns,rows,u,v,k,mask){
  const w=columns.length,h=rows.length,rgba=new ImageData(w,h);
  const pixels=new Uint32Array(rgba.data.buffer), point=pos.slice(),at=data.region||data.at;
  let count=0,peak=0,px=0,py=0;
  for(let y=0;y<h;y++){
    if(y&&rows[y]===rows[y-1]){pixels.copyWithin(y*w,(y-1)*w,y*w);continue;}
    point[v]=rows[y];
    for(let x=0;x<w;x++){
      if(x&&columns[x]===columns[x-1]){pixels[y*w+x]=pixels[y*w+x-1];continue;}
      point[u]=columns[x];
      if(mask&&point[1]>=mask[0]&&point[2]>=mask[1])continue;
      if(at(...point)!==id)continue;
      pixels[y*w+x]=0x514eceff;count++;
    }
  }
  if(!count)return null;
  // Separable coverage filter, evaluated only within each approved
  // sample. This does not add labels or bridge even a single empty pixel.
  const radius=Math.min(7,Math.max(2,Math.round(w/Math.max(1,Math.abs(columns[w-1]-columns[0])+1)*.65)));
  const coverage=new Uint8Array(w*h);
  for(let y=0;y<h;y++){
    const i=y*w;
    let sum=0;
    for(let x=-radius;x<w;x++){
      if(x+radius<w&&pixels[i+x+radius])sum++;
      if(x>radius&&pixels[i+x-radius-1])sum--;
      if(x>=0)coverage[i+x]=sum;
    }
  }
  const area=(2*radius+1)**2;
  for(let x=0;x<w;x++){
    let sum=0;
    for(let y=-radius;y<h;y++){
      if(y+radius<h)sum+=coverage[(y+radius)*w+x];
      if(y>radius)sum-=coverage[(y-radius-1)*w+x];
      const i=y*w+x;
      if(y>=0&&pixels[i]) {
        // Weight the interior. Preserve even a one-voxel estimate, without
        // making its border look like a precise traced contour.
        const q=sum/area;
        pixels[i]=((9+Math.round(79*q*q))<<24)|0x4eceff;
        if(sum>peak){peak=sum;px=x;py=y}
      }
    }
  }
  const overlay=surface(w,h,rgba);
  overlay.support={count,px,py};
  return overlay;
}

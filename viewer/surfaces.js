import * as T from "three";

// Restore Blender's full-mesh shading instead of deriving it from the reduced triangles.
export function normalAt(out, i, u, v, unit = 1) {
  let x = u / 127.5 - 1,
    y = v / 127.5 - 1;
  const z = 1 - Math.abs(x) - Math.abs(y),
    fold = Math.max(0, -z);
  x += x < 0 ? fold : -fold;
  y += y < 0 ? fold : -fold;
  const k = unit / Math.sqrt(x * x + y * y + z * z);
  out[i] = x * k;
  out[i + 1] = y * k;
  out[i + 2] = z * k;
}
export function surfaceMap(invalidate) {
  const ready = { value: 0 };
  const map = new T.TextureLoader().load(
    window.strataIcons?.weave || "/weave.png",
    () => {
      ready.value = 1;
      invalidate();
    },
    undefined,
    () => {
      ready.value = 0;
      invalidate();
    },
  );
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 2;
  return { weave: { value: map }, mapped: ready };
}
export function direction(a) {
  return a?.grain
    ? new T.Vector3(...a.grain).normalize()
    : new T.Vector3(0, 1, 0);
}
// Two rest-space projections keep details anchored to the anatomy during rotation and skinning.
// The interpolated direction is a visual approximation, not a physiological fiber measurement.
export const textileVertex = `
varying vec4 cloth;
void mapSurface(vec3 p,vec3 n,vec3 axis){
 vec3 u=normalize(cross(axis,abs(axis.z)>.90?vec3(0.,1.,0.):vec3(0.,0.,1.)));
 vec3 v=cross(axis,u);
 float a=dot(n,v),b=dot(n,u);
 cloth=vec4(dot(p,u),dot(p,axis),dot(p,v),a*a/(.001+a*a+b*b));
}
`;
export const textileFragment = `
varying vec4 cloth;
uniform sampler2D weave;
uniform float mapped;
vec3 relief(vec2 scale){
 vec3 tex1=texture2D(weave,cloth.xy*scale).rgb;
 vec3 tex2=texture2D(weave,cloth.zy*scale+vec2(.33,.78)).rgb;
 return (mix(tex2,tex1,cloth.w)-.5)*mapped;
}
// Type 1 muscle, 2 tendon/fascia, 3 bone, 4 soft tissue, 5 vessels, 6 skin, 7 cartilage.
vec3 surfaceLight(vec3 n,vec3 base,float type,float tend,float ao,float highlight){
 bool fiber=type>.5&&type<2.5;
 bool bone=abs(type-3.)<.5;
 bool skin=abs(type-6.)<.5;
 float white=type>1.5&&fiber?1.:smoothstep(.035,.995,tend);
 vec3 tex=relief(fiber?vec2(10.8,5.2):vec2(12.5));
 float slope=tex.g;
 float scatter=tex.b;
 float spec=.072;
 vec3 c=base;
 if(fiber){
   vec3 fiberTint=mix(vec3(.94,.77,.61),vec3(.96,.885,.78),white);
   if(type<1.5)c=mix(c,fiberTint,white);
   float bundles=tex.r*.40+slope*.15;
   c+=mix(vec3(.56,.34,.27),vec3(.34,.31,.27),white)*bundles;
   c+=scatter*.024;
   spec=.105+slope*.12;
 }else if(bone){
   c+=vec3(.066,.084,.108)*scatter;
   c*=1.-ao*vec3(.0,.085,.16);
   spec=.053;
 }else{
   c+=scatter*(skin?.042:.064);
   spec=skin?.044:type>4.5?.123:.093;
 }
 c=mix(c,vec3(.078,.93,.805)+tex.r*.068,highlight);
 float key=clamp(dot(n,normalize(vec3(-.48,.71,.77)))*.80+.20,0.,1.);
 float fill=clamp(dot(n,normalize(vec3(.88,.25,.6))),0.,1.);
 float rim=pow(clamp(1.-abs(n.z),0.,1.),3.);
 float shine=clamp(dot(n,normalize(vec3(-.29,.36,.88))),0.,1.);
 float glint=pow(shine,32.)+.34*pow(shine,8.);
 vec3 light=vec3(.375,.365,.374)+key*vec3(.57,.562,.54)+fill*vec3(.185,.208,.237);
 vec3 bounce=vec3(.082,.034,.024)*clamp(-n.y,0.,1.);
 vec3 reflected=vec3(.14,.178,.205)*rim+spec*glint;
 float shadow=1.-min(.83,ao);
 return (c*(light+bounce)+reflected)*shadow;
}`;

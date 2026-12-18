import * as T from 'three';

// Use the same object-fit:contain rectangle for drawing and hit testing.
export function bindPick(canvas, camera, visibleMeshes, pick) {
  const ray = new T.Raycaster(), down = new Set();
  let start;
  const move = e => {
    if (start && Math.hypot(e.clientX-start.x, e.clientY-start.y)>6) start=null;
  };
  const begin = e => {
    down.add(e.pointerId);
    start = down.size===1 && e.isPrimary && e.button===0 ?
      {id:e.pointerId,x:e.clientX,y:e.clientY}:null;
  };
  const cancel = e => { down.delete(e.pointerId); start=null; };
  const end = e => {
    move(e);
    down.delete(e.pointerId);
    if (!start || start.id!==e.pointerId || down.size) return;
    start=null;
    const r=canvas.getBoundingClientRect();
    const scale=Math.min(r.width/canvas.width,r.height/canvas.height);
    const x=2*(e.clientX-r.left-r.width/2)/(canvas.width*scale);
    const y=-2*(e.clientY-r.top-r.height/2)/(canvas.height*scale);
    ray.setFromCamera({x,y},camera);
    const hit=Math.max(Math.abs(x),Math.abs(y))<=1 && ray.intersectObjects(visibleMeshes(),false)[0];
    pick(hit ? hit.object.userData.layer : -1);
  };
  const events={pointerdown:begin,pointermove:move,pointerup:end,pointercancel:cancel,lostpointercapture:cancel};
  for(const [type,fn] of Object.entries(events))canvas.addEventListener(type,fn,true);
  return ()=>{for(const [type,fn] of Object.entries(events))canvas.removeEventListener(type,fn,true)};
}

// One depth-tested mask, including occluders. Trace the visible silhouette
// in screen space without painting internal triangulation or recoloring tissue.
export function rim(renderer, scene, camera){
  const c=renderer.domElement;
  const mask=new T.WebGLRenderTarget(c.width,c.height);
  const ink=[0,0xffffff].map(color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  const black=new T.Color(0);
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{image:{value:mask.texture},unit:{value:new T.Vector2()}},
    depthWrite:false,depthTest:false,transparent:true,
    vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 v; uniform sampler2D image; uniform vec2 unit;
      float sampleAt(vec2 p){return texture2D(image,v+p*unit).r;}
      void main(){
        float inside=sampleAt(vec2(0.));
        float edge=0.;
        for(int i=0;i<8;i++){
          float a=float(i)*.78539816;
          vec2 d=vec2(cos(a),sin(a));
          edge=max(edge,abs(inside-sampleAt(d*1.4)));
          edge=max(edge,.5*abs(inside-sampleAt(d*2.9)));
        }
        if(inside>.5||edge<.1)discard;
        gl_FragColor=edge>.7?vec4(.57,1.,.94,1.):vec4(.01,.055,.085,.98);
      }`
  }));
  quad.frustumCulled=false;
  const cam=new T.Camera();
  return {
    draw(groups,k){
      renderer.render(scene,camera);
      if(k<0)return;
      const background=scene.background;
      scene.background=black;
      for(const g of groups)for(const m of g.children){
        m.userData.original=m.material;
        m.material=ink[Number(m.userData.layer===k)];
      }
      renderer.setRenderTarget(mask);
      renderer.render(scene,camera);
      renderer.setRenderTarget(null);
      for(const g of groups)for(const m of g.children)m.material=m.userData.original;
      scene.background=background;
      const scale=Math.max(.01,Math.min(c.clientWidth/c.width,c.clientHeight/c.height));
      quad.material.uniforms.unit.value.set(1/(scale*c.width),1/(scale*c.height));
      renderer.autoClear=false;
      renderer.render(quad,cam);
      renderer.autoClear=true;
    },
    dispose(){mask.dispose();ink.forEach(m=>m.dispose());quad.geometry.dispose();quad.material.dispose()}
  };
}

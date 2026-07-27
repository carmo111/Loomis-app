
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/+esm";

const $ = id => document.getElementById(id);
const stage = $("stage");
const photo = $("photo");
const canvasHost = $("canvas");
const empty = $("empty");
const status = $("status");
const hint = $("hint");

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-4,4,4,-4,.1,100);
camera.position.set(0,0,10);
camera.lookAt(0,0,0);

const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(Math.min(devicePixelRatio || 1,2));
renderer.setClearColor(0x000000,0);
canvasHost.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff,1.4));
const key = new THREE.DirectionalLight(0xffffff,1.8);
key.position.set(4,5,8);
scene.add(key);

const head = new THREE.Group();
scene.add(head);

const volumeGroup = new THREE.Group();
const lineGroup = new THREE.Group();
head.add(volumeGroup,lineGroup);

let volumeMaterials = [];
let lineMaterials = [];

function vmat(color=0xdce2e5,opacity=.28){
  const m=new THREE.MeshPhongMaterial({color,transparent:true,opacity,side:THREE.DoubleSide,depthWrite:false,shininess:16});
  volumeMaterials.push(m);return m;
}
function lmat(color=0xff604c){
  const m=new THREE.LineBasicMaterial({color,transparent:true,opacity:.94,depthTest:true,depthWrite:false});
  lineMaterials.push(m);return m;
}
function addLine(points,color){
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),lmat(color));
  line.renderOrder=4;lineGroup.add(line);
}
function ellipse(rx,ry,z=0,n=128){
  const pts=[];
  for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*rx,Math.sin(a)*ry,z));}
  return pts;
}
function buildHead(){
  volumeGroup.clear(); lineGroup.clear(); volumeMaterials=[]; lineMaterials=[];
  const sx=1.62,sy=1.82,sz=1.47;

  const skullGeo=new THREE.SphereGeometry(1,72,48);
  skullGeo.scale(sx,sy,sz);
  const skull=new THREE.Mesh(skullGeo,vmat());
  skull.position.y=.15;
  volumeGroup.add(skull);

  const forehead=new THREE.Mesh(new THREE.BoxGeometry(1.95,.9,.28),vmat(0xd3dade,.31));
  forehead.position.set(0,.82,sz*.91); forehead.rotation.x=-.14;
  volumeGroup.add(forehead);

  const brow=new THREE.Mesh(new THREE.BoxGeometry(2.1,.25,.36),vmat(0xbec8cd,.34));
  brow.position.set(0,.18,sz*1.02);
  volumeGroup.add(brow);

  [-1,1].forEach(side=>{
    const cheek=new THREE.Mesh(new THREE.BoxGeometry(.62,.42,.5),vmat(0xc4cdd2,.32));
    cheek.position.set(side*.83,-.58,sz*.88); cheek.rotation.y=side*.19;
    volumeGroup.add(cheek);

    const orbit=new THREE.Mesh(new THREE.TorusGeometry(.42,.045,12,72),vmat(0xffc26e,.65));
    orbit.scale.y=.82; orbit.position.set(side*.55,-.17,sz*1.04);
    volumeGroup.add(orbit);
  });

  const noseGeo=new THREE.ConeGeometry(.25,.94,4);
  noseGeo.rotateX(Math.PI/2);
  const nose=new THREE.Mesh(noseGeo,vmat(0xc6cfd4,.36));
  nose.position.set(0,-.46,sz*1.25);
  volumeGroup.add(nose);

  const jawTop=-.12,jawCorner=-1.64,chin=-2.52,jx=1.05,zf=sz*.73,zb=-sz*.2;
  const verts=[
    -sx*.70,jawTop,zf, sx*.70,jawTop,zf,
    -jx,jawCorner,zf*.78, jx,jawCorner,zf*.78,
    0,chin,zf*.53,
    -sx*.63,jawTop,zb, sx*.63,jawTop,zb,
    -jx*.82,jawCorner,zb, jx*.82,jawCorner,zb,
    0,chin,zb
  ];
  const idx=[0,2,1,1,2,3,2,4,3,5,6,7,6,8,7,7,8,9,0,5,2,5,7,2,1,3,6,6,3,8,2,7,4,7,9,4,3,4,8,8,4,9];
  const jg=new THREE.BufferGeometry();
  jg.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));jg.setIndex(idx);jg.computeVertexNormals();
  volumeGroup.add(new THREE.Mesh(jg,vmat(0xcbd3d7,.3)));

  addLine(ellipse(sx,sy),0xff604c);
  addLine(ellipse(sy,sz).map(p=>new THREE.Vector3(0,p.x,p.y)),0xff8c7d);
  addLine(ellipse(sx,sz).map(p=>new THREE.Vector3(p.x,0,p.y)),0xff9e91);

  const axis=[];
  for(let i=0;i<=100;i++){const t=-1+i/100*2,y=t*sy,z=Math.sqrt(Math.max(0,1-y*y/(sy*sy)))*sz;axis.push(new THREE.Vector3(0,y,z));}
  addLine(axis,0x6de2ae);

  [0.18,-0.24,-0.78,-1.18].forEach((level,k)=>{
    const y=level,n=Math.max(0,1-y*y/(sy*sy)),rx=Math.sqrt(n)*sx,rz=Math.sqrt(n)*sz,pts=[];
    for(let i=0;i<=100;i++){const a=Math.PI-i/100*Math.PI;pts.push(new THREE.Vector3(Math.cos(a)*rx,y,Math.sin(a)*rz));}
    addLine(pts,k===1?0x67bff0:0xff887b);
  });
}
buildHead();

function setRotation(){
  head.rotation.set(
    THREE.MathUtils.degToRad(+$("pitch").value),
    THREE.MathUtils.degToRad(+$("yaw").value),
    THREE.MathUtils.degToRad(+$("roll").value)
  );
}
["yaw","pitch","roll"].forEach(id=>{
  $(id).addEventListener("input",()=>{setRotation();$(id+"Out").value=$(id).value+"°";});
});
$("opacity").addEventListener("input",e=>{volumeMaterials.forEach(m=>m.opacity=+e.target.value/100);$("opacityOut").value=e.target.value+"%";});
$("lines").addEventListener("input",e=>{lineMaterials.forEach(m=>m.opacity=+e.target.value/100);$("linesOut").value=e.target.value+"%";});

let currentUrl=null;
function importPhoto(file){
  if(!file){return;}
  status.textContent="Chargement…";
  const done=url=>{
    if(currentUrl) URL.revokeObjectURL(currentUrl);
    currentUrl=url;
    photo.onload=()=>{
      photo.style.display="block";
      empty.style.display="none";
      status.textContent="Photo chargée";
      hint.textContent="Place maintenant le crâne";
    };
    photo.onerror=()=>{
      status.textContent="Erreur photo";
      hint.textContent="Essaie une image JPG ou PNG";
    };
    photo.src=url;
  };
  try{
    done(URL.createObjectURL(file));
  }catch(err){
    const reader=new FileReader();
    reader.onload=()=>done(reader.result);
    reader.onerror=()=>{status.textContent="Erreur photo";};
    reader.readAsDataURL(file);
  }
}
["photoInputA","photoInputB"].forEach(id=>{
  $(id).addEventListener("change",e=>{importPhoto(e.target.files?.[0]);e.target.value="";});
});

let tool="move",drag=false,start={x:0,y:0},p0=new THREE.Vector3(),r0=new THREE.Euler(),s0=1;
document.querySelectorAll("[data-tool]").forEach(b=>b.addEventListener("click",()=>{
  tool=b.dataset.tool;document.querySelectorAll("[data-tool]").forEach(x=>x.classList.toggle("active",x===b));
  hint.textContent={move:"Glisse pour déplacer",rotate:"Glisse pour tourner",roll:"Glisse horizontalement pour incliner",scale:"Glisse verticalement pour changer la taille"}[tool];
}));
function pos(e){const r=stage.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};}
stage.addEventListener("pointerdown",e=>{
  if(e.target.closest("button,label,input"))return;
  drag=true;stage.setPointerCapture(e.pointerId);start=pos(e);p0.copy(head.position);r0.copy(head.rotation);s0=head.scale.x;
});
stage.addEventListener("pointermove",e=>{
  if(!drag)return;const p=pos(e),dx=p.x-start.x,dy=p.y-start.y;
  if(tool==="move"){head.position.x=p0.x+dx*8;head.position.y=p0.y-dy*8;}
  if(tool==="rotate"){head.rotation.y=r0.y+dx*Math.PI*1.8;head.rotation.x=r0.x+dy*Math.PI*1.25;sync();}
  if(tool==="roll"){head.rotation.z=r0.z-dx*Math.PI*1.5;sync();}
  if(tool==="scale"){const s=Math.max(.18,Math.min(3.5,s0-dy*3));head.scale.setScalar(s);}
});
["pointerup","pointercancel"].forEach(t=>stage.addEventListener(t,()=>drag=false));
function sync(){
  $("yaw").value=Math.round(THREE.MathUtils.radToDeg(head.rotation.y));
  $("pitch").value=Math.round(THREE.MathUtils.radToDeg(head.rotation.x));
  $("roll").value=Math.round(THREE.MathUtils.radToDeg(head.rotation.z));
  ["yaw","pitch","roll"].forEach(id=>$(id+"Out").value=$(id).value+"°");
}

document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{
  const v={front:[0,0,0],three:[-2,38,0],profile:[0,90,0],back:[0,180,0]}[b.dataset.view];
  $("pitch").value=v[0];$("yaw").value=v[1];$("roll").value=v[2];setRotation();sync();
}));
$("center").addEventListener("click",()=>head.position.set(0,0,0));
$("reset").addEventListener("click",()=>{
  head.position.set(0,0,0);head.rotation.set(0,0,0);head.scale.setScalar(1);
  ["yaw","pitch","roll"].forEach(id=>$(id).value=0);sync();status.textContent="Réinitialisé";
});
$("export").addEventListener("click",()=>{
  renderer.render(scene,camera);
  const out=document.createElement("canvas");out.width=renderer.domElement.width;out.height=renderer.domElement.height;
  const c=out.getContext("2d");
  if(photo.naturalWidth){
    const ar=photo.naturalWidth/photo.naturalHeight,sr=out.width/out.height;let w,h,x,y;
    if(ar>sr){w=out.width;h=w/ar;x=0;y=(out.height-h)/2}else{h=out.height;w=h*ar;y=0;x=(out.width-w)/2}
    c.drawImage(photo,x,y,w,h);
  }
  c.drawImage(renderer.domElement,0,0,out.width,out.height);
  const a=document.createElement("a");a.download="loomi-phase-1.png";a.href=out.toDataURL("image/png");a.click();
});

function resize(){
  const w=canvasHost.clientWidth,h=canvasHost.clientHeight;renderer.setSize(w,h,false);
  const v=4,ar=w/h;camera.left=-v*ar;camera.right=v*ar;camera.top=v;camera.bottom=-v;camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(canvasHost);resize();
(function loop(){requestAnimationFrame(loop);renderer.render(scene,camera);})();

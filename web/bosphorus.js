(()=>{
const map=document.getElementById('map'),screen=document.createElement('canvas');
document.getElementById('stage').classList.add('city-view');
screen.width=1770;screen.height=996;screen.className='bosphorus';map.prepend(screen);
const output=screen.getContext('2d');output.scale(1.5,1.5);
const P=(x,y,z)=>{const [a,b]=Art.project(x,y,z);return [193+Art.origin[0]+a,38+Art.origin[1]+b]};
function halo(c,x,y,r,hex,alpha=1,sy=1){
 c.save();c.translate(x,y);c.scale(1,sy);c.globalAlpha*=alpha;
 const k=c.createRadialGradient(0,0,0,0,0,r);
 for(const [n,a] of [[0,'ff'],[.18,'94'],[.5,'39'],[1,'00']])k.addColorStop(n,hex+a);
 c.fillStyle=k;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function bulb(c,x,y,r,tint,core='#fff6ca',strength=.6){
 halo(c,x,y,r*6,tint,strength);
 c.fillStyle=core;c.fillRect(x-r*.72,y-r*.72,1.44*r,1.44*r)
}
const day=(()=>{
function makeFleet(){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=768;
 const c=sheet.getContext('2d'),edge='#423951';
 for(let n=0;n<16;n++){
  const angle=n*Math.PI/8,C=Math.cos(angle),S=Math.sin(angle);
  c.save();c.translate(128+256*(n%4),128+192*(n>>2));
  const point=([x,y,z])=>[x*C-y*S,(x*S+y*C)*.39-z];
  function draw(ps,color,stroke=edge,l=1.45){
   c.beginPath();ps.map(point).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   if(color){c.closePath();c.fillStyle=color;c.fill()}
   if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
  }
  const rod=(a,b,color=edge,w=1.4)=>draw([a,b],null,color,w);
  function loop(length,width,offset=0,bow=false){
   let a=length,b=width,k=bow?32:8;
   return [[-a+8,-b],[a-k,-b],[a-4,-b*.47],[a,0],[a-4,b*.47],[a-k,b],[-a+8,b],[-a,b*.54],[-a,-b*.54]].map(([x,y])=>[x+offset,y]);
  }
  function band(ring,z,h,colors,windows=false,inset=1){
   const base=ring.map(([x,y])=>[x*inset,y*inset,z]),top=ring.map(([x,y])=>[x,y,z+h]);
   ring.forEach(([x,y],i)=>{
    const j=(i+1)%ring.length,dx=ring[j][0]-x,dy=ring[j][1]-y;
    if(dy*S-dx*C<=1e-5)return;
    const at=(u,t)=>[x+dx*u,y+dy*u,z+h*t];
    draw([base[i],base[j],top[j],top[i]],colors[dx*C-dy*S<-1?0:1],edge,1);
    if(!windows)return;
    const count=Math.max(1,Math.round(Math.hypot(dx,dy)/9));
    for(let q=0;q<count;q++){
     const u=(q+.15)/count,v=(q+.82)/count;
     draw([at(u,.28),at(v,.28),at(v,.86),at(u,.86)],q%5===1?'#ffbc6e':'#44607b',edge,.72);
     rod(at(u,.72),at(v,.72),'#ffeac495',1)
    }
   });
   draw(top,colors[2],edge,1);
  }
  const trim=['#d47c3d','#a34e40','#ffba5b'],ivory=['#fff6d9','#e4d6c7','#fff4d6'];
  const hull=loop(112,24,0,true);
  band(hull,0,12,['#373950','#2d3146','#73545b'],false,.9);
  band(hull,12,3,trim);band(hull,15,3,ivory);
  band(loop(89,19,-6),18,15,ivory,true);
  band(loop(97,23,-4),33,3,trim);
  band(loop(75,17,-5),36,14,ivory,true);
  band(loop(82,20,-5),50,3,ivory);
  for(let side of [-1,1]){
   if(side*C<0)continue;
   for(let y of [side*22]){
    for(let i=-92;i<=80;i+=10)rod([i,y,36],[i,y,43],edge,1);
    rod([-95,y,43],[79,y,43],edge,1.6);
    for(let x of [-59,43]){
     const [u,v]=point([x,y,37]);c.beginPath();c.ellipse(u,v,Math.max(1,4*Math.abs(C)),4,0,0,Math.PI*2);c.strokeStyle='#da5036';c.lineWidth=2.5;c.stroke()
    }
   }
  }
  const parts=[[-64,0],[-18,1],[48,2],[83,3]].sort((a,b)=>(a[0]-b[0])*S);
  for(const [x,type] of parts){
   if(type===1){
    const chimney=Array.from({length:16},(_,i)=>[x+11*Math.cos(i*Math.PI/8),9*Math.sin(i*Math.PI/8)]);
    band(chimney,53,25,['#f6ac45','#cf7438','#e28d39']);
    band(chimney,78,8,['#444055','#36374c','#25293e']);
   }else if(type===2){
    band(loop(16,14,x),53,12,ivory,true);band(loop(19,16,x),65,2,trim);
    rod([x,0,67],[x,0,81],edge,2);rod([x,-9,77],[x,9,77],edge,2);
   }else{
    const z=type===0?53:36,high=type===0?92:76;
    rod([x,0,z],[x,0,high],edge,2);
    rod([x,0,high-5],[x+(x<0?-34:19),0,20],'#55445e',.9);
    if(type===0){
     const [u,v]=point([x,0,high]);c.fillStyle='#d8443c';c.fillRect(u-15,v,15,10);
     c.fillStyle='#fff7da';c.beginPath();c.arc(u-5,v+5,3,0,7);c.fill();c.fillStyle='#d8443c';c.beginPath();c.arc(u-6,v+5,2.4,0,7);c.fill()
    }
   }
  }
  c.restore();
 }
 return sheet;
}

const features=[],trees=[];
const canvas=document.createElement('canvas');
canvas.width=1770;canvas.height=996;
let g=canvas.getContext('2d');
g.scale(1.5,1.5);
let seed=182;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(rand()*a.length)];
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(ps,c,stroke,w=1){
 g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 if(c){g.closePath();g.fillStyle=c;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
const line=(ps,c,w)=>poly(ps,null,c,w);
function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
function grad(a,b,colors){
 let v=g.createLinearGradient(0,a,0,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));rect(0,a,1180,b-a,v)
}
grad(0,164,['#9e95c8','#efa7a9','#ffd69f','#fcd49c']);
for(let i=0;i<29;i++){
 const x=rand()*1180,y=rand()*78;
 for(let j=0;j<15;j++)rect(x+rand()*100,y+Math.floor(rand()*6)*2,10+rand()*62,2,'#ffe1c247')
}
oval(157,76,50,50,'#ffd99140');oval(157,76,30,30,'#fff3bb');
grad(135,665,['#e2abb0','#9aa9c4','#649ab4','#367e98','#457993']);
for(let i=0;i<5600;i++){
 let x=rand()*1180,y=135+rand()*440;
 rect(x,y,rand()*19+1,rand()*1.5,pick(['#a3d9d859','#526fa337','#fff2e452','#ffdab93a']))
}
for(let i=0;i<440;i++){
 let y=136+rand()*294,x=157+(rand()-.5)*(36+y*.45);
 rect(x,y,rand()*20+2,1+rand()*1.6,pick(['#ffe090b3','#ffd3a18c','#ffbf9b77']))
}
function grove(x,y,r,colors){
 const [dark,mid,light,glow]=colors;
 for(let n=0;n<6;n++){
  const a=n*2.4,b=r*(n===5?.84:.72),u=x+Math.cos(a)*r*.51,v=y+Math.sin(a)*r*.45;
  oval(u,v,b,b,dark);oval(u-b*.12,v-b*.22,b*.85,b*.85,mid);
  for(let j=0;j<8;j++){
   const t=rand()*3.7+2.9;
   oval(u+b*.62*Math.cos(t),v+b*.65*Math.sin(t),b*(.19+rand()*.26),b*.34,j%4?mid:light)
  }
  if(n>2)for(let j=0;j<10;j++)rect(u+(rand()-.62)*b,v-rand()*b,1+b*.2,1+b*.13,j%3?light:glow)
 }
}
const green=['#39596a','#46756f','#7d9c72','#bed07e'],pine=['#384960','#406668','#658878','#97af82'];
function cypress(x,y,h){
 const w=h*.098;
 oval(x,y-h*.45,w,h*.43,'#304c61');oval(x-1,y-h*.52,w*.75,h*.48,'#396766');
 for(let j=0;j<19;j++)rect(x-rand()*w,y-h*(.1+.74*rand()),w*.46,2,'#6f968380')
}
function yali(x,y,s,paint,variant=0){features.push(["house",x,y,s]);
 g.save();g.translate(x,y);g.scale(s,s);
 const dark='#684e61',ivory='#fff0d4',shutter=variant?'#457a75':'#8a4950',red=variant?'#a65843':'#854956';
 function windowBay(u,v,lit){
  rect(u-1,v-1,9,14,ivory);rect(u,v,7,12,dark);
  rect(u+1,v+1,5,10,lit?'#ffbf73':'#72869a');
  rect(u+1,v+1,5,2,lit?'#ffde96':'#9fa4b2');
  rect(u+3,v,.8,12,ivory);rect(u,v+4,7,1,ivory);
  rect(u-2,v+12,11,1.5,dark);
  for(const t of [u-3,u+8])rect(t,v,2,12,shutter);
 }
 rect(-52,-46,104,47,dark);rect(-51,-45,102,45,paint);
 for(let j=-43;j<0;j+=3)rect(-50,j,100,.6,'#974e523d');
 for(let u of [-50,-21,18,47])rect(u,-45,3,45,ivory);
 rect(-54,-24,108,3,dark);rect(-54,-24,108,2,ivory);
 for(let i of [-45,-31,24,38])for(let v of [-41,-19])windowBay(i,v,(i+v)%3===0);
 rect(-33,-61,6,12,dark);rect(-34,-62,8,2,paint);
 poly([[-58,-46],[-37,-58],[34,-58],[58,-46]],red,dark);
 for(let j=-34;j<=34;j+=5)line([[j,-57],[j*1.35,-47]],'#e59972',.85);
 rect(-57,-46,114,2,ivory);
 rect(-16,-24,32,24,shutter);rect(-6,-19,12,19,dark);
 for(let t of [-5,1])rect(t,-17,4,8,'#eab077');
 rect(-21,-48,42,29,dark);rect(-20,-47,40,26,paint);
 for(let t of [-16,-4,8])windowBay(t,-42,true);
 rect(-23,-25,46,3,ivory);
 for(let t=-20;t<22;t+=4)rect(t,-29,1,7,dark);
 rect(-22,-30,44,1.5,dark);
 poly([[-26,-47],[0,-64],[26,-47]],red,dark);
 poly([[-19,-48],[0,-60],[19,-48]],ivory);
 oval(0,-53,3,3,shutter);
 rect(-60,0,120,4,dark);rect(-60,0,120,1,ivory);
 for(let i=-56;i<=56;i+=8)rect(i,-5,1.4,6,dark);
 rect(-56,-5,112,1,dark);
 g.restore()
}
const horizon=document.createElement('canvas');horizon.width=1770;horizon.height=996;
g=horizon.getContext('2d');g.scale(1.5,1.5);
for(let k=0;k<3;k++){
 for(let x=0;x<1180;x+=2){
  const y=101+22*k+11*Math.sin(x/69+k*3)+4*Math.sin(x/22)+9*Math.cos(x/143);
  rect(x,y,2,166-y,['#b48aa5','#907e9f','#676b89'][k]);
  const a=rand()*3+1;
  oval(x,y,a,a,['#b48aa5','#907e9f','#676b89'][k])
 }
}
for(let x=0;x<1180;x+=5){
 const h=rand()*8+4;oval(x,163-h*.5,6,h,'#596d7d');rect(x,166,5,rand()*10,'#755e802a')
}
for(let [x,v] of [[48,0],[287,1],[905,0],[1128,1]]){
 yali(x,166,.38,v?'#f2cdaa':'#df9e86',v);
 for(let j=0;j<12;j++)rect(x-10+rand()*22,168+rand()*8,rand()*8,1,'#ffd29a66')
}
seed=1253;
// Two suspension cables and hangers on the distant Bosphorus crossing.
for(let d of [7,0]){
 const col=d?'#aa8193':'#5a5677';
 for(let x0 of [600,836,1072]){
  let last;
  for(let u=0;u<=236;u++){
   const x=x0+u+d,y=30+(x0===600?67*(1-(u/236)**2):x0===1072?67*(1-(1-u/236)**2):56*4*u*(236-u)/(236*236))+d*.33;
   if(last)line([last,[x,y]],col,1.6);
   if(u%9===0)line([[x,y],[x,99]],col,.7);
   last=[x,y];
  }
 }
 for(let x of [836,1072]){
  rect(x+d-3,23,6,147,col);rect(x+d-2,24,1.5,144,'#e4a78c');rect(x+d-1,20,2,3,'#ffb78f');
  rect(x+d-8,162,16,8,col)
 }
}
rect(578,96,610,6,'#605974');rect(578,96,610,1.5,'#ffd09e');
for(let x=670;x<1180;x+=10)rect(x,94,3,1.8,pick(['#fff6ca','#ec927e']));
// Keep the original scenery seed independent of the flock.
for(let i=0;i<24;i++)rand();
const spriteSheet=makeFleet();

const sea=document.createElement('canvas');sea.width=canvas.width;sea.height=canvas.height;
sea.getContext('2d').drawImage(canvas,0,0);
const shore=document.createElement('canvas');shore.width=canvas.width;shore.height=canvas.height;
g=shore.getContext('2d');g.scale(1.5,1.5);
// Several blocks separate the waterfront from the office.
for(let x=0;x<1180;x+=2){
 let y=329+Math.sin(x/60)*15-18*Math.cos(x/104);
 rect(x,y,2,665-y,'#587774')
}
for(let x=-5;x<1180;x+=11){
 const y=331+Math.sin(x/60)*15-18*Math.cos(x/104);
 grove(x,y,8+rand()*9,pine);
 if(rand()<.23)cypress(x,y+6,22+rand()*23)
}
yali(84,330,.89,'#ffe1b9',1);
yali(1085,330,.82,'#df9280',0);
seed=384;
function villa(x,y,s){features.push(["villa",x,y,s]);
 g.save();g.translate(x,y);g.scale(s,s);
 const c=pick(['#fad1a4','#ebb892','#f9dbbf','#ecc29f']);
 const wall='#795667',tile=pick([['#cc7558','#a35250'],['#ac695b','#874e55'],['#997480','#69546a']]);
 poly([[-32,-42],[10,-29],[10,7],[-32,-6]],c,wall);
 poly([[10,-29],[35,-42],[35,-6],[10,7]],'#b48c86',wall);
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  rect(-28+i*10,-34+i*3+j*15,6,9,wall);rect(-27+i*10,-33+i*3+j*15,4,7,rand()<.4?'#ffdc89':'#787797');
  if(i<3)rect(13+i*8,-24-i*4+j*15,4.5,9,wall)
 }
 poly([[-37,-42],[-10,-56],[10,-50],[10,-26]],tile[0],wall);
 poly([[10,-50],[40,-42],[10,-26]],tile[1],wall);
 for(let j=1;j<6;j++)line([[-36+7*j,-42+2.4*j],[-10+3*j,-55+j]],'#e79567',1);
 rect(-14,-61,6,11,wall);rect(-14,-60,4,10,'#efb989');g.restore()
}
for(let j=0;j<5;j++){
 for(let x=-10;x<1180;x+=18){
  if(x>253&&x<956)continue;
  let y=361+j*44+rand()*17;
  if(rand()<.19)cypress(x,y,rand()*48+40);
  grove(x,y,13+rand()*10,rand()<.5?green:pine);
 }
 for(let x=-7+j%2*57;x<1180;x+=106){
  if(x>253&&x<950)continue;
  if((j===3&&x<200)||j===4||rand()<.16)continue;
  villa(x+rand()*32-16,390+j*48+rand()*25,(.72+.12*j)*(.8+rand()*.45))
 }
}
const ink='#55526a';
const P=(x,y,z)=>{const [a,b]=Art.project(x,y,z);return [193+Art.origin[0]+a,38+Art.origin[1]+b]};
const plane=(x,y,w,d,z,c,s)=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]].map(v=>P(...v)),c,s);
function side(x,y,z,right,draw){
 const [a,b]=P(x,y,z);g.save();g.transform(1,right?-.5:.5,0,1,a,b);draw();g.restore()
}
function box(x,y,w,d,z,h,top,l,r){
 side(x,y+d,z,false,()=>rect(0,0,w,h,l));side(x+w,y+d,z,true,()=>rect(0,0,d,h,r));
 plane(x,y,w,d,z,top,ink)
}

function tree(x,y,size){
 const [a,b]=P(x,y,-211);trees.push([a,b,size]);
 oval(a+5,b,size,5,'#584e735e');
 rect(a-2,b-size*1.7,5,size*1.7,'#704955');
 rect(a-2,b-size*1.7,1.6,size*1.7,'#bc8366');
 for(let d of [-1,1])line([[a,b-size*.58],[a+d*size*.48,b-size*1.29]],'#674954',3);
 const pal=rand()<.5?green:['#40586a','#598363','#92a861','#d5cc74'];
 for(let d of [-1,1,0])grove(a+d*size*(.38+rand()*.22),b-size*(d===0?1.96:1.28+rand()*.45),size*(.56+rand()*.15),pal)
}
// Quay and promenade. All nearby geometry uses the office's own projection.
plane(-93,-93,920,920,-217,'#d1aca0',ink);
plane(-86,-86,920,920,-216,'#e8c6a9',ink);
plane(-55,-55,900,900,-215,'#898499');
plane(-15,-15,900,900,-214,'#c1a397',ink);
plane(-10,-10,890,890,-213,'#ecd0af',ink);
for(let j=0;j<932;j+=22){
 plane(j,0,.72,900,-213,"#cfa897");plane(0,j,900,.72,-213,"#cfa897")
}
for(let j=0;j<880;j+=30){
 plane(-36,j,2,16,-214,'#f4d9b5');plane(j,-36,16,2,-214,'#f4d9b5');
 for(let [x,y] of [[-90,j],[j,-90]]){
  let [a,b]=P(x,y,-216);rect(a-1,b-10,2,11,ink);
  let [u,v]=P(x<0?x:x+30,y<0?y:y+30,-206);line([[a,b-10],[u,v]],ink)
 }
}
const streetTrees=[];
function makeTree(x,y,size){
 const [a,b]=P(x,y,-211),save=g,el=document.createElement('canvas');el.width=128;el.height=144;
 g=el.getContext('2d');g.scale(1.5,1.5);g.translate(42-a,88-b);tree(x,y,size);

 g=save;streetTrees.push({a,b,el})
}
for(let i=280;i<810;i+=76){makeTree(-71,i,15+rand()*9);makeTree(i,-71,17+rand()*8)}


const foreground=document.createElement('canvas');
foreground.width=canvas.width;foreground.height=canvas.height;
g=foreground.getContext('2d');g.scale(1.5,1.5);
for(let [x,y] of [[48,404],[135,426],[225,413],[513,82],[535,154],[525,225]]){
 box(x-20,y-18,40,36,-201,12,'#709485','#ba8c7f','#997881');
 tree(x,y,27);
}
function drawLamp(x,y){
 const [a,b]=P(x,y,-212);
 oval(a,b,7,3,ink);
 rect(a-2,b-48,4,48,ink);
 rect(a-5,b-58,10,12,ink);rect(a-4,b-57,8,9,"#ffedb3");
 poly([[a-8,b-58],[a,b-65],[a+8,b-58]],ink);
 oval(a,b-52,15,15,"#ffeb951a")
}
for(const [x,y] of [[15,392],[486,30],[497,184]])drawLamp(x,y);
function facade(x,y,z,w,right,n){
 side(x,y,z,right,()=>{
  const wall=right?'#ae94a2':'#edc7ab',edge=right?'#80788f':'#bc9186';
  rect(0,0,w,100,wall);
  rect(0,0,w,11,'#57496447');
  rect(0,94,w,6,edge);
  const pitch=w/n;
  for(let i=0;i<n;i++){
   const u=i*pitch+10,b=pitch-20;
   rect(u-3,17,b+6,61,edge);
   rect(u-2,16,b+4,60,right?'#d7bec0':'#ffebcd');
   const lit=rand()<.45;
   rect(u,18,b,56,ink);
   rect(u+2,20,b-4,51,lit?'#ffd18d':right?'#68718c':'#7b89a0');
   rect(u+2,20,b-4,6,'#53455d55');
   if(lit){
    rect(u+4,61,b-8,10,'#c48879');
    rect(u+6,58,b-12,3,'#936074');
    rect(u+9,47,10,9,'#806078');
    rect(u+13,56,2,3,ink);
    rect(u+b*.63,36,1,15,ink);rect(u+b*.63-5,34,11,4,'#fff3bd')
   }else{
    poly([[u+2,21],[u+b*.64,21],[u+4,63],[u+2,63]],'#bacfdf6b')
   }
   for(let a of [.33,.66])rect(u+b*a-1,18,2,55,ink);
   rect(u,37,b,2,ink);rect(u-4,76,b+8,3,ink);
   rect(u-4,75,b+8,2,'#f1d5bc')
  }
  rect(0,0,2,99,ink);rect(w-2,0,2,99,ink)
 })
}
for(let z of [-12,-112]){
 facade(-3,335,z,422,false,7);facade(419,335,z,338,true,6)
}


drawLamp(136,369);
function ship(x,y,size,dir,t){
 const frame=dir===1?0:8;
 output.save();output.translate(x,y);output.scale(size,size);
 for(let j=0;j<76;j++){
  const d=80+((j*31+t*52)%145),dy=Math.sin(j*17)*(.081*d);
  output.fillStyle='rgba(255,245,217,'+(.75*(1-(d-80)/145))+')';
  output.fillRect(-dir*d-8,dy,16,1.9);
 }
 output.fillStyle='#44375a3d';output.beginPath();output.ellipse(0,2,100,9,0,0,Math.PI*2);output.fill();
 output.drawImage(spriteSheet,0,192*(frame>>2),256,192,-128,-128,256,192);output.restore()
}
return {streetTrees,horizon,sea,shore,foreground,ship,features,trees}})();
const dusk=(()=>{
function makeFleet(){
 const sheet=document.createElement('canvas');sheet.width=1024;sheet.height=768;
 const c=sheet.getContext('2d'),edge='#423951';
 for(let n=0;n<16;n++){
  const angle=n*Math.PI/8,C=Math.cos(angle),S=Math.sin(angle);
  c.save();c.translate(128+256*(n%4),128+192*(n>>2));
  const point=([x,y,z])=>[x*C-y*S,(x*S+y*C)*.39-z];
  function draw(ps,color,stroke=edge,l=1.45){
   c.beginPath();ps.map(point).forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
   if(color){c.closePath();c.fillStyle=color;c.fill()}
   if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
  }
  const rod=(a,b,color=edge,w=1.4)=>draw([a,b],null,color,w);
  function loop(length,width,offset=0,bow=false){
   let a=length,b=width,k=bow?32:8;
   return [[-a+8,-b],[a-k,-b],[a-4,-b*.47],[a,0],[a-4,b*.47],[a-k,b],[-a+8,b],[-a,b*.54],[-a,-b*.54]].map(([x,y])=>[x+offset,y]);
  }
  function band(ring,z,h,colors,windows=false,inset=1){
   const base=ring.map(([x,y])=>[x*inset,y*inset,z]),top=ring.map(([x,y])=>[x,y,z+h]);
   ring.forEach(([x,y],i)=>{
    const j=(i+1)%ring.length,dx=ring[j][0]-x,dy=ring[j][1]-y;
    if(dy*S-dx*C<=1e-5)return;
    const at=(u,t)=>[x+dx*u,y+dy*u,z+h*t];
    draw([base[i],base[j],top[j],top[i]],colors[dx*C-dy*S<-1?0:1],edge,1);
    if(!windows)return;
    const count=Math.max(1,Math.round(Math.hypot(dx,dy)/9));
    for(let q=0;q<count;q++){
     const u=(q+.15)/count,v=(q+.82)/count;
     draw([at(u,.28),at(v,.28),at(v,.86),at(u,.86)],q%5===1?'#544655':'#ffbf64',edge,.72);
     rod(at(u,.72),at(v,.72),'#ffeac495',1)
    }
   });
   draw(top,colors[2],edge,1);
  }
  const trim=['#d47c3d','#a34e40','#ffba5b'],ivory=['#b5bcd2','#7482a6','#9baec2'];
  const hull=loop(112,24,0,true);
  band(hull,0,12,['#373950','#2d3146','#73545b'],false,.9);
  band(hull,12,3,trim);band(hull,15,3,ivory);
  band(loop(89,19,-6),18,15,ivory,true);
  band(loop(97,23,-4),33,3,trim);
  band(loop(75,17,-5),36,14,ivory,true);
  band(loop(82,20,-5),50,3,ivory);
  for(let side of [-1,1]){
   if(side*C<0)continue;
   for(let y of [side*22]){
    for(let i=-92;i<=80;i+=10)rod([i,y,36],[i,y,43],edge,1);
    rod([-95,y,43],[79,y,43],edge,1.6);
    for(let x of [-59,43]){
     const [u,v]=point([x,y,37]);c.beginPath();c.ellipse(u,v,Math.max(1,4*Math.abs(C)),4,0,0,Math.PI*2);c.strokeStyle='#da5036';c.lineWidth=2.5;c.stroke()
    }
   }
  }
  const parts=[[-64,0],[-18,1],[48,2],[83,3]].sort((a,b)=>(a[0]-b[0])*S);
  for(const [x,type] of parts){
   if(type===1){
    const chimney=Array.from({length:16},(_,i)=>[x+11*Math.cos(i*Math.PI/8),9*Math.sin(i*Math.PI/8)]);
    band(chimney,53,25,['#f6ac45','#cf7438','#e28d39']);
    band(chimney,78,8,['#444055','#36374c','#25293e']);
   }else if(type===2){
    band(loop(16,14,x),53,12,ivory,true);band(loop(19,16,x),65,2,trim);
    rod([x,0,67],[x,0,81],edge,2);rod([x,-9,77],[x,9,77],edge,2);
   }else{
    const z=type===0?53:36,high=type===0?92:76;
    rod([x,0,z],[x,0,high],edge,2);
    rod([x,0,high-5],[x+(x<0?-34:19),0,20],'#55445e',.9);
    if(type===0){
     const [u,v]=point([x,0,high]);c.fillStyle='#d8443c';c.fillRect(u-15,v,15,10);
     c.fillStyle='#fff7da';c.beginPath();c.arc(u-5,v+5,3,0,7);c.fill();c.fillStyle='#d8443c';c.beginPath();c.arc(u-6,v+5,2.4,0,7);c.fill()
    }
   }
  }
  c.restore();
 }
 return sheet;
}

const features=[],trees=[];
const canvas=document.createElement('canvas');
canvas.width=1770;canvas.height=996;
let g=canvas.getContext('2d');
g.scale(1.5,1.5);
let seed=182;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const pick=a=>a[Math.floor(rand()*a.length)];
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(ps,c,stroke,w=1){
 g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 if(c){g.closePath();g.fillStyle=c;g.fill()}
 if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
}
const line=(ps,c,w)=>poly(ps,null,c,w);
function oval(x,y,a,b,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill()}
function grad(a,b,colors){
 let v=g.createLinearGradient(0,a,0,b);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));rect(0,a,1180,b-a,v)
}
function halo(c,x,y,r,hex,alpha=1,sy=1){
 c.save();c.translate(x,y);c.scale(1,sy);c.globalAlpha*=alpha;
 const k=c.createRadialGradient(0,0,0,0,0,r);
 for(const [n,a] of [[0,'ff'],[.18,'94'],[.5,'39'],[1,'00']])k.addColorStop(n,hex+a);
 c.fillStyle=k;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
function bulb(c,x,y,r,tint,core='#fff6ca',strength=.6){
 halo(c,x,y,r*6,tint,strength);
 c.fillStyle=core;c.fillRect(x-r*.72,y-r*.72,1.44*r,1.44*r)
}
const homes=[],shine=[];
let starSeed=718;
function sparkle(){starSeed=(starSeed*16807)%2147483647;return starSeed/2147483647}
grad(0,164,['#0c1033','#192959','#53518b','#976fa1']);
for(let i=0;i<29;i++){
 const x=rand()*1180,y=rand()*78;
 for(let j=0;j<15;j++)rect(x+rand()*100,y+Math.floor(rand()*6)*2,10+rand()*62,2,'#8881d114')
}
for(let i=0;i<227;i++){
 const x=sparkle()*1180,y=sparkle()*124;
 if(Math.hypot(x-157,y-76)<33)continue;
 const size=sparkle();
 if(size>.94){rect(x-1.6,y,4,.75,'#fff7de');rect(x,y-1.6,.75,4,'#fff7de');halo(g,x,y,5,'#ceeaff',.42)}
 else rect(x,y,.6+size,.6+size,pickStar(i))
}
function pickStar(i){return ['#fff5cfce','#c9d7fd9c','#c1ceff55'][i%3]}
halo(g,157,76,82,'#a7dafa',.42);
halo(g,142,84,42,'#ecf7ff',.32);
g.save();g.translate(157,76);g.rotate(-.38);
g.beginPath();g.arc(0,0,27,Math.acos(7/27),Math.PI*2-Math.acos(7/27));
g.arc(14,0,27,Math.PI+Math.acos(7/27),Math.PI-Math.acos(7/27),true);
g.fillStyle='#fff7cf';g.shadowColor='#dbf5ff';g.shadowBlur=15;g.fill();g.restore();
grad(135,665,['#485385','#1a4271','#102e56','#112244','#0a163b']);
for(let i=0;i<5600;i++){
 let x=rand()*1180,y=135+rand()*440;
 rect(x,y,rand()*19+1,rand()*1.5,pick(['#6192c243','#14245560','#75bef34d','#7183c636']))
}
for(let i=0;i<440;i++){
 const y=136+rand()*294,x=157+(rand()-.5)*(36+y*.45);
 shine.push([x,y,rand()*20+2,1+rand()*1.6,rand()*6.28])
}
function shimmer(t){
 halo(output,157,228,63,'#a3ddff',.32,1.35);
 for(let i=0;i<84;i++){
  const y=170+i*1.64,r=7+i*.28;
  const x=157+r*(.6*Math.cos(i*31)+.43*Math.sin(t*.76+i*3.1));
  output.globalAlpha=(.45+.32*Math.cos(t*1.1+i*4.9))*(1-i/107);
  output.fillStyle=i%3?'#e0f6ff':'#fff4c4';
  output.fillRect(x-5,y,7+5*Math.sin(i*19+t),1.1)
 }
 for(const [x,y,w,h,phase] of shine){
  if(y<169||y>332)continue;
  const strength=Math.exp(-Math.abs(x-157)/26)*(1-(y-169)/218);
  output.globalAlpha=strength*(.61+.36*Math.cos(phase+t*1.23));
  output.fillStyle=phase<3?'#fff1c3':'#c6efff';
  output.fillRect(x+2*Math.sin(t*.75+phase),y,w,h*.68);
 }
 output.globalAlpha=1;
}
function houseLights(t,near){
 for(const [x,y,s,i,lit] of homes){
  if((s>.5)!==near)continue;
  const v=.5+.5*Math.sin(t*(.12+.018*(i%7))+i*2.4);
  const a=i%4===0||i%7===0 ? .04+.88*v*v*(3-2*v) : lit?.88:.06;
  output.save();output.translate(x,y);output.scale(s,s);output.globalAlpha=a;
  halo(output,2.5,5,14,'#ff9b37',.65);
  for(let u of [0,2.9]){
   output.fillStyle='#fff3b5';output.fillRect(u,0,2,3);
   output.fillStyle='#ffbc65';output.fillRect(u,4,2,6);
  }
  output.restore()
 }
}
function grove(x,y,r,colors){
 const [dark,mid,light,glow]=colors;
 for(let n=0;n<6;n++){
  const a=n*2.4,b=r*(n===5?.84:.72),u=x+Math.cos(a)*r*.51,v=y+Math.sin(a)*r*.45;
  oval(u,v,b,b,dark);oval(u-b*.12,v-b*.22,b*.85,b*.85,mid);
  for(let j=0;j<8;j++){
   const t=rand()*3.7+2.9;
   oval(u+b*.62*Math.cos(t),v+b*.65*Math.sin(t),b*(.19+rand()*.26),b*.34,j%4?mid:light)
  }
  if(n>2)for(let j=0;j<10;j++)rect(u+(rand()-.62)*b,v-rand()*b,1+b*.2,1+b*.13,j%3?light:glow)
 }
}
const green=['#39596a','#46756f','#7d9c72','#67929c'],pine=['#384960','#406668','#658878','#97af82'];
function cypress(x,y,h){
 const w=h*.098;
 oval(x,y-h*.45,w,h*.43,'#304c61');oval(x-1,y-h*.52,w*.75,h*.48,'#396766');
 for(let j=0;j<19;j++)rect(x-rand()*w,y-h*(.1+.74*rand()),w*.46,2,'#6f968380')
}
function yali(x,y,s,paint,variant=0){features.push(["house",x,y,s]);
 g.save();g.translate(x,y);g.scale(s,s);
 const dark='#372e49',ivory='#a4a4ac',shutter=variant?'#457a75':'#8a4950',red=variant?'#6f3a53':'#4e3653';
 function windowBay(u,v,lit){
  homes.push([x+(u+1)*s,y+(v+1)*s,s,homes.length,lit]);
  rect(u-1,v-1,9,14,ivory);rect(u,v,7,12,dark);
  rect(u+1,v+1,5,10,'#202844');
  rect(u+1,v+1,5,2,'#393958');
  rect(u+3,v,.8,12,ivory);rect(u,v+4,7,1,ivory);
  rect(u-2,v+12,11,1.5,dark);
  for(const t of [u-3,u+8])rect(t,v,2,12,shutter);
 }
 rect(-52,-46,104,47,dark);rect(-51,-45,102,45,paint);
 for(let j=-43;j<0;j+=3)rect(-50,j,100,.6,'#974e523d');
 for(let u of [-50,-21,18,47])rect(u,-45,3,45,ivory);
 rect(-54,-24,108,3,dark);rect(-54,-24,108,2,ivory);
 for(let i of [-45,-31,24,38])for(let v of [-41,-19])windowBay(i,v,(i+v)%3===0);
 rect(-33,-61,6,12,dark);rect(-34,-62,8,2,paint);
 poly([[-58,-46],[-37,-58],[34,-58],[58,-46]],red,dark);
 for(let j=-34;j<=34;j+=5)line([[j,-57],[j*1.35,-47]],'#e59972',.85);
 rect(-57,-46,114,2,ivory);
 rect(-16,-24,32,24,shutter);rect(-6,-19,12,19,dark);
 for(let t of [-5,1])rect(t,-17,4,8,'#eab077');
 rect(-21,-48,42,29,dark);rect(-20,-47,40,26,paint);
 for(let t of [-16,-4,8])windowBay(t,-42,true);
 rect(-23,-25,46,3,ivory);
 for(let t=-20;t<22;t+=4)rect(t,-29,1,7,dark);
 rect(-22,-30,44,1.5,dark);
 poly([[-26,-47],[0,-64],[26,-47]],red,dark);
 poly([[-19,-48],[0,-60],[19,-48]],ivory);
 oval(0,-53,3,3,shutter);
 rect(-60,0,120,4,dark);rect(-60,0,120,1,ivory);
 for(let i=-56;i<=56;i+=8)rect(i,-5,1.4,6,dark);
 rect(-56,-5,112,1,dark);
 g.restore()
}
const horizon=document.createElement('canvas');horizon.width=1770;horizon.height=996;
g=horizon.getContext('2d');g.scale(1.5,1.5);
for(let k=0;k<3;k++){
 for(let x=0;x<1180;x+=2){
  const y=101+22*k+11*Math.sin(x/69+k*3)+4*Math.sin(x/22)+9*Math.cos(x/143);
  rect(x,y,2,166-y,['#424273','#302f5a','#242848'][k]);
  const a=rand()*3+1;
  oval(x,y,a,a,['#424273','#302f5a','#242848'][k])
 }
}
for(let x=0;x<1180;x+=5){
 const h=rand()*8+4;oval(x,163-h*.5,6,h,'#161e3f');rect(x,166,5,rand()*10,'#755e802a')
}
for(let [x,v] of [[48,0],[287,1],[905,0],[1128,1]]){
 yali(x,166,.38,v?'#dabeac':'#b3857f',v);
 for(let j=0;j<12;j++)rect(x-10+rand()*22,168+rand()*8,rand()*8,1,'#ffd29a66')
}
seed=1253;
// Two suspension cables and hangers on the distant Bosphorus crossing.
for(let d of [7,0]){
 const col=d?'#45396a':'#928dcc';
 for(let x0 of [600,836,1072]){
  let last;
  for(let u=0;u<=236;u++){
   const x=x0+u+d,y=30+(x0===600?67*(1-(u/236)**2):x0===1072?67*(1-(1-u/236)**2):56*4*u*(236-u)/(236*236))+d*.33;
   if(last)line([last,[x,y]],col,1.6);
   if(u%9===0)line([[x,y],[x,99]],col,.7);
   last=[x,y];
  }
 }
 for(let x of [836,1072]){
  rect(x+d-3,23,6,147,col);rect(x+d-2,24,1.5,144,'#a69bd6');rect(x+d-1,20,2,3,'#ffb78f');
  rect(x+d-8,162,16,8,col)
 }
}
rect(578,96,610,6,'#413262');rect(578,96,610,1.5,'#efb082');
for(let x=670;x<1180;x+=10)rect(x,94,3,1.8,pick(['#fff6ca','#ec927e']));
// Keep the original scenery seed independent of the flock.
for(let i=0;i<24;i++)rand();

for(let i=0;i<236;i+=6){
 for(let base of [600,836,1072]){
  const x=base+i,y=30+(base===600?67*(1-(i/236)**2):base===1072?67*(1-(1-i/236)**2):56*4*i*(236-i)/(236*236));
  bulb(g,x,y,1.04,'#8dbaff','#e0f7ff',.8)
 }
}
for(let x=669;x<1180;x+=10)bulb(g,x+2,95,1.2,'#ffbb72','#ffe6b1',.67);
for(let x of [836,1072]){
 for(let u of [x,x+7]){
  bulb(g,u,21,1.7,'#ff355d','#ff737e');
  halo(g,u,78,10,'#a08eff',.52,7)
 }
 for(let i=0;i<44;i++)rect(x-7+sparkle()*18,171+sparkle()*64,2+sparkle()*7,1,'#b498ff66')
}
for(let x of [48,287,905,1128]){
 for(let i=0;i<53;i++)rect(x-17+sparkle()*31,169+sparkle()*31,1+sparkle()*5,1,'#f5c68866')
}
const spriteSheet=makeFleet();

const sea=document.createElement('canvas');sea.width=canvas.width;sea.height=canvas.height;
sea.getContext('2d').drawImage(canvas,0,0);
const shore=document.createElement('canvas');shore.width=canvas.width;shore.height=canvas.height;
g=shore.getContext('2d');g.scale(1.5,1.5);
// Several blocks separate the waterfront from the office.
for(let x=0;x<1180;x+=2){
 let y=329+Math.sin(x/60)*15-18*Math.cos(x/104);
 rect(x,y,2,665-y,'#253960')
}
for(let x=-5;x<1180;x+=11){
 const y=331+Math.sin(x/60)*15-18*Math.cos(x/104);
 grove(x,y,8+rand()*9,pine);
 if(rand()<.23)cypress(x,y+6,22+rand()*23)
}
yali(84,330,.89,'#bb9d94',1);
yali(1085,330,.82,'#995866',0);
seed=384;
function villa(x,y,s){features.push(["villa",x,y,s]);
 g.save();g.translate(x,y);g.scale(s,s);
 const c=pick(['#fad1a4','#ebb892','#f9dbbf','#ecc29f']);
 const wall='#795667',tile=pick([['#cc7558','#a35250'],['#ac695b','#874e55'],['#997480','#69546a']]);
 poly([[-32,-42],[10,-29],[10,7],[-32,-6]],c,wall);
 poly([[10,-29],[35,-42],[35,-6],[10,7]],'#b48c86',wall);
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  rect(-28+i*10,-34+i*3+j*15,6,9,wall);rect(-27+i*10,-33+i*3+j*15,4,7,rand()<.4?'#ffdc89':'#787797');
  if(i<3)rect(13+i*8,-24-i*4+j*15,4.5,9,wall)
 }
 poly([[-37,-42],[-10,-56],[10,-50],[10,-26]],tile[0],wall);
 poly([[10,-50],[40,-42],[10,-26]],tile[1],wall);
 for(let j=1;j<6;j++)line([[-36+7*j,-42+2.4*j],[-10+3*j,-55+j]],'#e79567',1);
 rect(-14,-61,6,11,wall);rect(-14,-60,4,10,'#efb989');g.restore()
}
for(let j=0;j<5;j++){
 for(let x=-10;x<1180;x+=18){
  if(x>253&&x<956)continue;
  let y=361+j*44+rand()*17;
  if(rand()<.19)cypress(x,y,rand()*48+40);
  grove(x,y,13+rand()*10,rand()<.5?green:pine);
 }
 for(let x=-7+j%2*57;x<1180;x+=106){
  if(x>253&&x<950)continue;
  if((j===3&&x<200)||j===4||rand()<.16)continue;
  villa(x+rand()*32-16,390+j*48+rand()*25,(.72+.12*j)*(.8+rand()*.45))
 }
}
const ink='#252343';
const P=(x,y,z)=>{const [a,b]=Art.project(x,y,z);return [193+Art.origin[0]+a,38+Art.origin[1]+b]};
const plane=(x,y,w,d,z,c,s)=>poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]].map(v=>P(...v)),c,s);
function side(x,y,z,right,draw){
 const [a,b]=P(x,y,z);g.save();g.transform(1,right?-.5:.5,0,1,a,b);draw();g.restore()
}
function box(x,y,w,d,z,h,top,l,r){
 side(x,y+d,z,false,()=>rect(0,0,w,h,l));side(x+w,y+d,z,true,()=>rect(0,0,d,h,r));
 plane(x,y,w,d,z,top,ink)
}

function tree(x,y,size){
 const [a,b]=P(x,y,-211);trees.push([a,b,size]);
 oval(a+5,b,size,5,'#584e735e');
 rect(a-2,b-size*1.7,5,size*1.7,'#704955');
 rect(a-2,b-size*1.7,1.6,size*1.7,'#bc8366');
 for(let d of [-1,1])line([[a,b-size*.58],[a+d*size*.48,b-size*1.29]],'#674954',3);
 const pal=rand()<.5?green:['#40586a','#598363','#92a861','#81918a'];
 for(let d of [-1,1,0])grove(a+d*size*(.38+rand()*.22),b-size*(d===0?1.96:1.28+rand()*.45),size*(.56+rand()*.15),pal)
}
// Quay and promenade. All nearby geometry uses the office's own projection.
plane(-93,-93,920,920,-217,'#d1aca0',ink);
plane(-86,-86,920,920,-216,'#a18687',ink);
plane(-55,-55,900,900,-215,'#404563');
plane(-15,-15,900,900,-214,'#c1a397',ink);
plane(-10,-10,890,890,-213,'#9a8490',ink);
for(let j=0;j<932;j+=22){
 plane(j,0,.72,900,-213,"#786981");plane(0,j,900,.72,-213,"#786981")
}
for(let j=0;j<880;j+=30){
 plane(-36,j,2,16,-214,'#d7c5ac');plane(j,-36,16,2,-214,'#d7c5ac');
 for(let [x,y] of [[-90,j],[j,-90]]){
  let [a,b]=P(x,y,-216);rect(a-1,b-10,2,11,ink);
  let [u,v]=P(x<0?x:x+30,y<0?y:y+30,-206);line([[a,b-10],[u,v]],ink)
 }
}
const streetTrees=[];
function makeTree(x,y,size){
 const [a,b]=P(x,y,-211),save=g,el=document.createElement('canvas');el.width=128;el.height=144;
 g=el.getContext('2d');g.scale(1.5,1.5);g.translate(42-a,88-b);tree(x,y,size);
 g.globalCompositeOperation='source-atop';g.fillStyle='#07133f75';g.fillRect(a-42,b-88,86,96);
 g=save;streetTrees.push({a,b,el})
}
for(let i=280;i<810;i+=76){makeTree(-71,i,15+rand()*9);makeTree(i,-71,17+rand()*8)}


function tint(context,alpha){
 context.save();context.globalCompositeOperation="source-atop";context.globalAlpha=alpha;
 context.fillStyle="#07133f";context.fillRect(0,0,1180,664);context.restore()
}
tint(g,.46);
const foreground=document.createElement('canvas');
foreground.width=canvas.width;foreground.height=canvas.height;
g=foreground.getContext('2d');g.scale(1.5,1.5);
for(let [x,y] of [[48,404],[135,426],[225,413],[513,82],[535,154],[525,225]]){
 box(x-20,y-18,40,36,-201,12,'#709485','#ba8c7f','#997881');
 tree(x,y,27);
}

function streetLight(a,b){
 halo(g,a,b,49,'#ffaf41',.76,.4);
 halo(g,a,b-52,48,'#ffb74e',.59);
 const haze=g.createLinearGradient(a,b-53,a,b);
 haze.addColorStop(0,'#ffe6a64d');haze.addColorStop(1,'#ffbe5412');
 poly([[a-3,b-53],[a+3,b-53],[a+26,b],[a-26,b]],haze);
 bulb(g,a,b-52,4.5,'#ffc355','#fffbd9',.94)
}
tint(g,.48);
function drawLamp(x,y){
 const [a,b]=P(x,y,-212);
 oval(a,b,7,3,ink);
 rect(a-2,b-48,4,48,ink);
 rect(a-5,b-58,10,12,ink);rect(a-4,b-57,8,9,"#ffedb3");
 poly([[a-8,b-58],[a,b-65],[a+8,b-58]],ink);
 streetLight(a,b)
}
for(const [x,y] of [[15,392],[486,30],[497,184]])drawLamp(x,y);
function facade(x,y,z,w,right,n){
 side(x,y,z,right,()=>{
  const wall=right?'#39345b':'#5a577b',edge=right?'#282847':'#484668';
  rect(0,0,w,100,wall);
  rect(0,0,w,11,'#57496447');
  rect(0,94,w,6,edge);
  const pitch=w/n;
  for(let i=0;i<n;i++){
   const u=i*pitch+10,b=pitch-20;
   rect(u-3,17,b+6,61,edge);
   rect(u-2,16,b+4,60,right?'#666581':'#878399');
   const lit=rand()<.45;
   rect(u,18,b,56,ink);
   rect(u+2,20,b-4,51,lit?'#ffbb64':right?'#151d40':'#263053');
   rect(u+2,20,b-4,6,'#53455d55');
   if(lit){
    halo(g,u+b/2,43,43,'#ffb544',.30,1.3);
    rect(u+4,61,b-8,10,'#945158');
    rect(u+6,58,b-12,3,'#773f51');
    rect(u+9,47,10,9,'#806078');
    rect(u+13,56,2,3,ink);
    rect(u+b*.63,36,1,15,ink);rect(u+b*.63-5,34,11,4,'#fff3bd')
   }else{
    poly([[u+2,21],[u+b*.64,21],[u+4,63],[u+2,63]],'#718fcc4b')
   }
   for(let a of [.33,.66])rect(u+b*a-1,18,2,55,ink);
   rect(u,37,b,2,ink);rect(u-4,76,b+8,3,ink);
   rect(u-4,75,b+8,2,'#9d89a2')
  }
  rect(0,0,2,99,ink);rect(w-2,0,2,99,ink)
 })
}
for(let z of [-12,-112]){
 facade(-3,335,z,422,false,7);facade(419,335,z,338,true,6)
}


drawLamp(136,369);
function ship(x,y,size,dir,t){
 const frame=dir===1?0:8;
 output.save();output.translate(x,y);output.scale(size,size);
 for(let j=0;j<76;j++){
  const d=80+((j*31+t*52)%145),dy=Math.sin(j*17)*(.081*d);
  output.fillStyle='rgba(255,245,217,'+(.32*(1-(d-80)/145))+')';
  output.fillRect(-dir*d-8,dy,16,1.9);
 }
 output.fillStyle='#44375a3d';output.beginPath();output.ellipse(0,2,100,9,0,0,Math.PI*2);output.fill();
 output.drawImage(spriteSheet,0,192*(frame>>2),256,192,-128,-128,256,192);
 output.scale(dir,1);
 for(let u of [-68,-40,-12,16,44,72]){
  bulb(output,u,-24,2.8,'#ffb036','#fff6b8',.79);
  for(let j=0;j<9;j++){
   output.fillStyle='rgba(255,195,98,'+(.53-j*.05)+')';
   output.fillRect(u+Math.sin(u+j*7+t*2)*8,5+j*3,9,1.9)
  }
 }
 for(let u of [-60,-28,4,36,64])bulb(output,u,-44,2.2,'#ffc66e','#fff1aa');
 bulb(output,82,-76,2.6,'#c6f8ff','#fff');
 bulb(output,-64,-92,2.6,'#ff3553','#ff988e');
 bulb(output,52,-61,3,'#ffd68e','#fff');
 output.restore()

}
return {streetTrees,horizon,sea,shore,foreground,ship,features,trees,shimmer,houseLights}})();
const carsImage=new Image();
carsImage.src='data:image/png;base64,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';
// Each lane stays on one axis of Art.project. Both endpoints are fully occluded or offscreen.
const randomBetween=(lo,hi)=>lo+Math.random()*(hi-lo);
const lanes=[[true,-25,0],[true,-45,2],[false,-45,1],[false,-25,3]].map(([right,lane,col])=>({
 right,lane,col,start:right?285:205,span:right?480:420,cars:[],wait:randomBetween(0,4)
}));
function drive(dt){
 for(const lane of lanes){
  const cars=lane.cars;
  lane.wait-=dt;
  if(lane.wait<=0 && (!cars.length || cars.at(-1).d>67)){
   const cruise=randomBetween(22,45);
   cars.push({d:0,row:Math.floor(Math.random()*4),cruise,speed:cruise*randomBetween(.78,1.04),
    target:cruise,hold:randomBetween(.6,2.7),gap:randomBetween(52,65),headway:randomBetween(.55,1.2)});
   lane.wait=Math.random()<.3?randomBetween(1.8,3.3):randomBetween(3.6,7.7);
  }
  let lead=null;
  for(const car of cars){
   if((car.hold-=dt)<=0){
    car.target=car.cruise*randomBetween(.82,1.15);
    car.hold=randomBetween(1.1,3.9);
   }
   let desired=car.target;
   if(lead){
    const space=lead.d-car.d-car.gap-car.speed*car.headway;
    desired=Math.min(desired,Math.max(0,lead.speed+.72*space));
   }
   car.speed+=Math.max(-13*dt,Math.min(7*dt,desired-car.speed));
   car.d+=car.speed*dt;
   if(lead)car.d=Math.min(car.d,lead.d-50);
   lead=car;
  }
  while(cars.length && cars[0].d>lane.span)cars.shift()
 }
}
// Prime each lane independently so the first visible frame already has passing traffic.
for(let i=0;i<800;i++)drive(.05);

function carLights(x,y,col,row,beam){
 const rear=col>=2,L=[18,18,15,19][row];
 output.save();output.translate(x,y);output.scale(col%2?-1:1,1);
 if(beam){
  const sign=rear?-1:1;
  output.save();output.scale(sign,sign);
  output.transform(1,.5,-1,.5,0,0);
  const light=output.createLinearGradient(L,0,L+41,0);
  light.addColorStop(0,'#fffde3a3');light.addColorStop(.42,'#dbefff40');light.addColorStop(1,'#c4e8ff00');
  for(const j of [-5,5]){
   output.beginPath();output.moveTo(L-1,j-2);output.lineTo(L+41,j-10);output.lineTo(L+41,j+10);output.lineTo(L-1,j+2);
   output.fillStyle=light;output.fill()
  }
  output.restore()
 }else{
  for(const j of [-5.5,5.5]){
   bulb(output,L-j,(L+j)/2-6.2,1.95,rear?'#ff2031':'#ddf6ff',rear?'#ff3943':'#ffffff',.9);
  }
  bulb(output,-L-6,(-L+6)/2-5.5,1.32,rear?'#deebff':'#ff2339',rear?'#ffffff':'#ff3f3f',.68)
 }
 output.restore()
}
function traffic(){
 if(!carsImage.naturalWidth)return;
 const list=[];
 for(const {right,lane,col,start,span,cars} of lanes){
  for(const {d,row} of cars){
   const u=start+(col<2?d:span-d);
   const [x,y]=right?P(u,lane,-215):P(lane,u,-215);
   list.push({x,y,col,row});
  }
 }
 for(const {x,y,col,row} of list.sort((a,b)=>a.y-b.y)){
  reflections(x,y,col);
  output.save();output.globalAlpha=Math.max(night,.6*rain,.75*fog);
  carLights(x,y,col,row,true);output.restore();
  output.drawImage(carsImage,col*192,row*144,192,144,x-32,y-31,64,48);
  output.save();output.globalAlpha=Math.max(night,.72*rain,.85*fog);carLights(x,y,col,row,false);output.restore();
 }
}
function gull(initial){
 const dir=Math.random()<.52?1:-1,scale=randomBetween(.64,1.25);
 return {dir,scale,x:initial?randomBetween(0,1180):(dir>0?-15:1195),base:randomBetween(23,78),
  speed:randomBetween(9,23)*scale,rate:randomBetween(.38,.96),lift:randomBetween(4,11),
  phase:randomBetween(0,6.28),gust:randomBetween(0,6.28),flap:0,beats:randomBetween(1.6,3.1),
  glide:randomBetween(0,3),burst:0,delay:initial?0:randomBetween(.5,8)};
}
const flock=Array.from({length:12},()=>gull(true));
function fly(dt){
 for(const bird of flock){
  if((bird.delay-=dt)>0)continue;
  bird.phase+=dt*bird.rate;bird.gust+=dt*.38;
  if(bird.burst>0){
   bird.burst-=dt;bird.flap+=dt*bird.beats*2*Math.PI;
   if(bird.burst<=0){bird.glide=randomBetween(1.4,5.8);bird.flap=0}
  }else if((bird.glide-=dt)<=0){
   bird.burst=Math.floor(randomBetween(2,6))/bird.beats;
  }
  bird.x+=bird.dir*dt*bird.speed*(1+.19*Math.sin(bird.gust)+(bird.burst>0?.16:0));
  if((bird.x< -14 && bird.dir<0)||(bird.x>1194 && bird.dir>0))Object.assign(bird,gull(false))
 }
}
function drawBirds(){
 for(const b of flock){
  if(b.delay>0)continue;
  const y=b.base+Math.sin(b.phase)*b.lift+4*Math.sin(b.gust)+.55*Math.sin(b.flap);
  const tip=-1.8-3*Math.sin(b.flap),bend=-2.5-1.2*Math.sin(b.flap);
  output.save();output.translate(b.x,y);output.scale(b.scale*b.dir,b.scale);
  output.rotate(.14*Math.cos(b.phase));
  output.strokeStyle=b.scale<.9?'#141539':'#101430';output.lineWidth=1.35;
  output.beginPath();output.moveTo(-6,tip);output.lineTo(-3,bend);output.lineTo(0,0);
  output.lineTo(2.6,bend);output.lineTo(6,tip+.4);output.stroke();
  output.fillStyle=output.strokeStyle;output.fillRect(-1,-.65,3,1.35);output.restore()
 }
}
let simulated=0;
function advance(t){
 let delta=Math.min(.25,Math.max(0,t-simulated));simulated=t;
 while(delta>0){const dt=Math.min(delta,.04);drive(dt*(1-.37*snow-.15*rain));fly(dt);delta-=dt}
}
const c=output;
const presets={
 acik:[0,0,0,0,0],bulutlu:[.85,0,0,.09,0],yagmur:[.96,.55,0,.16,0],
 kar:[.8,0,1,.21,0],sis:[.56,0,0,1,0],firtina:[1,1,0,.23,1]
};
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const mix=(a,b,w)=>a+(b-a)*w;
let now=0,night=+document.body.classList.contains('night'),kind=document.body.dataset.weather||'acik';
let state=[...presets[kind],presets[kind][1],presets[kind][2]],from=state.slice(),since=-50;
let [cloud,rain,snow,fog,storm,wet,cover]=state;
let wind=0,fall=0,flakes=0,boltX=0,boltWhen=-20,bolt=[];
function climate(t,dt){
 const mode=document.body.dataset.weather;
 if(mode!==kind){kind=mode;from=state.slice();since=t}
 const p=presets[kind]||presets.acik;
 const goals=[...p,p[1],p[2]];
 state=goals.map((target,i)=>{
  const rising=target>from[i];
  const start=rising?[0,3,2,0,1,6,5][i]:0;
  const duration=rising?[6,10,10,10,7,14,17][i]:[10,5,5,9,5,13,15][i];
  return mix(from[i],target,reduce.matches?1:smooth((t-since-start)/duration))
 });
 [cloud,rain,snow,fog,storm,wet,cover]=state;
 const target=+document.body.classList.contains('night');
 night=reduce.matches?target:night+Math.sign(target-night)*Math.min(Math.abs(target-night),dt*.43);
 wind+=dt*(6+storm*21+rain*4);fall+=dt*(260+storm*175);flakes+=dt*35;
}
const R=(a,b)=>a+Math.random()*(b-a);
const drops=Array.from({length:1180},()=>[R(0,1180),R(0,690),R(.49,1.48),R(0,6.28)]);
const clouds=Array.from({length:25},(_,i)=>[i*61,R(-9,96),R(.58,1.45),R(.45,1.25)]);
const puff=document.createElement('canvas');puff.width=300;puff.height=94;
const pc=puff.getContext('2d');
for(let i=0;i<70;i++){
 const x=R(18,282),h=8+Math.sin(x*Math.PI/300)*R(3,27);
 pc.fillStyle='#fff';pc.beginPath();pc.ellipse(x,64-h*.5,17,h,0,0,Math.PI*2);pc.fill()
}
pc.globalCompositeOperation='source-in';
const cg=pc.createLinearGradient(0,16,0,88);cg.addColorStop(0,'#e3e9f5');cg.addColorStop(1,'#7587aa');pc.fillStyle=cg;pc.fillRect(0,0,300,94);
function wash(color,opacity,y=0,height=664){
 if(opacity<.001)return;
 c.save();c.globalAlpha=opacity;c.fillStyle=color;c.fillRect(0,y,1180,height);c.restore()
}
function veil(amount){
 if(amount<.001)return;
 c.save();c.globalAlpha=amount;
 c.fillStyle='rgb('+[188-135*night,204-137*night,218-123*night].map(Math.round).join(',')+')';
 c.fillRect(0,0,1180,664);c.restore()
}
// Reveal the original moon through a soft break in the clouds.
const moonPatch=document.createElement('canvas');
moonPatch.width=246;moonPatch.height=246;
{
 const ctx=moonPatch.getContext('2d');
 ctx.drawImage(dusk.sea,-114,9);
 const mask=ctx.createRadialGradient(123,123,44,123,123,123);
 mask.addColorStop(0,'#fff');mask.addColorStop(1,'rgba(255,255,255,0)');
 ctx.globalCompositeOperation='destination-in';ctx.fillStyle=mask;ctx.fillRect(0,0,246,246)
}
function sky(t){
 if(cloud>.001){
  c.save();c.beginPath();c.rect(0,0,1180,161);c.clip();
  const v=c.createLinearGradient(0,0,0,161);
  const color=[120-86*night-30*storm,140-95*night-31*storm,169-96*night-30*storm].map(Math.round).join(',');
  v.addColorStop(0,'rgba('+color+',1)');v.addColorStop(.58,'rgba('+color+',.97)');v.addColorStop(1,'rgba('+color+',0)');
  c.globalAlpha=cloud;c.fillStyle=v;c.fillRect(0,0,1180,161);
  c.globalAlpha=cloud*(.41-.28*night-.09*storm);
  for(const [x,y,s,r] of clouds)c.drawImage(puff,((x+wind*r)%1640)-434,y-41,300*s,70*s);
  c.restore();
  wash('#1c2b4c',cloud*(.18+.28*storm));
  wash(night>.5?'#22325a':'#768da4',.51*cloud,168,175);
 }
 if(rain>.01||storm>.01){
  c.save();
  for(let i=0;i<180;i++){
   const [x,y,r,p]=drops[i],v=(p+t*r*1.28)%1;
   c.globalAlpha=(1-v)*rain*.57;c.strokeStyle='#c0dfef';c.lineWidth=.7;
   c.beginPath();c.ellipse(x,172+y*.22,1+6*v,.32+1.7*v,0,0,Math.PI*2);c.stroke();
   if(storm>.05){
    c.globalAlpha=.48*storm;c.beginPath();let u=(x+wind*1.4)%1180;
    c.moveTo(u,175+y*.2);c.lineTo(u+7,172+y*.2+Math.sin(t*2+p));c.lineTo(u+17,175+y*.2);c.stroke()
   }
  }c.restore()
 }
 blend(day.horizon,dusk.horizon,night);
 wash('#223454',.11*cloud+.12*storm);
 if(night){c.globalAlpha=night;dusk.houseLights(t,false);c.globalAlpha=1}
 const reveal=night*Math.min(1,cloud/.85)*(1-storm)*(1-snow)*(1-smooth((fog-.16)/.84));
 if(reveal>.001){c.save();c.globalAlpha=reveal;c.drawImage(moonPatch,76,-6,164,164);c.restore()}
 veil(.77*fog);
}
function precip(t,far){
 if(rain+snow<.001)return;
 c.save();
 const start=far?0:435,end=far?435:drops.length;
 const mod=(x,m)=>(x%m+m)%m;
 for(let i=start;i<end;i++){
  let [u,v,r,p]=drops[i],k=r*(far?.57:1);
  if(rain>.005&&i%100<rain*100){
   let x=mod(u-70*k*t-wind*3,1200)-10,y=(v+fall*k)%690-12;
   c.strokeStyle=night>.5?'#c6ddff':'#e9f9ff';c.globalAlpha=(far?.31:.52)*k;
   c.lineWidth=.65+.32*k;c.beginPath();c.moveTo(x,y);c.lineTo(x-(2+storm*4)*k,y+10*k);c.stroke()
  }
  if(snow>.005&&i%140<snow*95){
   const x=mod(u+wind*r+12*Math.sin(p+t*.76),1190)-5,y=(v+flakes*k)%690-8;
   const w=Math.max(1,2*k);
   c.globalAlpha=Math.min(.96,.34+.45*k);c.fillStyle='#f7fcff';c.fillRect(x,y,w,w);
   if(k>1.29){c.fillRect(x-1,y+1,w+2,1);c.fillRect(x+1,y-1,1,w+2)}
  }
 }
 c.restore()
}
function glassRain(t){
 if(rain<.01)return;
 for(const [x,y,slant,w,h] of [[391,157.5,-.5,134,42],[585,98.5,.5,117,43]]){
  c.save();c.transform(1,slant,0,1,x,y);
  c.beginPath();c.rect(0,0,w,h);c.clip();
  for(let i=0;i<46;i++){
   const [a,b,k,p]=drops[i+53];
   const px=a%w,py=(b+t*(1.2+k*k*4)+Math.sin(p+t)*.6)%(h+8);
   c.globalAlpha=.65*rain;c.fillStyle='#c1e6ff88';c.fillRect(px,py-6*k,.75,6*k);
   c.fillStyle='#f2fcff';c.fillRect(px,py,1.35,1.9)
  }c.restore()
 }
}
function lightning(t){
 if(storm<.3||reduce.matches)return;
 if(document.body.classList.contains('lightning')&&t-boltWhen>1){
  boltWhen=t;boltX=Math.random()<.5?R(37,263):R(918,1120);bolt=[[boltX,0]];
  for(let i=1;i<16;i++)bolt.push([bolt.at(-1)[0]+R(-10,12),i*8]);
  sound.thunder()
 }
 const alpha=Math.max(0,1-(t-boltWhen)/.44)*storm;
 if(alpha>0){
  wash('#e8e9ff',alpha*.42);
  c.save();c.globalAlpha=alpha;c.shadowBlur=14;c.shadowColor='#bfd5ff';c.strokeStyle='#f8fcff';c.lineWidth=1.6;
  c.beginPath();bolt.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  halo(c,boltX,213,33,'#d7dcff',.65,1.5);c.restore()
 }
}
function blend(a,b,n){
 if(n<1)c.drawImage(a,0,0,1180,664);
 if(n>0){c.globalAlpha=n;c.drawImage(b,0,0,1180,664);c.globalAlpha=1}
}
function render(t){
 const dt=Math.min(.25,t-now);now=t;climate(t,dt);advance(t);
 blend(day.sea,dusk.sea,night);
 if(night>0){c.globalAlpha=night;dusk.shimmer(t);c.globalAlpha=1}
 sky(t);
 c.globalAlpha=(1-storm)*(1-snow*.78)*(1-fog*.7);drawBirds();c.globalAlpha=1;
 for(const [x,y,size,dir] of [[-115+(230+t*16)%1410,251,.42,1],[1295-(202+t*13)%1410,208,.29,-1],[-115+(935+t*16)%1410,251,.42,1]]){
  if(x< -120||x>1300)continue;
  if(night<1)day.ship(x,y,size,dir,t);
  if(night>0){c.globalAlpha=night;dusk.ship(x,y,size,dir,t);c.globalAlpha=1}
 }
 veil(.41*fog);precip(t,true);
 blend(day.shore,dusk.shore,night);
 day.streetTrees.forEach(({a,b,el},i)=>{
  c.save();c.translate(a,b);c.transform(1,0,storm*(.048+.033*Math.sin(t*3+a*.02)+.017*Math.sin(t*5+b)),1,0,0);
  if(night<1)c.drawImage(el,-42,-88,128/1.5,96);
  if(night){c.globalAlpha=night;c.drawImage(dusk.streetTrees[i].el,-42,-88,128/1.5,96)}
  c.restore()
 });
 if(night){c.globalAlpha=night;dusk.houseLights(t,true);c.globalAlpha=1}
 wash('#203451',.13*cloud+.16*storm);
 if(cover){c.globalAlpha=cover;c.drawImage(snowLayer,0,0,1180,664);c.globalAlpha=1}
 traffic();
 blend(day.foreground,dusk.foreground,night);
 if(cover){c.globalAlpha=cover;c.drawImage(snowFront,0,0,1180,664);c.globalAlpha=1}
 veil(.22*fog);lightning(t);precip(t,false);glassRain(t);
 sound.update(t);
}

const snowLayer=document.createElement('canvas'),snowFront=document.createElement('canvas');
for(const el of [snowLayer,snowFront]){el.width=1770;el.height=996;el.getContext('2d').scale(1.5,1.5)}
function cap(ctx,pts,color){
 ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill()
}
function accumulation(){
 const ctx=snowLayer.getContext('2d'),front=snowFront.getContext('2d');
 const light='#e3efff',blue='#b4cbe6';
 for(const [kind,x,y,r] of day.features){
  ctx.save();ctx.translate(x,y);ctx.scale(r,r);
  if(kind==='house'){
   cap(ctx,[[-58,-46],[-37,-58],[-1,-58],[34,-58],[58,-46]],blue);
   cap(ctx,[[-26,-47],[0,-64],[26,-47],[15,-48],[0,-57],[-14,-48]],light)
  }else{
   cap(ctx,[[-37,-42],[-10,-56],[10,-50],[10,-26]],light);
   cap(ctx,[[10,-50],[40,-42],[10,-26]],blue)
  }
  ctx.restore()
 }
 const pixels=ctx.getImageData(0,540,1770,456),rgb=day.shore.getContext('2d').getImageData(0,540,1770,456).data;
 const tiles=new Set([0xcc7558,0xa35250,0xac695b,0x874e55,0x997480,0x69546a]);
 for(let i=0;i<rgb.length;i+=4)if(pixels.data[i+3]&&!tiles.has((rgb[i]<<16)+(rgb[i+1]<<8)+rgb[i+2]))pixels.data[i+3]=0;
 ctx.putImageData(pixels,0,540);
 function patch(c,x,y,r){
  c.fillStyle=light;c.beginPath();c.ellipse(x,y,r,r*.43,0,0,Math.PI*2);c.fill()
 }
 for(const [x,y,r] of day.trees){
  const target=r===27?front:ctx;
  for(let i=-1;i<=1;i++){
   const u=x+i*r*.46,v=y-r*(i===0?2.54:1.98);
   patch(target,u,v,r*.43);patch(target,u+r*.31,v+3,r*.26);patch(target,u-r*.3,v+3,r*.27)
  }
 }
 for(let i=0;i<740;i+=4){
  for(const k of [-61,-11]){
   patch(ctx,...P(i,k,-215),R(4,6));patch(ctx,...P(k,i,-215),R(4,6))
  }
 }
 ctx.globalCompositeOperation='source-atop';
 ctx.fillStyle='#9fc4fa38';ctx.fillRect(0,0,1180,664)
}
function reflections(x,y,col){
 if(wet<.01)return;
 const right=col%2===0,sign=right?1:-1;
 c.save();c.translate(x,y+9);c.scale(sign,1);c.globalAlpha=wet*.8;
 for(const u of [-1,1]){
  const red=(col<2)===(u<0);
  halo(c,u*19,u*9+3,red?14:22,red?'#ff3650':'#ccf1ff',.66,.37);
  c.fillStyle=red?'#ff606d':'#ffffff';
  for(let i=0;i<5;i++)c.fillRect(u*20+Math.sin(i*5)*4,u*9+i*2,5,.7)
 }
 c.restore()
}
const sound=(()=>{
 const toggle=document.getElementById('sound-on'),slider=document.getElementById('ambience');
 let ctx,bus,noise,enabled=false,voices=[],nextBird=4,nextHorn=10,last=-1;
 function label(){toggle.textContent=I18n.text(enabled?'ambienceOn':'ambience')}
 label();
 I18n.onChange(label);
 function init(){
  ctx=new AudioContext();bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate);
  const a=noise.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
  for(const [frequency,type,rate] of [[320,'lowpass',.76],[620,'bandpass',.87],[3700,'lowpass',1.16]]){
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain();
   source.buffer=noise;source.loop=true;source.playbackRate.value=rate;
   filter.type=type;filter.frequency.value=frequency;level.gain.value=0;
   source.connect(filter).connect(level).connect(bus);source.start();voices.push(level.gain)
  }
 }
 function sync(){
  if(!ctx)return;
  if(enabled&&!document.hidden)ctx.resume().catch(()=>{});
  else ctx.suspend().catch(()=>{});
  bus.gain.setTargetAtTime(enabled?Number(slider.value)/100:0,ctx.currentTime,.08)
 }
 toggle.onclick=()=>{
  if(!ctx)init();
  enabled=!enabled;toggle.setAttribute('aria-pressed',String(enabled));label();sync()
 };
 slider.oninput=()=>{if(!enabled)toggle.click();else sync()};
 document.addEventListener('visibilitychange',sync);
 function note(freq,end,duration,level,delay){
  const osc=ctx.createOscillator(),vol=ctx.createGain(),at=ctx.currentTime+delay;
  osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+duration);
  vol.gain.setValueAtTime(.00001,at);vol.gain.linearRampToValueAtTime(level,at+duration*.16);
  vol.gain.exponentialRampToValueAtTime(.00001,at+duration);
  osc.connect(vol).connect(bus);osc.start(at);osc.stop(at+duration+.01)
 }
 return {
  update(t){
   if(t<last)last=-1;if(!enabled||t-last<.16)return;last=t;
   const v=[(.108+.048*Math.sin(t*.69))*(1-.65*snow),.018+.025*cloud+storm*(.095+.032*Math.sin(t)),.16*rain];
   voices.forEach((a,i)=>a.setTargetAtTime(v[i],ctx.currentTime,.32));
   if(t>nextBird){
    nextBird=t+R(18,39);
    if(night<.6&&storm<.1&&snow<.5){
     for(let i=0;i<2;i++){note(890,1420,.16,.021,i*.46);note(1420,790,.34,.025,i*.46+.12)}
    }
   }
   if(t>nextHorn){
    nextHorn=t+R(31,56);
    [148,222,296].forEach((hz,i)=>note(hz,hz*.99,2.5,.041/(i+1),0))
   }
  },
  thunder(){
   if(!enabled)return;
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain(),at=ctx.currentTime+R(.65,1.9);
   src.buffer=noise;filter.frequency.value=155;filter.Q.value=.9;
   v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(.91,at+.14);v.gain.exponentialRampToValueAtTime(.001,at+4.4);
   src.connect(filter).connect(v).connect(bus);src.start(at)
  }
 }
})();

const motion=matchMedia('(prefers-reduced-motion: reduce)');
let elapsed=0,stamp=-1,raf=0;
function tick(ts){
 if(stamp<0)stamp=ts;
 if(ts-stamp>=39){elapsed+=Math.min(.2,(ts-stamp)/1000);stamp=ts;render(elapsed)}
 raf=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(raf);stamp=-1;render(elapsed);
 if(!document.hidden&&!motion.matches)raf=requestAnimationFrame(tick)
}
accumulation();
sync();
carsImage.onload=()=>render(elapsed);
document.addEventListener('visibilitychange',sync);
setInterval(()=>{if(motion.matches&&!document.hidden)sound.update(performance.now()/1000)},350);
motion.addEventListener('change',sync);
new MutationObserver(()=>{if(motion.matches)sync()}).observe(document.body,{attributes:true,attributeFilter:['class','data-weather']});
})();

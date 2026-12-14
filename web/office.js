"use strict";

const $ = id => document.getElementById(id);
const symbols = {error:"!", done:"✓", stopped:"z"};
const params = new URLSearchParams(location.search);
const mock = params.get("mock") === "1";
const makeClock = () => new Intl.DateTimeFormat(I18n.language === "tr" ? "tr-TR" : "en-GB",
  {hour:"2-digit",minute:"2-digit",second:"2-digit"});
let clock = makeClock();
const stations = {
  lead:[{x:25,y:264}],
  library:[{x:338,y:50},{x:286,y:69}],
  codex:Art.seats.codex,
  interns:Art.seats.interns
};
const idle = [
  {agent:"lead",model:"Claude",x:25,y:264},
  {agent:"codex",model:"Codex",x:194,y:326},
  {agent:"antigravity",model:"Gemini",x:228,y:290}
];
const avatarColors={lead:"#e3ede3",codex:"#deeaec",antigravity:"#f3e7d5",haiku:"#e8efdc",sonnet:"#f5e4de",opus:"#eae4f0"};
let labels=[], lastRoom="", lastRuns="", lastEvents="", timeCells=[];
const mockOutputs = {
  "ornek-2":{
    textKey:"demoImage",
    // Sample files live inside web/ so they open both from file:// and from the server.
    files:[{name:"sheet.png",kind:"image",url:"mock/sheet.png"}]
  },
  "ornek-5":{
    textKey:"demoMeeting",
    files:[]
  },
  "ornek-6":{
    textKey:"demoReadme",
    files:[{name:"README.md",kind:"file",url:"mock/README.en.txt",urlTR:"mock/README.txt"}]
  }
};
function sample(){
  const now=Date.parse("2026-12-12T10:42:30+03:00");
  const specs=[
    ["lead","Claude","claude-opus-5-5","lead","demoPlan","working",194],
    ["codex","Codex","gpt-6.2-sol","implementer","demoBuild","working",155],
    ["codex","Codex II","gpt-6.2-sol","tester","demoTest","error",99],
    ["antigravity","Antigravity","gemini-4-hydrogen-medium","researcher","demoSources","working",128],
    ["claude","intern","claude-sonnet-5-5","reviewer","demoReview","working",93],
    ["claude","intern","claude-haiku-5-5","implementer","demoNotes","done",72],
    ["claude","intern","claude-opus-5-5","tester","demoVerify","stopped",87]
  ];
  const iso=ms=>new Date(ms).toISOString();
  const recent=[];
  const runs=specs.map(([agent,name,model,role,task,status,age],i)=>{
    const run_id="ornek-"+i,started_at=iso(now-age*1000),ended_at=status==="working"?null:iso(now-(i*3+4)*1000);
    const fields={agent,name,model,role,task,run_id,project:"demo"};
    if(ended_at)recent.push({...fields,ts:ended_at,status:status==="done"?"end":status,output:run_id+".txt"});
    return {...fields,status,started_at,ended_at,duration_s:((ended_at?Date.parse(ended_at):now)-Date.parse(started_at))/1000};
  });
  recent.sort((a,b)=>Date.parse(b.ts)-Date.parse(a.ts));
  return {now:iso(now),runs:runs.slice(1),lead:runs.slice(0,1),recent};
}
const isTyping = c => c.status==="working" && ["implementer","tester"].includes(c.role);

// Turn raw model ids into short, readable names:
// "gpt-6.2-sol" -> "GPT-6.2 Sol", "claude-haiku-5-5" -> "Haiku 5.5",
// "gemini-4-hydrogen-medium" -> "Gemini 4 Hydrogen" (effort tier dropped), "haiku" -> "Haiku".
const titleCase = s => s.charAt(0).toUpperCase()+s.slice(1);
function prettyModel(raw){
  const id=String(raw||"").trim();
  const low=id.toLowerCase();
  let m;
  if((m=low.match(/^gpt-([\d.]+)-?(.*)$/)))
    return "GPT-"+m[1]+(m[2]?" "+m[2].split("-").map(titleCase).join(" "):"");
  if((m=low.match(/^claude-(haiku|sonnet|opus|fable)-(\d+)(?:-(\d+))?/)))
    return titleCase(m[1])+" "+m[2]+(m[3]?"."+m[3]:"");
  if(["haiku","sonnet","opus","fable"].includes(low))return titleCase(low);
  if(low.startsWith("gemini-"))
    return low.split("-").filter(p=>!["low","medium","high","xhigh"].includes(p)).map(titleCase).join(" ");
  return id;
}

function assign(runs){
  const used=new Set(),occupants=[],extra=[];
  const identity = r => JSON.stringify([r.agent,r.name,r.model]);
  const working=new Set(runs.filter(r=>r.status==="working").map(identity));
  const order=[...runs].sort((a,b)=>Number(b.status==="working")-Number(a.status==="working")||Date.parse(a.started_at||a.ended_at)-Date.parse(b.started_at||b.ended_at));
  for(const r of order){
    const zone=r.role==="lead"?"lead":r.role==="researcher"?"library":r.agent==="codex"?"codex":"interns";
    // The end seat leaves space for the stopped indicator beside active interns.
    const options=zone==="interns"&&r.status==="stopped"?[stations.interns[2],...stations.interns]:stations[zone];
    const spot=options.find(p=>!used.has(p));
    if(!spot){
      extra.push(r);
      continue;
    }
    used.add(spot);
    const {x,y,facesRight}=spot;
    const hasChair=facesRight!==undefined;
    const seat=hasChair&&isTyping(r)?spot:null;
    const standOffset=hasChair&&!seat?(facesRight?14:-14):0;
    const [px,py]=!seat&&spot.standing?spot.standing:[x,y+standOffset];
    const doneAndFree=r.status==="done" && zone!=="lead" && !working.has(identity(r));
    occupants.push({...r,key:r.run_id,doneAndFree,x:px,y:py,seat});
  }
  // When Codex leads, it sits in the glass room, so its idle desk twin stays away.
  // Only when it actually got the lead seat; with two busy leads one waits off-screen.
  const codexLeads=occupants.some(r=>r.agent==="lead" && Cast.family(r)==="codex");
  occupants.push(...idle.filter(c=>!runs.some(r=>r.agent===c.agent) && !(c.agent==="codex" && codexLeads))
    .map(c=>({...c,key:"idle/"+c.agent})));
  return {occupants,extra};
}
function node(tag,cls,value){
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(value!==undefined)n.textContent=value;
  return n;
}
function iconView(c){
  const avatar=node("span","avatar");
  avatar.style.setProperty("--avatar",avatarColors[Cast.family(c)]||"#eee6ee");
  avatar.innerHTML='<svg viewBox="-13 -30 26 31" aria-hidden="true">'+Cast.person(c,{portrait:true,scale:1})+'</svg>';
  return avatar;
}
function badge(status){
  return node("span","status "+status,I18n.text("status."+status)||status);
}
const personShadow=Art.ellipse(0,0,11,3,"#67586a38");
function character(c, scale) {
  return (c.seat?"":personShadow)+Cast.person(c,{scale,outfit:Environment.outfit(c)});
}
function chairAt(seat, occupant, scale) {
  const {base,back}=Art.chair(seat.facesRight);
  if(!occupant)return base+back;
  let sprite=character(occupant,scale);
  if(occupant.activity && occupant.status==="working"){
    const glyph=Object.assign(Object.create(null),{
      test:'M1 6h2v2h2V6h2V4h2V2h2v3H9v2H7v2H5v2H3V9H1z',
      edit:'M1 8h2V6h2V4h2V2h2v2h2v2H9v2H7v2H5v1H1z',
      search:'M1 1h7v2H3v4h4V3h2v5h2v3H8V9H1z',
      command:'M1 2h2v2h2v2H3v2H1V6h2V4H1zm5 6h5v2H6z',
      tool:'M1 1h3v3h4V1h3v5H7v5H5V6H1z'
    })[occupant.activity];
    if(glyph)sprite+='<g transform="translate('+(seat.facesRight?14:-27)+' -39)" pointer-events="none"><rect width="14" height="14" rx="2" fill="#44394f" stroke="#fff4db"/><path transform="translate(1 1)" fill="#99e1bb" d="'+glyph+'"/></g>';
  }
  return seat.facesRight?base+sprite+back:back+base+sprite;
}
function extraScene(c) {
  if(c.role==="researcher")return Art.move(-42,-22,Art.bookshelf(65))+Art.move(15,37,character(c,2));
  if(c.role==="lead")return Art.move(-55,-40,Art.board())+Art.move(5,27,character(c,2));
  const desk=Art.at(-20,-39,0,Art.desk(65));
  const seat={facesRight:true};
  const chair=isTyping(c)?chairAt(seat,{...c,seat},2):chairAt(seat)+Art.move(-12,10,character(c,2));
  return Art.move(-19,27,desk+chair);
}
function showExtras(extra){
  $("overflow").hidden=!extra.length;
  $("extra-seats").replaceChildren(...extra.map(c=>{
    const card=node("div","extra");
    card.innerHTML='<svg viewBox="-75 -55 150 105" aria-hidden="true">'+extraScene(c)+'</svg>';
    const working=c.status==="working";
    const callout=node("span",working?"extra-talk":"extra-symbol "+c.status,working?taskText(c):symbols[c.status]);
    card.prepend(callout);
    card.append(node("b","",prettyModel(c.model)));
    if(!working)card.append(node("p","",taskText(c)));
    card.append(badge(c.status));
    return card;
  }));
}
const svg = $("office");
svg.innerHTML=Art.move(...Art.origin,Art.architecture()+'<g id="room-layers"></g><g id="name-plates"></g>');
const layers=$("room-layers");
const plateLayer=$("name-plates");
const svgNode=tag=>document.createElementNS(svg.namespaceURI,tag);

function layer(body=""){
  const el=svgNode("g"), drawing=svgNode("g");
  drawing.innerHTML=body;
  el.append(drawing);
  layers.append(el);
  return {el,drawing};
}

function position(item,x,y,z=0){
  const [px,py]=Art.project(x,y,z);
  const transform="translate("+px+" "+py+")";
  if(item.transform===transform)return false;
  item.el.setAttribute("transform",transform);
  item.x=px;
  item.y=py;
  item.transform=transform;
  return true;
}

function artwork(item,key,draw){
  if(item.art===key)return;
  item.drawing.innerHTML=draw();
  item.art=key;
  item.sprite=item.spriteId && $(item.spriteId);
  item.bounds=null;
}

function fixedLayer({x,y,depth,body}){
  const item=layer(body);
  position(item,x,y);
  item.depth=depth;
  return item;
}

let nextSprite=0;
function actorLayer(){
  const item=layer();
  item.spriteId="office-sprite-"+nextSprite++;
  return item;
}
function spriteArt(item,body){
  return '<g id="'+item.spriteId+'">'+body+'</g>';
}

const turntable=fixedLayer(Art.recordPlayer());
const furnishings=[...Art.objects().map(fixedLayer),turntable];
Music.mount($("record-player"));
const chairs=[...Art.seats.interns,...Art.seats.codex,Art.seats.lead].map(seat=>({
  seat, item:fixedLayer(seat)
}));
const catLayer=actorLayer();
catLayer.el.id="office-cat";
const catTitle=svgNode("title");
catTitle.textContent="Saruman";
catLayer.el.prepend(catTitle);
const steamLayer=fixedLayer({
  x:Art.floor.steam[0],y:Art.floor.steam[1],depth:458,
  body:'<path fill="none" stroke="#fff6e1" stroke-width="2" stroke-linecap="round" d="M-2 0h2v-3h2v-3m3 6v-2h2v-3"/>'
});
position(steamLayer,...Art.floor.steam);
const walkers=new Map();
let laptops=[], currentRuns=[];
Environment.onChange(()=>showRoom(currentRuns));

function showRoom(runs){
  currentRuns=runs;
  const {occupants,extra}=assign(runs);
  Ambient.sync(occupants);
  refreshActors();
  drawRoom();
  showExtras(extra);
}
let seatKey="";
function seating(){
  return JSON.stringify([...Ambient.tracks.values()].filter(p=>p.c.seat && p.phase==="idle").map(p=>p.c.key));
}
function refreshActors(){
  seatKey=seating();
  const occupants=[...Ambient.tracks.values()].map(p=>p.phase==="idle"?p.c:{...p.c,seat:null});
  for(const [key,item] of walkers){
    if(!occupants.some(c=>c.key===key && !c.seat)){
      item.el.remove();
      walkers.delete(key);
    }
  }
  for(const c of occupants){
    if(!c.seat && !walkers.has(c.key))walkers.set(c.key,actorLayer());
  }
  for(const laptop of laptops)laptop.el.remove();
  laptops=[];
  for(const {seat,item} of chairs){
    const {x,y,facesRight}=seat;
    const occupant=occupants.find(c=>c.seat===seat);
    artwork(item,occupant?[Cast.identity(occupant),Cast.poseFor(occupant),occupant.activity,Environment.revision].join("/"):"empty",()=>chairAt(seat,occupant));
    if([...Ambient.tracks.values()].some(p=>p.c.seat===seat)&&Art.seats.interns.includes(seat)){
      laptops.push(fixedLayer({x:x-7,y:y+(facesRight?-24:11),depth:Art.sharedDesk.depth+.5,body:Art.laptop(facesRight)}));
    }
  }
  makeLabels();
}

function drawRoom(){
  if(seatKey!==seating())refreshActors();
  let changed=false;
  for(const pin of labels){
    const label=Ambient.action(pin.track);
    if(label===pin.action)continue;
    pin.action=label;
    const {c}=pin.track;
    const el=pin.callout;
    if(!el)continue;
    el.hidden=!label && !c.status;
    const speech=!!label || c.status==="working";
    el.className=speech?"bubble":"signal "+c.status;
    if(speech)el.replaceChildren(node("span","",label||taskLabel(c)));
    else el.textContent=symbols[c.status];
    el.title=label||(speech?taskText(c):I18n.text("status."+c.status))||"";
    changed=true;
  }
  if(changed)measureLabels();
  const items=[...furnishings,...chairs.map(c=>c.item),...laptops,catLayer,steamLayer];
  let moved=false;
  for(const [key,item] of walkers){
    const track=Ambient.tracks.get(key);
    const {c,position:point,pose,facesRight,path}=track;
    const folder=Ambient.folder(track);
    if(position(item,...point))moved=true;
    artwork(item,[folder,Cast.identity(c),pose||Cast.poseFor(c),facesRight,c.status==="stopped",Environment.revision].join("/"),
      ()=>personShadow+spriteArt(item,Cast.person(c,{pose,facesRight,outfit:Environment.outfit(c)})+folder));
    item.depth=point[0]+point[1];
    item.moving=Boolean(path?.length);
    items.push(item);
  }
  const cat=Ambient.cat, lift=Ambient.catHeight();
  const catMoved=position(catLayer,...cat.position,-lift);
  const shadow=lift===0;
  const standing=shadow && cat.phase!=="sleep";
  const hat=Environment.catHat();
  artwork(catLayer,[cat.pose,cat.facing,cat.facesRight,standing,hat].join("/"),()=>
    (standing?Art.ellipse(0,0,14,3,"#67586a38"):"")+spriteArt(catLayer,Cast.cat(cat.pose,cat.facing,cat.facesRight,hat)));
  const [cx,cy]=cat.position, [hx,hy]=Art.floor.cushion;
  catLayer.depth=lift<0 ? Math.max(cx+cy,hx+hy+.1) : cx+cy;
  catLayer.moving=Boolean(cat.path?.length);
  const steam=Ambient.steam();
  steamLayer.el.style.opacity=steam===null ? 0 : .85*Math.sin(Math.PI*steam);
  if(steam!==null)steamLayer.drawing.firstElementChild.setAttribute("transform","translate("+2*steam+" "+(-10*steam)+")");

  items.sort((a,b)=>a.depth-b.depth);
  let next=layers.firstElementChild;
  for(const {el} of items){
    if(el===next)next=next.nextElementSibling;
    else layers.insertBefore(el,next);
  }
  drawPlates(items);
  if(moved || catMoved)layoutLabels();
}

const plateOffset=3;
let labelWidth=0, labelHeight=0, spriteHeight=2, spriteScale=2;
function measureLabels(){
  const host=$("labels"),{width,height}=host.getBoundingClientRect();
  if(!width)return;
  labelWidth=width;
  labelHeight=height;
  const scale=width/794;
  const screenScale=scale*window.devicePixelRatio;
  const spritePixels=Math.max(1,Math.round(2*screenScale));
  spriteScale=spritePixels/screenScale;
  svg.style.setProperty("--sprite-scale",spriteScale);
  spriteHeight=spritePixels/window.devicePixelRatio;
  for(const pin of labels){
    pin.tagWidth=parseFloat(getComputedStyle(pin.tag).width);
    pin.tagHeight=pin.tag.offsetHeight;
    pin.calloutWidth=pin.callout?.offsetWidth;
    pin.calloutHeight=pin.callout?.offsetHeight;
    pin.placement="";
  }
  layoutLabels();
}

function taskText(c){
  if(mock)return I18n.text(c.task)||c.task;
  if(c.agent==="lead" && c.task==="Planlıyor")return I18n.text("planning");
  if(c.agent==="codex" && c.task==="alt ajan")return I18n.text("subagent");
  return c.task;
}
function taskLabel(c){
  return [I18n.text("activity."+c.activity),taskText(c)].filter(Boolean).join(" · ");
}
function makeLabels(){
  const host=$("labels");
  host.replaceChildren();
  plateLayer.replaceChildren();
  labels=[...Ambient.tracks.values()].map((track,index)=>{
    const {c}=track;
    const item=c.seat && track.phase==="idle"?chairs.find(({seat})=>seat===c.seat).item:walkers.get(c.key);
    const el=svgNode("g"), plate=svgNode("foreignObject");
    const clip=svgNode("clipPath"), rect=svgNode("rect"), cover=svgNode("g");
    clip.id="plate-clip-"+index;
    clip.append(rect);
    cover.setAttribute("clip-path","url(#"+clip.id+")");
    cover.setAttribute("aria-hidden","true");
    plate.setAttribute("class","name-plate");
    plate.setAttribute("x",-100);
    plate.setAttribute("y",plateOffset);
    plate.setAttribute("width",200);
    plate.setAttribute("height",18);
    const tag=node("span","name-tag"+(!c.status?" idle":""),prettyModel(c.model));
    tag.title=c.model;
    plate.append(tag);
    el.append(clip,plate,cover);
    plateLayer.append(el);
    let callout;
    if(c.status || c.agent==="lead"){
      const speech=c.status==="working";
      callout=node("span",speech?"bubble":"signal "+c.status);
      if(speech){callout.append(node("span","",taskLabel(c)));callout.title=taskText(c);}
      else {callout.textContent=symbols[c.status];callout.title=I18n.text("status."+c.status)||"";}
      callout.hidden=!c.status;
      host.append(callout);
    }
    return {track,item,el,plate,rect,cover,tag,callout};
  });
  measureLabels();
}

function drawPlates(items){
  if(!labelWidth)return;
  const unitsPerPixel=794/labelWidth;
  const actors=items.filter(item=>item.moving);
  for(const actor of actors){
    if(!actor.bounds || actor.boundsScale!==spriteScale){
      actor.bounds=actor.sprite.getBBox();
      actor.boundsScale=spriteScale;
    }
  }

  // Paint each plate over the room, then replay the foreground sprites inside its clip.
  const pins=new Map(labels.map(pin=>[pin.item,pin]));
  let next=plateLayer.firstElementChild;
  for(const item of items){
    const pin=pins.get(item);
    if(!pin)continue;
    const {el,plate,rect,cover,tagWidth,tagHeight}=pin;
    if(el===next)next=next.nextElementSibling;
    else plateLayer.insertBefore(el,next);

    const width=tagWidth*unitsPerPixel, height=tagHeight*unitsPerPixel;
    const x=item.x-width/2, y=item.y+plateOffset*unitsPerPixel;
    // Cancel the viewBox scale to keep the text at 12 CSS pixels.
    const placement=item.transform+" scale("+unitsPerPixel+")";
    if(pin.placement!==placement){
      plate.setAttribute("transform",placement);
      rect.setAttribute("x",x);
      rect.setAttribute("y",y);
      rect.setAttribute("width",width);
      rect.setAttribute("height",height);
      rect.setAttribute("rx",4*unitsPerPixel);
      pin.placement=placement;
    }
    const overlapping=actors.filter(actor=>{
      if(actor.depth<=item.depth)return false;
      const bounds=actor.bounds, left=actor.x+bounds.x, top=actor.y+bounds.y;
      return left<x+width && left+bounds.width>x && top<y+height && top+bounds.height>y;
    });
    const sources=overlapping.map(actor=>actor.spriteId).join(" ");
    if(pin.sources!==sources){
      cover.replaceChildren(...overlapping.map(actor=>{
        const copy=svgNode("use");
        copy.setAttribute("href","#"+actor.spriteId);
        return copy;
      }));
      pin.sources=sources;
    }
    overlapping.forEach((actor,i)=>{
      const copy=cover.children[i];
      if(copy.getAttribute("transform")!==actor.transform)copy.setAttribute("transform",actor.transform);
    });
  }
}

function layoutLabels(){
  const width=labelWidth,height=labelHeight;
  if(!width)return;
  const scale=width/794, obstacles=[];
  turntable.bounds??=turntable.drawing.getBBox();
  const {x:left,y:top,width:span,height:rise}=turntable.bounds;
  const deckX=Art.origin[0]+turntable.x+left, deckY=Art.origin[1]+turntable.y+top;
  obstacles.push({l:deckX*scale,r:(deckX+span)*scale,t:deckY*scale,b:(deckY+rise)*scale});
  const pins=labels.map(pin=>{
    const {c,position,home}=pin.track;
    const [x,y]=Art.project(...position);
    return {
      ...pin, x:(Art.origin[0]+x)*scale, y:(Art.origin[1]+y)*scale,
      h:Cast.headHeight(c,Environment.outfit(c))*spriteHeight,
      headwear:Environment.outfit(c)?.head,
      walking:position!==home,
      behindDesk:c.seat?.facesRight===false
    };
  });
  const place=(el,x,y)=>{el.style.left=x+"px";el.style.top=y+"px";};
  const overlaps=(a,b)=>a.l<b.r+2&&a.r>b.l-2&&a.t<b.b+2&&a.b>b.t-2;
  for(const {x,y,h,walking} of pins){
    const half=(walking?22:15)*scale;
    obstacles.push({l:x-half,r:x+half,t:y-h,b:y-2*scale});
  }
  if(Ambient.cat.phase!=="sleep"){
    const [px,py]=Art.project(...Ambient.cat.position,-Ambient.catHeight());
    const x=(Art.origin[0]+px)*scale, y=(Art.origin[1]+py)*scale;
    const [w,h]=Cast.catSize;
    obstacles.push({l:x-w/2*spriteHeight,r:x+w/2*spriteHeight,t:y-(h-1+(Environment.catHat()?4:0))*spriteHeight,b:y});
  }
  for(const {x,y,tagWidth,tagHeight} of pins){
    const half=tagWidth/2;
    obstacles.push({l:x-half,r:x+half,t:y+plateOffset,b:y+plateOffset+tagHeight});
  }
  for(const {callout:el,x,y,h,headwear,behindDesk,walking,calloutWidth:w,calloutHeight:hh} of pins){
    if(!el || el.hidden)continue;
    const offsets=walking?[0,-w,w,-w*1.5,w*1.5]
      :behindDesk?[w*.43,w*.3,0,-w*.3,-w*.43]:[0,-w*.3,w*.3,-w*.43,w*.43];
    // A tall hat can push a status badge into a neighbour's speech bubble.
    if(headwear && el.classList.contains("signal"))offsets.push(-w,w,-1.25*w,1.25*w);
    let best=null;
    for(let dy=0;dy<height;dy+=hh+3){
      for(const dx of offsets){
        const cx=Math.min(width-w/2-2,Math.max(w/2+2,x+dx)),b=Math.max(hh+1,y-h-6-dy);
        const box={l:cx-w/2,r:cx+w/2,t:b-hh,b};
        if(!best)best={cx,b,box};
        if(!obstacles.some(o=>overlaps(box,o))){best={cx,b,box};break;}
      }
      if(!obstacles.some(o=>overlaps(best.box,o)))break;
    }
    place(el,best.cx,best.b);
    el.style.setProperty("--tip",Math.max(4,Math.min(w-10,x-best.cx+w/2-3))+"px");
    obstacles.push(best.box);
  }
}
function duration(s){
  if(!Number.isFinite(s))return "—";
  return [Math.floor(s/60),s%60].map(v=>String(v).padStart(2,"0")).join(":");
}

const recentRows = new Map(), outputCache = new Map();
const lightbox = $("output-lightbox"), lightboxImage = $("lightbox-image");
let nextPanel = 0, activeThumbnail;

function recentName(e){
  // Show the full model so the row says exactly who did the work.
  const pretty=prettyModel(e.model);
  if(pretty && !["claude","codex","gemini"].includes(pretty.toLowerCase()))return pretty;
  if(e.agent==="codex")return "Codex";
  if(e.agent==="antigravity")return "Gemini";
  return "Claude";
}

function loadOutput(runId){
  if(mock)return Promise.resolve(mockOutputs[runId]);
  if(!outputCache.has(runId)){
    const request=fetch("/api/output/"+encodeURIComponent(runId))
      .then(res=>{
        if(!res.ok)throw new Error(String(res.status));
        return res.json();
      })
      .catch(error=>{
        outputCache.delete(runId);
        throw error;
      });
    outputCache.set(runId,request);
  }
  return outputCache.get(runId);
}

function showImage(button,url,name){
  activeThumbnail=button;
  lightboxImage.src=url;
  lightboxImage.alt=name;
  $("lightbox-caption").textContent=name;
  lightbox.showModal();
  $("lightbox-close").focus();
}

$("lightbox-close").addEventListener("click",()=>lightbox.close());
lightbox.addEventListener("click",event=>{
  if(event.target===lightbox)lightbox.close();
});
lightbox.addEventListener("close",()=>{
  lightboxImage.removeAttribute("src");
  activeThumbnail?.focus({preventScroll:true});
  activeThumbnail=undefined;
});

function renderOutput(panel,runId,{text,textKey,files}){
  const content=node("pre","output-text");
  const translate = [() => {
    let value = I18n.text(textKey)||text||I18n.text("outputEmpty");
    if(value.startsWith("=== Cevap ===\n") && value.includes("\n=== Tam çıktı ===\n")){
      value = value.replace("=== Cevap ===", I18n.text("outputAnswer"))
        .replace("\n=== Tam çıktı ===\n", "\n"+I18n.text("outputFull")+"\n");
    }
    content.textContent = value;
  }];
  content.tabIndex=0;
  panel.replaceChildren(content);
  const attachments=node("div","output-files");
  files.forEach((file,i)=>{
    const url=mock?file.url:"/api/file?run="+encodeURIComponent(runId)+"&i="+i;
    if(file.kind==="image"){
      const button=node("button","output-thumbnail");
      button.type="button";
      translate.push(() => button.setAttribute("aria-label",I18n.text("openImage",{name:file.name})));
      const image=node("img");
      image.src=url;
      image.alt=file.name;
      button.append(image);
      button.addEventListener("click",()=>showImage(button,url,file.name));
      attachments.append(button);
    }else{
      const link=node("a","",file.name);
      translate.push(() => { link.href=I18n.language==="tr" && file.urlTR ? file.urlTR : url; });
      link.target="_blank";
      link.rel="noopener";
      attachments.append(link);
    }
  });
  if(files.length)panel.append(attachments);
  return () => translate.forEach(update => update());
}

function recentRow(runId){
  const li=node("li"), dot=node("span"), body=node("div"), time=node("time");
  const name=node("strong"), status=document.createTextNode(""), task=node("span","sub event-task");
  body.append(name,status,task);
  const tools=node("div","event-time"), toggle=node("button","event-toggle","▸");
  const panel=node("div","event-output");
  panel.id="event-output-"+nextPanel++;
  panel.hidden=true;
  toggle.type="button";
  toggle.setAttribute("aria-expanded","false");
  toggle.setAttribute("aria-controls",panel.id);
  tools.append(toggle,time);
  li.append(dot,body,tools,panel);
  let loading=false, loaded=false;
  let translateOutput = () => {};
  toggle.addEventListener("click",async()=>{
    const open=panel.hidden;
    panel.hidden=!open;
    toggle.textContent=open?"▾":"▸";
    toggle.setAttribute("aria-expanded",String(open));
    if(!open || loaded || loading)return;
    loading=true;
    translateOutput=()=>{panel.textContent=I18n.text("outputLoading");};
    translateOutput();
    try{
      translateOutput=renderOutput(panel,runId,await loadOutput(runId));
      loaded=true;
    }catch{
      translateOutput=()=>{panel.textContent=I18n.text("outputError");};
    }finally{
      loading=false;
      translateOutput();
    }
  });
  return {li,dot,name,status,task,time,toggle,translate:()=>translateOutput()};
}

function showRecent(items){
  const host=$("recent"), visible=new Set(), order=[], counts=new Map();
  for(const e of items){
    if(e.agent==="lead")continue;
    const base=JSON.stringify([e.run_id,e.status]);
    const occurrence=counts.get(base)||0;
    counts.set(base,occurrence+1);
    const key=base+"/"+occurrence;
    visible.add(key);
    if(!recentRows.has(key))recentRows.set(key,recentRow(e.run_id));
    const row=recentRows.get(key);
    const name=recentName(e), task=taskText(e)+(e.detail?" ("+e.detail+")":"");
    if(row.name.textContent!==name)row.name.textContent=name;
    const status=" · "+(I18n.text("event."+e.status)||e.status);
    if(row.status.data!==status)row.status.data=status;
    if(row.task.textContent!==task)row.task.textContent=task;
    if(row.time.dateTime!==e.ts){
      row.time.dateTime=e.ts;
    }
    const timestamp=clock.format(new Date(e.ts));
    if(row.time.textContent!==timestamp)row.time.textContent=timestamp;
    row.dot.className="event-dot "+e.status;
    row.toggle.hidden=!e.output;
    row.toggle.setAttribute("aria-label",I18n.text("outputLabel",{name,task:taskText(e)}));
    order.push(row.li);
  }
  for(const [key,row] of recentRows){
    if(visible.has(key))continue;
    row.li.remove();
    recentRows.delete(key);
  }
  // Rows that keep their order stay attached, preserving focus and scroll.
  let next=host.firstElementChild;
  for(const li of order){
    if(li===next)next=next.nextElementSibling;
    else host.insertBefore(li,next);
  }
  $("empty-recent").hidden=Boolean(order.length);
}

let currentState;
function showState(state){
  currentState=state;
  // During a server upgrade the old API still exposes metadata on recent events.
  const runs=state.runs.map(r=>{
    if(r.project)return r;
    const event=state.recent.find(e=>e.run_id===r.run_id && e.project);
    return event?{...r,project:event.project,parent:event.parent}:r;
  });
  const roomRuns=[...runs,...(state.lead||[])];
  const roomKey=JSON.stringify(roomRuns.map(({duration_s,...rest})=>rest));
  if(lastRoom!==roomKey){
    lastRoom=roomKey;
    showRoom(roomRuns);
    // Count only the agents the lead handed work to; the lead gets its own wording.
    const active=runs.filter(r=>r.status==="working").length;
    const leading=(state.lead||[]).some(r=>r.status==="working");
    const activity=active?(active===1?"agentWorking":"agentsWorking"):leading?"leadWorking":"officeIdle";
    $("activity").textContent=I18n.text(activity,{count:active});
    $("activity").parentElement.classList.toggle("quiet",!active && !leading);
  }
  const key=JSON.stringify(runs.map(({duration_s,...rest})=>rest));
  if(lastRuns!==key){
    lastRuns=key;
    timeCells=[];
    $("runs").replaceChildren(...runs.map(r=>{
      const row=node("tr"),ident=node("div","agent-cell"),name=node("div");
      const displayName=mock && r.name==="intern"?I18n.text("intern"):r.name;
      name.append(node("span","agent-name",displayName),node("span","sub",prettyModel(r.model)));
      ident.append(iconView(r),name);
      row.insertCell().append(ident);
      const role=I18n.text("role."+r.role)||r.role;
      const activity=I18n.text("activity."+r.activity);
      row.insertCell().append(node("span","",taskText(r)),node("span","sub",[role,activity].filter(Boolean).join(" · ")));
      timeCells.push(row.insertCell());
      row.insertCell().append(badge(r.status));
      return row;
    }));
    $("run-count").textContent=runs.length;
    $("empty-runs").hidden=Boolean(runs.length);
  }
  runs.forEach((r,i)=>{
    const value=duration(r.duration_s);
    if(timeCells[i].textContent!==value)timeCells[i].textContent=value;
  });
  const eventKey=JSON.stringify(state.recent);
  if(eventKey!==lastEvents){
    lastEvents=eventKey;
    showRecent(state.recent);
  }
}
let connectionKind="connecting";
function connection(kind){
  connectionKind=kind;
  $("connection").textContent=I18n.text(kind);$("connection").className="connection "+kind;
}
let pending=false;
async function poll(){
  if(pending)return;
  pending=true;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3000);
  try{
    const res=await fetch("/api/state",{cache:"no-store",signal:controller.signal});
    if(!res.ok)throw new Error(String(res.status));
    showState(await res.json());
    connection("online");
  }catch{connection("offline");}
  finally{clearTimeout(timer);pending=false;}
}
$("toggle-talk").addEventListener("click",()=>{
  const hidden=$("stage").classList.toggle("hide-talk");
  $("overflow").classList.toggle("hide-talk",hidden);
  $("toggle-talk").setAttribute("aria-pressed",String(!hidden));
});
$("expand").addEventListener("click",async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await $("stage").requestFullscreen();
});
function labelFullscreen(){
  const label=I18n.text(document.fullscreenElement?"exitFullscreen":"fullscreen");
  $("expand").setAttribute("aria-label",label);$("expand").title=label;
}
document.addEventListener("fullscreenchange",labelFullscreen);
labelFullscreen();
connection(connectionKind);
I18n.onChange(()=>{
  clock=makeClock();
  $("record-player").querySelector("title").textContent=I18n.text("turntable");
  connection(connectionKind);
  labelFullscreen();
  lastRoom=lastRuns=lastEvents="";
  if(currentState)showState(currentState);
  for(const row of recentRows.values())row.translate();
});
new ResizeObserver(()=>{
  measureLabels();
  drawRoom();
}).observe($("map"));

let frameId=0, lastFrame;
function animate(now){
  frameId=requestAnimationFrame(animate);
  lastFrame??=now;
  const elapsed=now-lastFrame;
  if(elapsed<67)return;
  lastFrame=now;
  Ambient.tick(elapsed);
  drawRoom();
}
function resumeAnimation(){
  cancelAnimationFrame(frameId);
  lastFrame=undefined;
  document.body.classList.toggle("paused",document.hidden);
  if(!document.hidden && !Ambient.motion.matches)frameId=requestAnimationFrame(animate);
}
document.addEventListener("visibilitychange",resumeAnimation);
Ambient.motion.addEventListener("change",()=>{
  Ambient.reset();
  drawRoom();
  resumeAnimation();
});
if(mock){
  const demoState=sample();
  showState(demoState);
  if(params.get("social")==="1"){
    // Isolated visual rehearsal. No writes to the real event log.
    let cycle=0;
    function rehearse(){
      const scene=sample();
      scene.runs=scene.runs.filter(r=>r.status==="working");
      for(const r of scene.runs)r.run_id+="-"+cycle;
      scene.recent=[];
      scene.runs[0].activity="edit";
      showState(scene);
      setTimeout(()=>{
        scene.runs[0].activity="test";
        showState(scene);
      },12500);
      setTimeout(()=>{
        const r=scene.runs.at(-1);
        r.status="done";
        r.ended_at=new Date().toISOString();
        showState(scene);
      },15500);
      cycle++;
    }
    rehearse();
    setInterval(rehearse,39000);
  }
  connection("mock");
  if(params.get("open")==="1")$("recent").querySelector(".event-toggle")?.click();
}
else {showState({runs:[],recent:[]});poll();setInterval(poll,1000);}
resumeAnimation();

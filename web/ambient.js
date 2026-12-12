"use strict";

const Ambient = (() => {
  const {coffeeStop, cushion, cushionEntry} = Art.floor;
  const bounds=[14,38,408,329];
  const obstacles=[...Art.floor.obstacles,
    [17,59,111,102],[144,22,232,64],[262,0,404,39],[235,32,265,63],
    [316,110,354,148],[13,182,65,222],[50,258,103,305],
    [103,179,113,240],[103,277,113,329],[14,296,32,329],[14,156,32,180]
  ];
  const fast = new URLSearchParams(location.search).get("fast") === "1";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const jitter = (min, max, minimum = 0) => minimum + (min + Math.random()*(max-min) - minimum)/(fast ? 10 : 1);
  const choose = options => options[Math.floor(Math.random()*options.length)];
  const distance = (a,b) => Math.hypot(b[0]-a[0], b[1]-a[1]);
  const steps = ["walkA","walkB","walkC","walkB"];
  const tracks = new Map();
  const cat = {position:cushion, onCushion:true, phase:"sleep", pose:"sleep", facing:"side", facesRight:false};
  let time = 0;
  let coffeeGap = 0;

  function walkable([x,y]) {
    const [left,top,right,bottom] = bounds;
    return x>=left && x<=right && y>=top && y<=bottom &&
      !obstacles.some(([l,t,r,b]) => x>=l && x<=r && y>=t && y<=b);
  }

  // Clip the segment against both axes of a footprint to test whether it enters the box.
  function crosses(a,b,box) {
    let enter=0, exit=1;
    for(let axis=0;axis<2;axis++){
      const delta=b[axis]-a[axis], lo=box[axis], hi=box[axis+2];
      if(!delta){
        if(a[axis]<lo || a[axis]>hi)return false;
        continue;
      }
      const first=(lo-a[axis])/delta, last=(hi-a[axis])/delta;
      enter=Math.max(enter,Math.min(first,last));
      exit=Math.min(exit,Math.max(first,last));
      if(enter>exit)return false;
    }
    return true;
  }
  const clear = (a,b) => !obstacles.some(box=>crosses(a,b,box));
  const corners = obstacles.flatMap(([l,t,r,b])=>[[l-1,t-1],[l-1,b+1],[r+1,t-1],[r+1,b+1]]).filter(walkable);
  const links = corners.map(a=>corners.map(b=>a!==b && clear(a,b) ? distance(a,b) : Infinity));

  function route(start,end){
    if(!walkable(end) || !walkable(start))return null;
    if(clear(start,end))return [end];
    // Shortest path through visible corners of furniture footprints.
    const points=[...corners,end];
    const costs=points.map(p=>clear(start,p)?distance(start,p):Infinity);
    const previous=points.map(()=>-1), visited=new Set();
    while(visited.size<points.length){
      let next=-1, best=Infinity;
      costs.forEach((cost,i)=>{
        if(!visited.has(i) && cost<best){next=i;best=cost;}
      });
      if(next<0)return null;
      if(points[next]===end){
        const path=[];
        for(let i=next;i!==-1;i=previous[i])path.unshift(points[i]);
        return path;
      }
      visited.add(next);
      points.forEach((p,i)=>{
        if(visited.has(i))return;
        const edge=p===end ? (clear(points[next],p)?distance(points[next],p):Infinity) : links[next][i];
        if(best+edge<costs[i]){costs[i]=best+edge;previous[i]=next;}
      });
    }
    return null;
  }

  function startWalk(actor,path,phase){
    actor.path=path;
    actor.phase=phase;
    actor.step=0;
  }

  function faceCat(dx,dy){
    if(Math.abs(dx)>.01)cat.facesRight=dx>0;
    // A shallow screen angle reads as a profile.
    cat.facing=Math.abs(dy)<=Math.abs(dx)*.65?"side":dy>0?"front":"back";
  }

  function advance(actor,delta,speed){
    let remaining=delta*speed*(fast?1.65:1)/1000;
    while(actor.path.length && remaining>0){
      const target=actor.path[0], [x,y]=actor.position;
      const length=distance(actor.position,target), travel=Math.min(length,remaining);
      if(actor!==cat){
        const screenDx=Art.project(target[0]-x,target[1]-y)[0];
        if(Math.abs(screenDx)>.01)actor.facesRight=screenDx>0;
      }
      if(travel===length){
        actor.position=actor.path.shift();
      }else{
        actor.position=[x+(target[0]-x)*travel/length,y+(target[1]-y)*travel/length];
      }
      actor.step+=travel;
      remaining-=travel;
    }
    return actor.path.length===0;
  }

  function advanceCat(delta,speed){
    const [x,y]=cat.position;
    const finished=advance(cat,delta,speed);
    const [dx,dy]=Art.project(cat.position[0]-x,cat.position[1]-y);
    if(dx || dy)faceCat(dx,dy);
    return finished;
  }

  const eligible = c => !c.status || c.doneAndFree;
  const coffeeWait = () => jitter(15000,45000);
  const coffeeLane = p => ["toCoffee","pour","toIdle"].includes(p.phase);

  function park(person){
    person.position=person.home;
    person.phase="idle";
    person.path=null;
    person.pose=undefined;
    person.facesRight=undefined;
    person.next=time+coffeeWait();
  }

  // A chair is a temporary endpoint. Walk out of its footprint before routing.
  const seatsOut = [[229,249],[281,249],[337,249],[309,154]];
  function exitPoint(person){
    const index=Art.seats.interns.indexOf(person.c.seat);
    return index<0 ? person.home : seatsOut[index];
  }
  function travel(p,target,phase){
    const exit=exitPoint(p);
    const leaving=!walkable(p.position);
    if(leaving && distance(p.position,p.home)>22)return false;
    const path=route(leaving?exit:p.position,target);
    if(!path)return false;
    if(leaving)path.unshift(exit);
    startWalk(p,path,phase);
    return true;
  }
  function back(p){
    if(travel(p,exitPoint(p),"returning")){
      if(p.c.seat)p.path.push(p.home);
    }else park(p);
  }
  const table=[[181,233],[277,154],[305,255],[368,191],[238,161],[372,248]];
  const desk=[66,250];
  const queue=new Set();
  let meeting=null, courier=null;
  const socialPhase = p=>["gather","discuss","returning"].includes(p.phase);
  const active=p=>p.c.status==="working" && p.c.role!=="lead";
  const delay=ms=>fast?ms/4:ms;
  function scheduleGroup(people){
    if(meeting){
      const members=meeting.members.filter(p=>tracks.get(p.c.key)===p && active(p) && socialPhase(p));
      if(members.length<2 || time>=meeting.end){
        for(const p of members)back(p);
        meeting=null;
      }else{
        meeting.members=members;
        if(!meeting.started && members.every(p=>p.phase==="discuss")){
          meeting.started=time;
          meeting.end=time+delay(5300);
          members.forEach(p=>p.met=true);
        }
      }
    }
    if(meeting || people.some(p=>p.phase==="returning"))return;
    const groups=new Map();
    for(const p of people){
      if(!active(p)||!p.c.project||p.phase!=="idle"||time<p.ready)continue;
      if(!groups.has(p.c.project))groups.set(p.c.project,[]);
      groups.get(p.c.project).push(p);
    }
    for(const group of groups.values()){
      if(group.length<2 || group.every(p=>p.met))continue;
      const members=[];
      group.sort((a,b)=>Number(!!a.met)-Number(!!b.met));
      for(const p of group.slice(0,table.length)){
        if(travel(p,table[members.length],"gather"))members.push(p);
        else p.ready=time+5000;
      }
      if(members.length<2){members.forEach(park);continue;}
      meeting={members,end:time+20000};
      break;
    }
  }
  function leaderFor(p,people){
    const lead=people.find(q=>q.c.agent==="lead");
    if(!lead)return null;
    if(p.c.parent && lead.c.run_id && lead.c.run_id!==p.c.parent)return null;
    if(lead.c.project && p.c.project && lead.c.project!==p.c.project)return null;
    return lead;
  }
  function social(delta){
    const people=[...tracks.values()];
    if(courier && !people.includes(courier))courier=null;
    scheduleGroup(people);
    for(const p of people){
      if(p.c.status==="done" && p.c.role!=="lead" && !p.finished && time>=p.ready){
        p.finished=true;
        queue.add(p);
      }
    }
    for(const p of queue){
      if(!people.includes(p)||p.c.status!=="done"){queue.delete(p);continue;}
      const lead=leaderFor(p,people);
      if((p.c.parent || lead?.c.run_id || p.c.agent==="claude") && lead && !p.delivered){
        if(courier || people.some(q=>q!==p && q.phase==="waiting"))continue;
        if(travel(p,desk,"deliver")){
          courier=p;
          continue;
        }
      }
      if(people.some(coffeeLane) || time<coffeeGap)continue;
      if(!travel(p,coffeeStop,"toCoffee"))park(p);
      queue.delete(p);
    }
    for(const p of people){
      if(p.phase==="gather" && advance(p,delta,83)){
        p.phase="discuss";
        p.facesRight=Art.project(...p.position)[0]<75;
      }else if(p.phase==="discuss"){
        const turn=meeting?.started ? Math.floor((time-meeting.started)/delay(1050))%meeting.members.length : -1;
        p.speaking=meeting?.members[turn]===p;
      }else if(p.phase==="returning" && advance(p,delta,83)){
        park(p);
      }else if(p.phase==="deliver" && advance(p,delta,90)){
        p.phase="handoff";
        p.facesRight=false;
        p.since=time;
        p.until=time+delay(1250);
        const lead=leaderFor(p,people);
        if(lead)lead.receiving=p.until+delay(1200);
      }else if(p.phase==="handoff" && time>=p.until){
        p.delivered=true;
        p.phase="waiting";
        courier=null;
        queue.delete(p);
        queue.add(p);
      }
      if(["toCoffee","pour","toIdle","sip"].includes(p.phase) || (!p.c.status && p.c.agent!=="lead" && !queue.size))coffee(p,delta);
      p.pose=personPose(p);
      if(p.receiving>time)p.pose="review";
      if(p.phase==="idle" && !p.c.seat && active(p)){
        if(p.c.activity==="search")p.pose="reading";
        if(p.c.activity==="test")p.pose="review";
      }
    }
  }
  function action(p){
    if(p.receiving>time)return "Evrakı aldı";
    return ({gather:"Toplantıya gidiyor",discuss:p.speaking?"Anlatıyor":"Dinliyor",
      returning:"Masasına dönüyor",deliver:"Evrak götürüyor",handoff:"Teslim ediyor",
      waiting:"Kahve sırası",toCoffee:"Kahve molası",pour:"Kahve alıyor",toIdle:"Kahvesini aldı",sip:"Kahve molası"})[p.phase];
  }
  function folder(p){
    if(!["deliver","handoff"].includes(p.phase))return "";
    const t=p.phase==="handoff"?Math.min(1,(time-p.since)/(p.until-p.since)):0;
    const x=p.phase==="handoff"?-16-Math.round(33*t):p.facesRight?5:-19;
    const y=-24-Math.round(9*t+6*Math.sin(t*Math.PI));
    return '<g transform="translate('+x+' '+y+')" stroke="#694b43" stroke-width="1.5" fill="#e6a34f"><path d="M0 0h6l2 2h7v10H0z"/><path fill="#fff6dc" d="M2 2h11v8H2z"/><path fill="#ffce71" d="M0 5h16l-2 8H0z"/><path stroke="#fff6dc" d="M3 8h6"/></g>';
  }

  function sync(characters){
    const present=new Set();
    for(const c of characters){
      present.add(c.key);
      const home=[c.x,c.y];
      let person=tracks.get(c.key);
      if(!person){
        person={home,c,ready:time+delay(c.status==="done"?450:2300)};
        tracks.set(c.key,person);
        park(person);
      }else{
        const moved=distance(home,person.home)>0;
        const changed=person.c.status!==c.status || person.c.started_at!==c.started_at;
        person.c=c;
        if(changed){
          if(courier===person)courier=null;
          queue.delete(person);
          person.finished=person.met=person.delivered=false;
          person.ready=time+delay(c.status==="done"?450:2300);
        }
        if(changed && c.status==="done" && socialPhase(person) && walkable(person.position)){
          // Finish a task in place, even if it ended halfway to the meeting.
          person.home=home;
          person.phase="idle";
          person.path=null;
          person.pose=undefined;
        }else if(changed || moved && person.phase==="idle"){
          person.home=home;
          park(person);
        }else if(moved){
          person.home=home;
          if(person.phase==="returning")back(person);
          if(person.phase==="toIdle")person.path=route(person.position,home)||person.path;
        }
      }
    }
    for(const key of tracks.keys())if(!present.has(key))tracks.delete(key);
  }

  function coffee(person,delta){
    switch(person.phase){
      case "idle": {
        if(time<person.next)return;
        const others=[...tracks.values()].filter(p=>p.phase!=="idle");
        if(time<coffeeGap || others.length>=2 || others.some(coffeeLane)){
          person.next=time+jitter(1400,4500,650);
          return;
        }
        person.next=time+coffeeWait();
        if(Math.random()>=.72)return;
        const path=route(person.position,coffeeStop);
        if(path)startWalk(person,path,"toCoffee");
        break;
      }
      case "toCoffee":
        if(advance(person,delta,66)){
          person.phase="pour";
          person.facesRight=false;
          person.until=time+jitter(1200,2100,650);
          person.since=time;
        }
        break;
      case "pour":
        if(time>=person.until){
          const path=route(person.position,person.home);
          if(path)startWalk(person,path,"toIdle");
          else park(person);
        }
        break;
      case "toIdle":
        if(advance(person,delta,66)){
          person.phase="sip";
          person.sips=2;
          person.drinking=false;
          person.facesRight=false;
          person.until=time+jitter(900,2100,600);
          coffeeGap=time+(queue.size?delay(350):jitter(2000,5500,400));
        }
        break;
      case "sip":
        if(time<person.until)return;
        if(person.drinking && --person.sips===0){
          park(person);
        }else{
          person.drinking=!person.drinking;
          person.until=time+jitter(850,1700,540);
        }
        break;
    }
  }

  function personPose(person){
    switch(person.phase){
      case "gather":case "returning":case "deliver":
      case "toCoffee":return steps[Math.floor(person.step/8)%steps.length];
      case "discuss":return person.speaking?"pointing":"idle";
      case "handoff":return "pointing";
      case "waiting":return "idle";
      case "pour":return "idle";
      case "toIdle":return "carry"+steps[Math.floor(person.step/8)%steps.length];
      case "sip":return person.drinking?"sip":"mug";
      default:return undefined;
    }
  }

  function sleep(){
    Object.assign(cat,{position:cushion,phase:"sleep",pose:"sleep",onCushion:true,facing:"side",path:null});
    cat.until=time+jitter(20000,60000);
    cat.since=time;
  }

  const roamingZones=[[118,249,202,277],[230,263,399,325]];
  function wander(){
    for(let tries=0;tries<30;tries++){
      const [l,t,r,b]=choose(roamingZones);
      const point=[l+Math.random()*(r-l),t+Math.random()*(b-t)];
      if(distance(cat.position,point)<38 || nearPerson(point))continue;
      const path=route(cat.position,point);
      if(path){
        startWalk(cat,path,"wander");
        return;
      }
    }
    comeHome();
  }

  function nearPerson(point,except){
    const pin=Art.project(...point);
    return [...tracks.values()].some(p=>{
      if(p===except)return false;
      const other=Art.project(...p.position);
      return Math.abs(pin[0]-other[0])<37 && Math.abs(pin[1]-other[1])<23;
    });
  }

  function visit(){
    const guests=[...tracks.values()].filter(p=>eligible(p.c) && p.phase==="idle");
    if(!guests.length)return false;
    const guest=choose(guests);
    const [x,y]=guest.position;
    for(const point of [[x+21,y-16],[x-21,y+16],[x-18,y+18],[x+18,y-18]]){
      if(nearPerson(point,guest))continue;
      const path=route(cat.position,point);
      if(path){
        startWalk(cat,path,"visit");
        return true;
      }
    }
    return false;
  }

  function comeHome(){
    const path=route(cat.position,cushionEntry);
    if(path)startWalk(cat,path,"return");
    else sleep();
  }

  function pause(phase,until){
    cat.phase=phase;
    cat.since=time;
    cat.until=time+until;
  }

  function animateCat(delta){
    switch(cat.phase){
      case "sleep":
        cat.pose=Math.floor((time-cat.since)/1000)%2?"sleepB":"sleep";
        if(time>=cat.until)pause("stretch",jitter(1000,1600,650));
        break;
      case "stretch":
        cat.pose="stretch";
        faceCat(...Art.project(cushionEntry[0]-cushion[0],cushionEntry[1]-cushion[1]));
        if(time>=cat.until)startWalk(cat,[cushionEntry],"leave");
        break;
      case "leave":
        cat.pose="walk"+Math.floor(cat.step/5)%4;
        if(advanceCat(delta,39)){
          cat.onCushion=false;
          cat.stops=2+Math.floor(Math.random()*3);
          wander();
        }
        break;
      case "wander":
      case "visit":
      case "return":
      case "circle": {
        const circling=cat.phase==="circle";
        cat.pose=(circling?"circle":"walk")+Math.floor(cat.step/5)%4;
        if(!advanceCat(delta,circling?20:47))break;
        if(circling){
          cat.onCushion=true;
          cat.pose="curl";
          pause("curl",jitter(780,1050,500));
        }else if(cat.phase==="return"){
          const [x,y]=cushion;
          startWalk(cat,[[x-8,y],[x,y-6],[x+6,y],[x,y+6],cushion],"circle");
        }else if(cat.phase==="visit"){
          cat.action="sit";
          cat.pose="sit";
          pause("pause",jitter(2200,4400,790));
        }else{
          cat.stops--;
          cat.action="sit";
          if(Math.random()<.55){
            const action=choose(["groom","flick","visit"]);
            if(action==="visit" && visit())break;
            if(action!=="visit")cat.action=action;
          }
          cat.pose="sit";
          pause("pause",jitter(1100,3300,710));
        }
        break;
      }
      case "pause":
        cat.pose=Math.floor((time-cat.since)/225)%2?cat.action:"sit";
        if(time>=cat.until){
          if(cat.stops)wander();
          else comeHome();
        }
        break;
      case "curl":
        cat.pose="curl";
        if(time>=cat.until)sleep();
        break;
    }
  }

  function reset(){
    meeting=courier=null;
    queue.clear();
    cat.facesRight=false;
    sleep();
    for(const person of tracks.values())park(person);
  }

  function tick(delta){
    time+=delta;
    social(delta);
    animateCat(delta);
  }

  function steam(){
    const brewing=[...tracks.values()].find(p=>p.phase==="pour");
    return brewing ? Math.min(1,(time-brewing.since)/(brewing.until-brewing.since)) : null;
  }

  function catHeight(){
    if(cat.phase==="circle")return -8*Math.min(1,cat.step/12);
    if(cat.phase==="leave")return -8*Math.max(0,1-cat.step/distance(cushion,cushionEntry));
    return cat.onCushion?-8:0;
  }

  reset();
  return {action,folder,sync,tick,reset,motion,tracks,cat,steam,catHeight};
})();

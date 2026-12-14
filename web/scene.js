"use strict";

// A horizontal world unit travels one screen unit sideways and half a unit down.
const Art = (() => {
  const origin = [353, 117];
  const ink = "#514655";
  const wood = ["#e7ba88", "#bf896d", "#a77360"];
  const lightWood = ["#f4cfa0", "#d59e78", "#b88570"];
  const green = ["#a9c9af", "#82a99a", "#638684"];
  const trim = ["#f1e6cf", "#d4c5ae", "#b9ac9f"];
  const plum = ["#8a8299", "#695e77", "#574e66"];
  const mainDesks = [{x:25,y:66,w:80}, {x:151,y:29,w:76}];
  const sharedDesk = {x:211, y:180, depth:467};
  const leadDesk = {x:58, y:265, depth:366};
  const kitchenette = [132,287];
  const cushion = [365,307];
  const seats = {
    codex: mainDesks.map(({x,y,w}) => ({x:x+20, y:y+39, facesRight:true, depth:x+y+w/2+35})),
    interns: [
      {x:229, y:232, facesRight:true, depth:sharedDesk.depth+1},
      {x:281, y:232, facesRight:true, depth:281+232},
      {x:337, y:232, facesRight:true, depth:337+232, standing:[374,207]},
      {x:309, y:174, facesRight:false, depth:sharedDesk.depth-1}
    ],
    lead: {x:77, y:295, facesRight:true, depth:374}
  };
  const project = (x, y, z = 0) => [x-y, (x+y)/2-z];
  // Clearances around floor footprints, in the same coordinates as the furniture.
  const floor = {
    bounds: [117,145,408,329],
    obstacles: [
      [125,280,207,319], // kitchenette and its plant
      [145,307,165,327], // stool
      [204,175,359,230], // shared desk
      [297,161,321,178], // far chair
      [217,227,241,244], [269,227,293,244], [325,227,349,244],
      [382,252,408,278], // front plant
      [351,293,379,321] // cushion
    ],
    coffeeStop: [151,269],
    steam: [kitchenette[0]+20,kitchenette[1]+18,38],
    cushion,
    cushionEntry: [346,313]
  };
  const points = pts => pts.map(pair => pair.join(",")).join(" ");
  const poly = (pts, fill, stroke = "none", width = 1) =>
    `<polygon points="${points(pts)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>`;
  const path = (d, fill, stroke = "none", width = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const line = (pts, color, width = 1) => `<polyline points="${points(pts)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rect = (x,y,w,h,color,rx=0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${color}"/>`;
  const ellipse = (x,y,rx,ry,fill,stroke="none") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}"/>`;
  const move = (x,y,content) => `<g transform="translate(${x} ${y})">${content}</g>`;
  const at = (x,y,z,content) => move(...project(x,y,z),content);
  const face = (corners, fill, stroke, width) => poly(corners.map(p=>project(...p)),fill,stroke,width);
  function plane(x,y,w,d,z,color,stroke,width) {
    return face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],color,stroke,width);
  }
  function box(x,y,w,d,z,h,colors,stroke=ink,sw=1) {
    const X=x+w,Y=y+d,Z=z+h;
    return face([[x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]],colors[1],stroke,sw)
      +face([[X,y,Z],[X,Y,Z],[X,Y,z],[X,y,z]],colors[2],stroke,sw)
      +plane(x,y,w,d,Z,colors[0],stroke,sw);
  }
  function wallArt(side,x,y,z,art) {
    const [px,py]=project(x,y,z);
    return `<g transform="matrix(1 ${side==="left"?-.5:.5} 0 1 ${px} ${py})">${art}</g>`;
  }
  const holiday = body => '<g class="seasonal">'+body+'</g>';
  const afterDark = body => '<g class="after-dark">'+body+'</g>';

  function skyline(w,h,left) {
    let s=rect(0,0,w,h,"url(#twilight)")+'<g class="clear-sky">';
    for(let i=0;i<29;i++){
      const x=4+(i*47)%(w-8), y=5+(i*11+Math.floor(i/4)*7)%22;
      s+=rect(x,y,1.3,1.3,i%3?"#edebff":"#ffdf9e");
      if(i%6===0)s+=move(x,y,path("M0-2h1v2h2v1H1v2H0V1h-2V0h2z","#ffedb6"));
    }
    // Cancel the wall shear so the crescent stays round.
    if(!left)s+=move(58,22,'<g transform="matrix(1 -.5 0 1 0 0)">'+
      ellipse(0,0,11,11,"#fff3b91c")+path("M2-7A7 7 0 1 0 7 3A7 7 0 0 1 2-7","#ffefaa")+'</g>');
    s+="</g>";
    for(let i=0;i*8<w;i++){
      const x=i*8, ht=7+(i*7)%13;
      s+=rect(x,h-ht,Math.min(8,w-x),ht,"#53558a");
    }
    for(let i=0;i*12<w;i++){
      const x=i*12, ht=[13,9,18,15,8,10,17,21,13,9,15,12][i];
      s+=rect(x,h-ht,Math.min(11,w-x),ht,i%2?"#31365c":"#262e53");
      for(let j=0;j<ht-4;j+=5)for(const dx of [2,6]){
        if(x+dx+2<w)s+=rect(x+dx,h-ht+2+j,2.5,3,["#ffda86","#726f97","#ffae78","#f9e0a5","#545987"][(i*2+j/5+dx)%5]);
      }
    }
    return afterDark(s+path("M6 3h9L3 24V9zM92 3h4L81 27h-4z","#bbcfff24"));
  }
  function snow(w,h) {
    // Two identical bands scroll by one window height for a seamless loop.
    let dots="";
    for(let i=0;i<33;i++){
      const size=i%4 ? 1.9 : 2.8;
      dots+=rect(2+(i*29)%(w-5),(i*13+i*i*3)%h,size,size,"#fff");
    }
    return `<g class="snow"><g class="flakes" style="--fall:${h}px">${move(0,-h,dots)+dots}</g>`
      +path(`M0 ${h}v-2l10 -2 13 2 16 -1 7 1 17 -2 16 2 20 -2 9 2H${w}v2Z`,"#f8fcff")+"</g>";
  }
  function rain(w,left,heavy) {
    // Repeat the same stepped strokes one animation cycle upwind and downwind.
    const id=(heavy?"squall":"rain")+(left?"-left":"-right");
    let strokes="";
    const count=heavy?34:40;
    for(let i=0;i<count;i++){
      const x=Math.floor((i+.5)*(w+18)/count);
      const y=(i*17+Math.floor(i/3)*11+(left?0:19)+(heavy?23:0))%48-12;
      const length=(heavy?4:2)+i%2;
      const color=i%3?"#e2faffd9":"#a8dfff99";
      strokes+=path(`M${x} ${y}`+"v3h-1".repeat(length)+"v-3h1".repeat(length)+"Z",color);
    }
    return `<g class="${heavy?"downpour":"rain"}"><g class="streaks">
      <g id="${id}">${strokes}</g><use href="#${id}" x="16" y="-48"/><use href="#${id}" x="-16" y="48"/>
      </g></g>`;
  }
  function weatherGlass(w,h,left) {
    const id=left?"glass-left":"glass-right";
    let drops="";
    for(const [x,y] of [[.09,21],[.24,8],[.41,31],[.57,18],[.76,26],[.91,7]]){
      drops+=move(Math.round(w*x),left?y:38-y,
        path("M0 0h1v2h1v2h-3V2h1Z","#30577d99")+rect(-1,1,2,2,"#efffff")+rect(0,3,1,1,"#9bd6ef"));
    }
    return `<clipPath id="${id}">${rect(0,0,w,h,"white")}</clipPath><g clip-path="url(#${id})">
      <g class="overcast">${rect(0,0,w,h,"url(#cloud-cover)")}
        ${path("M0 0H140V8h-12v3h-14v-1H99v4H79v-3H67V8H54v3H39v3H18v-3H0Z","#38486a33")}
      </g>
      <g class="mist">${rect(0,0,w,h,"url(#fog-bank)")}
        ${path("M0 18h19v-2h17v2h13v2H0zm65 4h13v-2h25v2h31v2H65zM8 30h23v-2h32v2h18v2H8zm85 5h14v-2h29v4H93z","#f5ffff59")}
      </g>
      ${snow(w,h)+rain(w,left,false)+rain(w,left,true)}
      <g class="rain">${drops}</g>
      <g class="flash office-solid">${rect(0,0,w,h,"#edf7ffb0")}
        ${left?"":path("M66 0h4l-9 16h6L52 34l8-15h-6Z","#fffde1")}
      </g></g>`;
  }
  // The same geometry drives the wall openings and their frames.
  const windows=[
    ["left",1,156,76,134,42],
    ["right",40,1,77,117,43]
  ];
  function glazedWall([side,x,y,z,w,h]){
    return wallArt(side,x,y,z,windowArt(w,h,side==="left"));
  }
  function windowOpenings(){
    const holes=windows.map(([side,x,y,z,w,h])=>{
      const [u,v]=project(x,y,z);
      return `M${u} ${v}l${w} ${w*(side==="left"?-.5:.5)}v${h}l${-w} ${w*(side==="left"?.5:-.5)}Z`;
    }).join(" ");
    return `<defs><clipPath id="office-wall-cut" clipPathUnits="userSpaceOnUse">
      <path clip-rule="evenodd" d="M-500 -180H500V550H-500Z ${holes}"/>
    </clipPath><style>
      .city-view .office-solid { clip-path:url(#office-wall-cut) }
      .city-view .window-scenery { display:none }
    </style></defs>`;
  }
  function windowArt(w,h,left=false) {
    let s=path(`M-3 -3H${w+3}V${h+4}H-3Z M0 0V${h}H${w}V0Z`,"#628780");
    s+='<g class="window-scenery">'+rect(0,0,w,h,"#a5d6d7")+rect(2,h*.52,w-4,h*.45,"#d4dfca");
    s+='<g class="clear-sky">'+ellipse(w*.73,14,8,8,"#fff0b5");
    for(const [x,y] of [[9,15],[w*.4,8],[w*.78,24]])s+=path(`M${x} ${y}q1-4 5-3q2-7 8-3q4 0 5 4q6-1 7 3z`,"#edf3df");
    s+="</g>";
    const heights=[14,9,19,15,10,21,12,18];
    for(let i=0;i<Math.floor(w/12);i++){
      const ht=heights[i%8], x=i*12+2;
      s+=rect(x,h-ht,10,ht,"#95b7ad")+rect(x+2,h-ht+3,2,3,"#ced8ba")+rect(x+6,h-ht+3,2,3,"#ced8ba");
    }
    for(let i=0;i<3;i++)s+=path(`M${10+i*34} ${h}l6-10 4 5 4-3 5 8z`,"#769f91");
    s+=path(`M7 4h12L4 26V11zM${w*.6} 3h5l-17 24h-5z`,"#f2fff44d");
    s+='<g class="snow">'+rect(0,0,w,h,"#729fca50")+"</g>"+skyline(w,h,left)+weatherGlass(w,h,left)+"</g>";
    for(const x of [0,w/3,2*w/3,w-3])s+=rect(x,0,3,h,"#edf0d8");
    return s+rect(0,0,w,3,"#f8f0d5")+rect(0,12,w,2,"#dedfcb")+rect(-4,h,w+8,4,"#f6dfb8")+rect(-4,h+4,w+8,2,"#b19780");
  }
  function bow(x,y,scale=1){
    return move(x,y,`<g transform="scale(${scale})">`+
      path("M0 0l-2 7-1-2-3 1 4-7m3 0 4 6-2-1-1 2-2-6","#c23847","#79384a",.8)+
      path("M0-1l-5-3-1 6 6-1 5 1v-6z","#ed5953","#79384a")+
      rect(-1.5,-2,3,3,"#ffab66")+"</g>");
  }
  function garland(length,loops) {
    const span=length/loops;
    let leaves="", lights="", glow="";
    for(let i=0;i<loops;i++){
      const at=i*span;
      for(let j=0;j<16;j++){
        const x=at+j*span/16, y=6*Math.sin(j*Math.PI/16);
        leaves+=move(x,y,path("M-2-2l5 1 3 3-5 1-4-2z",j%2?"#31735f":"#236055")+
          path("M0-1l3-2 2 1-4 2z","#75a672"));
        if(j%4===2){
          const color=["#ffcd66","#ff8982","#fff6bb","#96ebd7"][(i+(j-2)/4)%4];
          lights+=rect(x,y+1,1,3,"#4f514a")+ellipse(x+.5,y+5,2.2,2.5,color,"#77534b")+rect(x-.5,y+3.5,1.5,1.5,"#fffbe1");
          if((i+j)%3!==0)glow+=ellipse(x+.5,y+5,4.8,5.2,"#ffed984f");
        }
      }
      if(i)lights+=bow(at,1,.85);
    }
    return leaves+lights+'<g class="sparkle">'+glow+'</g>';
  }
  function wreath(){
    let s="";
    for(let i=0;i<16;i++){
      const x=Math.cos(i*Math.PI/8)*10,y=Math.sin(i*Math.PI/8)*10;
      s+=ellipse(x,y,4,4,i%2?"#296151":"#478461");
      if(i%3===1)s+=ellipse(x,y,1.6,1.6,"#ffca6b");
    }
    return s+bow(0,9,1.25);
  }
  function vine(){
    let s=path("M0-2q-3 8 1 14t-1 12m1-15q7 3 6 10","none","#587a69",1.5);
    for(const [x,y,flip] of [[0,2,-1],[0,6,1],[0,11,-1],[3,14,1],[1,18,-1],[0,22,1]]){
      s+=move(x,y,`<g transform="scale(${flip} 1)">`+path("M0 0q2-4 6-3 0 5-6 6z","#82aa78","#5b816b",.8)+"</g>");
    }
    return s;
  }
  function board(){
    let s=rect(0,0,81,43,"#796e79",2)+rect(2,2,77,39,"#fffae8",1)+rect(0,42,84,3,"#9c8b80");
    for(const [x,y,c] of [[7,8,"#a6c7b5"],[22,9,"#f0b9a1"],[12,24,"#d6c3e1"],[46,6,"#eec778"]])s+=rect(x,y,10,7,c);
    return s+path("M34 12h7v16h9m-27 0h12m20-15h15m-14 5h11m-11 6h13m-11 6h8","none","#8d9b92",1.4)+rect(53,40,9,2,"#728e8c");
  }
  function poster(x,y,z){
    return wallArt("right",x,y,z,rect(0,0,23,31,"#947a66")+rect(2,2,19,27,"#fff1cf")+ellipse(15,9,3,3,"#d8a061")+path("M4 25V21l6-10 5 9 4-6v11z","#82ad9b")+path("M4 25l5-7 4 4 3-3 3 6z","#597f77"));
  }
  function rug(x,y,w,d,palette){
    let s=plane(x,y,w,d,.3,palette[0])+plane(x+2,y+2,w-4,d-4,.4,palette[1])+plane(x+5,y+5,w-10,d-10,.5,palette[0]);
    for(let i=3;i<w-3;i+=7)s+=plane(x+i,y-2,2,2,.3,palette[1])+plane(x+i,y+d,2,2,.3,palette[1]);
    for(let i=12;i<w-9;i+=16)for(const j of [9,d-9])s+=face([[x+i,y+j,1],[x+i+3,y+j+2,1],[x+i,y+j+4,1],[x+i-3,y+j+2,1]],palette[1]);
    return s;
  }
  function architecture(){
    const W=416,D=332;
    let s=face([[2,1,-17],[W+6,1,-17],[W+6,D+3,-17],[2,D+3,-17]],"#54476625");
    s+='<g style="filter:blur(6px)">'+face([[5,5,-19],[W+3,5,-19],[W+3,D,-19],[5,D,-19]],"#54476624")+'</g>';
    s+=box(-3,-3,W+6,D+6,-14,10,["#ae93ad","#a98aa7","#8c7a96"],ink,1.5);
    s+=box(-3,-3,W+6,D+6,-5,5,["#f7deae","#d4ad91","#ba9b88"],ink,1.3);
    const tones=["#e7c7a1","#edd1ad","#ead0ab","#f1d5b1","#e8c9a7"];
    for(let y=0,row=0;y<D;y+=15,row++){
      for(let x=-(row%3)*21,n=0;x<W;x+=70,n++){
        const left=Math.max(0,x),w=Math.min(W,x+70)-left,d=Math.min(15,D-y);
        s+=plane(left,y,w,d,0,tones[(row+n*3)%5],"#cda987",.65);
        if(w>35 && (n+row)%3===0)s+=line([[left+8,y+6,0],[left+19,y+6,0],[left+23,y+7,0]].map(p=>project(...p)),"#d6b291",.8);
      }
    }
    s+=rug(15,180,91,140,["#98b8a7","#d5e0c0"])+rug(21,46,102,103,["#a6c4be","#dbe5d2"])+rug(147,12,98,85,["#c3b8cb","#e2d7df"])+rug(270,10,134,73,["#b6b2c4","#ded4de"])+rug(195,156,186,106,["#d7a58e","#f3d0ab"])+rug(113,266,112,56,["#b7bd92","#e1dcb7"]);
    for(const y of [39,76,113]){
      s+=face([[2,y,1],[2,y+30,1],[87,y+71,1],[87,y+41,1]],"#fff4c442");
    }
    s+=windowOpenings()+'<g class="office-solid">';
    s+=box(-5,-5,5,D+8,0,90,["#dce4ce","#a7bfb3","#cee0cb"],ink,1.5);
    s+=box(-5,-5,W+8,5,0,90,["#e2e7d2","#bfd5c3","#8fae9e"],ink,1.5);
    s+=box(-5,-5,6,D+8,89,4,["#f5efdb","#bcceb9","#abc2af"],ink,1.1)+box(-5,-5,W+8,6,89,4,["#f5efdb","#d5dfc7","#b1c4b3"],ink,1.1);
    s+=box(0,0,2,D,1,6,trim,"#9caa95",.7)+box(0,0,W,2,1,6,trim,"#9caa95",.7);
    s+='</g><defs><linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#171d45"/><stop offset=".62" stop-color="#404984"/><stop offset="1" stop-color="#af7494"/></linearGradient></defs>';
    s+=`<defs>
      <linearGradient id="cloud-cover" x2="0" y2="1">
        <stop stop-color="var(--cloud)" /><stop offset="1" stop-color="var(--rain-tint)" stop-opacity=".42"/>
      </linearGradient>
      <linearGradient id="fog-bank" x2="0" y2="1">
        <stop stop-color="var(--fog)" stop-opacity=".85"/><stop offset=".55" stop-color="var(--fog)" stop-opacity=".94"/>
        <stop offset="1" stop-color="var(--fog)" stop-opacity=".55"/>
      </linearGradient>
    </defs>`;
    s+=glazedWall(windows[0])+wallArt("left",1,305,70,board());
    s+=wallArt("left",1,207,64,rect(0,0,32,24,"#ad836b",1)+rect(2,2,28,20,"#d5a87e")+rect(5,5,9,11,"#f6e7c5")+rect(15,8,10,9,"#b9d1b6")+rect(8,4,2,2,"#967383")+rect(20,7,2,2,"#967383"));
    s+=glazedWall(windows[1])+poster(181,1,72)+poster(209,1,65);
    s+=box(3,89,10,29,31,2,lightWood)+at(8,108,33,plant(.53))+at(13,109,31,vine());
    s+=wallArt("right",251,1,67,ellipse(0,0,11,11,"#806c62",ink)+ellipse(0,0,8.8,8.8,"#fff2d7")+path("M0-6v6l4 2","none",ink,1.7)+ellipse(0,0,1.1,1.1,ink));
    const interior=[[0,0,89],[W,0,89],[W,0,0],[W,D,0],[0,D,0],[0,D,89]];
    s+='<g class="room-light office-solid">'+face(interior,"#273059")+'</g><g class="flash office-solid">'+face(interior,"#eff6ff24")+'</g>';
    return s+holiday(wallArt("left",1,332,88,garland(330,5))+wallArt("right",2,1,88,garland(411,6))+
      wallArt("right",19,1,54,wreath()));
  }
  function table(w,d,h=27){
    let s=plane(3,2,w,d,0,"#826b7924");
    for(const [x,y] of [[3,3],[w-8,3],[3,d-8],[w-8,d-8]])s+=box(x,y,5,5,0,h-2,wood);
    return s+box(0,0,w,d,h-3,3,lightWood,ink,1.25);
  }
  function monitor(x,y,w,z){
    let s=box(x+w*.28,y+1,w*.45,6,z,1.8,plum)+box(x+w*.45,y+2,3,3,z+1,5,plum);
    s+=box(x,y,w,3,z+6,18,["#a5a1ac","#545962","#4a4a58"]);
    let screen=rect(1.6,1.2,w-3,14,"#385c65",.6)+rect(3.5,3,w*.47,1.4,"#a6d2bc");
    for(let i=0;i<4;i++)screen+=rect(4+(i%2)*2,6+i*2,w*(.21+(i%3)*.12),1,["#ddbb8e","#99ccbc","#c4b6d2"][i%3]);
    return s+wallArt("right",x,y+3.1,z+24,screen);
  }
  function mug(x,y,z,c="#f5efe2"){
    return at(x,y,z,ellipse(1,0,4,1.5,"#937b7945")+path("M2-6q6-2 4 2q-1 2-4 2","none",ink,1.1)+path("M-3-6h6v5q-3 2-6 0z",c,ink,.9)+ellipse(0,-6,3,1.4,c,ink)+ellipse(0,-6,1.8,.7,"#896b58"));
  }
  function keyboard(x,y,w,z){
    let s=plane(x,y,w,7,z,"#cad3ca",ink,.8);
    for(let i=2;i<w-1;i+=3)for(let j=1;j<6;j+=2)s+=plane(x+i,y+j,2,1,z+.1,"#81918d");
    return s;
  }
  function desk(w=80){
    return table(w,33)+monitor(6,4,27,27)+monitor(36,4,27,27)+keyboard(8,18,24,27.1)+plane(37,19,7,6,27.1,"#819e9b")+mug(w-9,13,27,"#edc590");
  }
  function laptop(facesRight) {
    const base=box(0,0,15,10,24,.8,plum);
    if(!facesRight)return base+keyboard(2,1,11,24.9)+box(0,9,15,1,25,10,plum);
    return base+box(0,0,15,1,25,10,plum)
      +wallArt("right",0,1.1,35,rect(1,1,13,7,"#47727a")+rect(3,3,6,1,"#c6dac2"))
      +keyboard(2,3,11,24.9);
  }
  function plant(size=1, color="#cf977d"){
    let s=ellipse(1,0,11,4,"#7a647b35")+path("M-9-13l2 12q7 5 14 0l2-12z",color,ink,1.3)+path("M-9-13h18v4q-9 4-18 0z","#eecbb1",ink,1)+ellipse(0,-13,9,3,"#786c63",ink);
    for(const [dx,dy,w,c] of [[0,-31,5,"#619584"],[-12,-27,4,"#80af8e"],[10,-30,5,"#709d83"],[-15,-19,4,"#86b598"],[14,-21,4,"#acd09c"],[-4,-24,5,"#a7c79a"]]){
      s+=path(`M0-13Q${dx-4} ${dy+6} ${dx} ${dy-5}Q${dx+w+3} ${dy+4} 0-13Z`,c,"#55786b",.9);
    }
    return `<g transform="scale(${size})">${s}</g>`;
  }
  function rubberTree(){
    let s=ellipse(2,1,14,4,"#7c687333")
      +path("M-10-16l2 14q7 5 15 1l3-15z","#c78f76",ink,1.2)
      +path("M-11-17q11-4 22 0l-1 4q-10 4-20 0z","#e2ac88",ink,1)
      +ellipse(0,-17,9,2,"#7f6960");
    s+=path("M0-17q-3-17 2-38m-3 28-10-11m12 2 12-10","none","#65745d",2);
    for(const [x,y,flip,c] of [[1,-47,1,"#7da182"],[-1,-39,-1,"#649882"],[0,-33,1,"#80ac8b"],[-1,-27,-1,"#91b18a"],[1,-21,1,"#6e9a7a"]]){
      const leaf=path("M0 0q-1-11 15-14 3 5-1 11Q9 3 0 0z",c,"#4e7564",1)
        +path("M1-1q7-3 12-10","none","#bdce9e",.9);
      s+=move(x,y,`<g transform="scale(${flip} 1)">${leaf}</g>`);
    }
    return s;
  }
  function bookshelf(w=125){
    let s=box(0,0,w,3,1,60,wood)+box(0,0,4,16,0,61,wood);
    const books=["#8fb7ac","#d4a0a5","#e4c784","#a6a0bc","#d18f76","#9ab4c0"];
    for(const z of [3,22,41]){
      s+=box(0,0,w,16,z,2.5,lightWood);
      for(let x=5,i=0;x<w-8;i++){
        if(i===3 || (i===10 && z!==3)){
          s+=box(x,4,13,9,z+3,3,["#ded1b1","#a594b0","#c1b498"],ink,.6)+box(x+1,4,12,9,z+6,2,["#c5caa9","#84a395","#acb49a"],ink,.6);
          x+=16;continue;
        }
        const width=3+(i*3+z)%4,h=8+(i*7+z)%8;
        s+=box(x,5,width,8,z+3,h,[books[(i+z)%6],books[(i+z)%6],"#887b83"],"#685e64",.65);
        s+=wallArt("right",x,13.1,z+3+h-2,rect(.6,0,width-1.2,1,"#f3dcb3"));
        x+=width+1+((i+z)%9===0?4:0);
      }
    }
    return s+box(w-3,0,3,16,0,62,wood)+box(-1,-1,w+2,18,61,3,lightWood)
      +at(10,9,64,plant(.61))+at(12,16,64,vine())
      +box(w-38,5,17,9,64,2.4,["#a0b5b2","#7f9f96","#dbcca7"])
      +box(w-37,4,14,9,66.4,2,["#dbac89","#bd8d7e","#efdfc2"]);
  }
  function chair(facesRight, colors=green) {
    const legs = [[-6,-6],[3,-6],[-6,3],[3,3]]
      .map(([x,y])=>box(x,y,3,3,0,13,wood)).join("");
    return {
      base: legs+box(-8,-8,16,16,12,4,colors),
      back: box(-8,facesRight?5:-8,16,3,15,13,colors)
    };
  }
  function managerDesk() {
    return table(40,24,24)
      +box(8,4,13,10,24,1.4,green)
      +plane(10,5,9,7,25.5,"#f3e4c5")
      +plane(11,7,5,1,25.6,"#8d9b92")
      +mug(31,7,24,"#edc590");
  }
  function sofa() {
    const colors=["#c5adc3","#a288a4","#856f8b"];
    let s=box(2,2,35,16,0,5,wood)+box(0,0,39,22,4,9,colors)
      +box(0,0,39,5,9,14,colors);
    for(const x of [4,20])s+=box(x,5,15,14,12,3,colors);
    for(const x of [0,35])s+=box(x,4,4,18,10,8,colors);
    return s+box(4,7,8,6,15,3,trim)+holiday(wallArt("right",22,8,26,
      rect(0,0,11,11,"#92344a",2)+rect(1,1,9,8,"#db4a52",1)+path("M5 2h1v2h2v1H6v2H5V5H3V4h2z","#fff2ce")));
  }
  function stool() {
    const frame=[[-6,-5],[3,-5],[-5,4],[3,4]]
      .map(([x,y])=>box(x,y,3,3,0,13,wood)).join("");
    return frame+box(-8,-7,16,14,12,4,lightWood);
  }
  function internTable(){
    let s=table(141,46,24);
    for(const [x,y,col] of [[11,9,"#c1acc8"],[85,29,"#93b1a2"],[111,10,"#e2b382"]]){
      s+=box(x,y,14,10,24,1.5,[col,"#f4e6d1","#a49083"])+plane(x+2,y+1,1,8,25.6,"#b48c81");
    }
    s+=monitor(35,5,22,24)+keyboard(37,18,19,24.1)+mug(122,30,24)+at(72,17,24,plant(.49));
    return s;
  }
  function coffee(){
    let s=box(0,0,67,24,1,25,green)+box(-1,-1,69,26,26,3,lightWood);
    for(const x of [2,34])s+=wallArt("right",x,24.1,24,rect(0,0,29,20,"#6e9185",1)+rect(1,1,27,18,"#9cb6a0",1)+rect(10,3,8,1.6,"#6c6b64"));
    s+=box(7,2,21,13,29,16,plum)+wallArt("right",8,15.1,43,rect(0,0,19,3,"#bbb9b0")+rect(2,5,12,7,"#444c51")+rect(15,5,2,2,"#accca4"))+mug(20,18,30)+mug(40,12,29,"#d8b4b1")+mug(52,11,29,"#e6c98f");
    return s+box(10,4,10,7,45,4,["#bca994","#8f796f","#79676a"])
      +at(59,19,29,ellipse(0,0,5.5,2.5,"#f6ebd3",ink)+path("M-4-1q1-5 4-4 3-3 4 2l-2 3z","#daaa72","#a78364",.8));
  }
  function glass(length){
    let s=face([[0,0,0],[0,length,0],[0,length,38],[0,0,38]],"#c1eddf42","#8aaea2",1);
    s+=face([[0,9,34],[0,14,34],[0,29,6],[0,24,6]],"#f6ffed85");
    return s+box(-1,0,2,length,0,2,green)+box(-1,0,2,length,37,2,green)+box(-1,0,2,2,0,39,green)+box(-1,length-2,2,2,0,39,green);
  }
  function glassFront(w){
    const pane=face([[0,0,0],[w,0,0],[w,0,38],[0,0,38]],"#cce8dd4d","#88aa9e");
    return pane+face([[9,0,34],[14,0,34],[28,0,8],[23,0,8]],"#fffff35c")
      +box(0,-1,w,2,0,2,green)+box(0,-1,w,2,37,2,green)
      +box(0,-1,2,2,0,39,green)+box(w/2,-1,1.4,2,0,39,green)+box(w-2,-1,2,2,0,39,green);
  }
  function catCushion(){
    return '<g transform="scale(1.22)">'
      +ellipse(0,0,24,9,"#967d8c46")+ellipse(0,-3,22,10,"#a288a4",ink)
      +ellipse(0,-5,21,9,"#ccb5cb",ink)
      +holiday(ellipse(0,-3,22,10,"#ae394b",ink)+ellipse(0,-5,21,9,"#f3b0a0",ink)+bow(15,3,.83))+'</g>';
  }
  function lamp(){
    return afterDark(ellipse(0,-40,22,22,"#ffe59230")+ellipse(0,-40,15,15,"#ffe59240"))+
      ellipse(0,0,8,3,"#716879",ink)+rect(-1,-41,2,40,"#65636b")+path("M-9-40l4-10h10l5 10q-10 5-19 0z","#f5ce89",ink,1.1)+ellipse(0,-40,8,2,"#ffe6aa")+
      afterDark(ellipse(0,-40,8,2,"#fffacb"));
  }
  function recordPlayer(){
    const x=15,y=4,w=36,d=27,size=.88;
    const cabinet=plane(2,2,w,d,0,"#826b7930")+box(3,3,w-6,d-6,0,4,wood)
      +box(0,0,w,d,4,22,wood)+box(-1,-1,w+2,d+2,25,3,lightWood)
      +wallArt("right",2,d+.1,23,rect(0,0,32,8,"#a77360")+rect(1,1,30,6,"#cb9678")
        +rect(2,1,28,1,"#edbc8d")+rect(13,3,6,2,"#70575d")+rect(13,3,6,1,"#f1cd94")
        +rect(0,10,32,7,"#976858")+rect(1,11,30,5,"#b98167")+rect(10,13,12,1,"#e0ad83"));
    const grooveFrames=["M-8-2h3m8 5h3", "M-6 3h3m8-5h3", "M-9 1h2m9-5h3"].map((marks,i)=>
      `<g class="record-groove record-groove-${i}">${path(marks,"none","#a7afb8",1)}</g>`).join("");
    const disc=at(13,13,33.3,ellipse(0,0,11.5,5.9,"#2d3042","#242335")
      +ellipse(0,0,9,4.2,"none","#505568")+ellipse(0,0,3.6,2,"#d99a7a")
      +rect(-.7,-.7,1.4,1.1,"#fff1c3")+grooveFrames);
    const arm=at(28,6,33.3,ellipse(0,0,2.7,1.6,"#504b60",ink)
      +'<g class="record-arm-rest">'+path("M0-1l4 8-2 4","none","#ede6ce",1.5)+rect(1,9,3,2,"#c3ab8f")+'</g>'
      +'<g class="record-arm-play">'+path("M0-1l-2 5-7 4","none","#ede6ce",1.5)+rect(-11,7,3,2,"#c3ab8f")+'</g>');
    const note=path("M0 6V0h5v2H2v5H0v1h-3V6z","#f6d79b",ink,.8);
    const notes='<g class="record-notes" pointer-events="none">'+move(0,-24,'<g class="record-note">'+note+'</g>')
      +move(14,-20,'<g class="record-note record-note-alt">'+note+'</g>')+'</g>';
    const deck=box(2,2,32,23,28,5,["#95ae9c","#627d78","#4e6468"],ink,1.1)
      +line([[2,24,33],[2,2,33],[33,2,33]].map(p=>project(...p)),"#d3d9bb")+disc+arm
      +at(30,22,33.2,rect(-1,-1,3,2,"#56615f")+'<rect class="record-light" width="2" height="1" fill="#c5c69a"/>');
    return {x,y,depth:x+y+(w+d)*size,body:`<g id="record-player" transform="scale(${size})" aria-hidden="true"><title>${I18n.text("turntable")}</title>`
      +cabinet+deck+holiday(at(28,d+.6,22,bow(0,0,.64)))+notes+'</g>'};
  }
  function christmasTree(){
    let s=ellipse(1,1,24,7,"#79607842")+box(-6,-6,12,12,0,12,wood);
    for(const [y,size] of [[-14,1],[-29,.79],[-42,.6]]){
      s+=move(0,y,`<g transform="scale(${size})">`+
        path("M0-34L11-17H8L19-6H15L25 3 13 4 15 7 5 6 0 10-8 6-17 7-15 4-25 2-15-7H-19L-7-20H-10Z","#246251","#304551",1.4)+
        path("M0-32L-6-17H-4L-16-8H-11L-20 1-9-2-11 3 0-1 8 3 6-3 17 0 9-9 11-9Z","#3d8865")+
        path("M-16-5Q0 4 16-7","none","#ffd276",2)+"</g>");
    }
    let shine="";
    for(const [x,y,c] of [[-5,-47,0],[6,-42,1],[-10,-34,2],[0,-30,0],[10,-33,3],[-15,-19,0],[-6,-15,1],[4,-21,2],[13,-15,0]]){
      s+=ellipse(x,y,3,3.4,["#ee5151","#ffe493","#a1e3ee","#ff929c"][c],"#633b4b")+rect(x-1.5,y-2,1.8,1.8,"#fff7ce");
      shine+=ellipse(x,y,5,5,"#fff3a943");
    }
    return holiday(s+'<g class="sparkle">'+shine+'</g>'+move(0,-63,
      path("M0-9l3 6 6 1-5 4 2 7-6-4-6 4 2-7-5-4 6-1Z","#ffd165","#895034",1.2)+rect(-2,-3,4,5,"#fff7b4"))+
      move(-14,0,box(-5,-5,10,10,0,10,["#f87763","#d63d48","#98334c"])+rect(-2,-10,3,15,"#ffdc91")+bow(0,-11,.68))+
      move(11,3,box(-4,-4,8,8,0,7,["#ffeeaa","#ffc171","#d99362"])+rect(-1,-7,2,11,"#cb374a")+bow(0,-8,.6)));
  }
  function objects(){
    const items=[];
    const add=(x,y,body,depth=x+y)=>items.push({x,y,body,depth});
    add(15,308,plant(1.12)); add(16,170,plant(.88));add(213,8,at(0,0,0,plant(.86)));
    for(const {x,y,w} of mainDesks)add(x,y,desk(w),x+y+w/2+33);
    add(266,3,bookshelf(136),266+3+37);add(403,42,rubberTree());
    add(19,193,sofa(),270);add(leadDesk.x,leadDesk.y,managerDesk(),leadDesk.depth);
    add(108,182,glass(58),108+211);add(108,277,glass(48),108+302);
    add(2,325,glassFront(106),382);
    add(...kitchenette,coffee(),132+287+38);add(205,314,plant(.84));
    add(155,317,stool());add(251,45,lamp());
    add(sharedDesk.x,sharedDesk.y,internTable(),sharedDesk.depth);
    add(...cushion,catCushion());add(397,265,plant(1.19));
    add(334,132,'<g transform="scale(.86)">'+christmasTree()+'</g>');
    return items;
  }
  return {origin,project,architecture,objects,recordPlayer,at,ellipse,move,chair,seats,sharedDesk,desk,laptop,bookshelf,board,floor};
})();

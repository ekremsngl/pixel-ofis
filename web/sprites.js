"use strict";

const Cast = (() => {
  const width = 30, height = 32;
  const foot = [16, 31];
  const palette = {
    "#": "#302738",
    S: "#ffe0ae", s: "#efb989", d: "#bc7b64", b: "#d98977",
    H: "#9b6956", h: "#69464a", j: "#4b343f",
    T: "#a4cfad", t: "#659384", v: "#415d61",
    P: "#7b8194", p: "#565969", q: "#414154",
    B: "#a98778", n: "#6e5052", u: "#4f3845",
    C: "#ffe8b7", c: "#e5b77b", m: "#ac7659",
    F: "#d3f4ea", f: "#a3d5d2", g: "#5794a0",
    W: "#fff6e1", w: "#eedbb4", a: "#c69771"
  };

  // Each letter paints one pixel. Dots leave the layer below visible.
  const people = {
    lead: {
      name: "Claude · Lider", headX: 8, headY: 2,
      head: [
        ".....#######...",
        "...##HHHHhhh#..",
        "..#HHHhhhhjjj#.",
        ".#Hhhhhhhjjjjj#",
        ".#hhhhhjjjhjhj#",
        "#hSSshhSSsjjhj#",
        "#SSSSSSsssjhjj#",
        "############jd#",
        "#S#f##s#f##dsd#",
        "#Ssss#sss#ssdd#",
        ".#SSs##sssbdd#.",
        ".#SSssssssdd#..",
        "..##ss#sdd##...",
        "....######....."
      ]
    },
    codex: {
      name: "Codex", headX: 8, headY: 2,
      colors: {T:"#a2cbdc", t:"#598caa", v:"#3c5e7c"},
      head: [
        "....#########....",
        "..##FFFfffggg##..",
        ".#Ff#########gg#.",
        "#Ff#HHHhhhhjj#gg#",
        "#fg#HHhhhhjjjj#g#",
        "#g#hhSSshhjjjj#g#",
        "#g#SSSssssshjj###",
        ".#SS#ss#ssjj##Ff#",
        ".#SS#ss#sss#fFFg#",
        ".#SSsSssbsd#fFfg#",
        "..#SSsssssdd#ggg#",
        "..#SSs#ssddd####.",
        "...##ssddd##.....",
        ".....#####......."
      ]
    },
    antigravity: {
      name: "Gemini", headX: 8, headY: 1,
      colors: {T:"#bc91aa", t:"#8e587b", v:"#5e3d61", S:"#f4cb9a", s:"#dca077", d:"#a86657"},
      head: [
        "...........####..",
        "....#######HHhh#.",
        "..##HHHHhhhhhjj#.",
        ".#HHhhhHHhjhjj#..",
        "##Hhhhhhjjjjj#...",
        "#hhhhhhjhhjjjj#..",
        "#h#SSsjhshhjjj#..",
        "#hSSSSsssshhjj#..",
        "#hSS#ss#sshhjj#..",
        "#jSS#ss#ssshjj#..",
        "#j#SsSssbsddj#...",
        ".##SSs#sssdd#....",
        "...##ssddd##.....",
        ".....#####......."
      ]
    },
    haiku: {
      name: "Claude · Haiku", headX: 9, headY: 6, intern: true,
      colors: {T:"#c1d887", t:"#82a55c", v:"#4e714b", H:"#daa164", h:"#aa6e49", j:"#774945"},
      head: [
        ".....#######...",
        "...##TTTtttt#..",
        "..#TTTtttttvv#.",
        ".#TTtttttttvvv#",
        "#TtttttttvvHhh#",
        "#tttvvvvHHhhhj#",
        ".####SSssshhjj#",
        ".#SS#ss#ssshjd#",
        ".#SS#ss#ssbsdd#",
        "..#SSsSsssddd#.",
        "..#SSs#ssdd##..",
        "...########...."
      ]
    },
    sonnet: {
      name: "Claude · Sonnet", headX: 9, headY: 6, intern: true,
      colors: {T:"#f3b0a0", t:"#ce7975", v:"#92545e", H:"#af7970", h:"#784f58", j:"#543747"},
      head: [
        "...###.#####...",
        "..#HH##HHHhh#..",
        ".#HHHHHhhhjj##.",
        "#HHhhhHHhjjjh#.",
        "#hhhhhjjhjjjjj#",
        "#hhSSshhhSjhj#.",
        ".#SSSSsssssjj#.",
        ".#SS#ss#ssshjd#",
        ".#SS#ss#ssbsdd#",
        "..#SSsSsssddd#.",
        "..#SSs#ssdd##..",
        "...########...."
      ]
    },
    opus: {
      name: "Claude · Opus", headX: 9, headY: 6, intern: true,
      colors: {T:"#d4b6df", t:"#9e80b3", v:"#6a537e", H:"#89717e", h:"#605066", j:"#493d55", S:"#f9d3a3", s:"#dda885", d:"#ac725f"},
      head: [
        ".......#.......",
        "....###v###....",
        "..##TTTtttt##..",
        ".#TTtttttttvv#.",
        "#Tttttttvvvvvv#",
        ".#####vvvjjjj#.",
        ".#SSSS###hjhj#.",
        ".#SS#ss#ssshjd#",
        ".#SS#ss#ssbsdd#",
        "..#SSsSsssddd#.",
        "..#SSs#ssdd##..",
        "...########...."
      ]
    }
  };

  const standing = [9, 16, [
    "....########...",
    "..##TTwwttvv#..",
    ".#TTTtwwtttvv#.",
    ".#Ttttttttttv#.",
    "#Ttttttttttvvv#",
    "#Ttttttttttvvv#",
    ".#ttttttttvvv#.",
    ".#tttttttvvv#..",
    "..###########..",
    "..#PPpp#ppqq#..",
    "..#Ppp##ppqq#..",
    "..#ppq#.#pqq#..",
    ".#nnuq#.#quu#..",
    "#BBnnu#.#Bnuu#.",
    "######...#####."
  ]];
  const smallStanding = [10, 17, [
    "...#######...",
    "..#TTwwttv#..",
    ".#TTttttttv#.",
    ".#Ttttttttv#.",
    "#Ttttttttvvv#",
    "#Ttttttttvv#.",
    ".#ttttttvvv#.",
    "..#########..",
    "..#Ppp#pqq#..",
    "..#ppq#pqq#..",
    "..#pq#.#pq#..",
    ".#nnu#.#quu#.",
    "#Bnnu#.#Bnu#.",
    "#####...####."
  ]];
  const seated = [7, 16, [
    "......########...",
    "....##TTwwttvv#..",
    "...#TTTtwwtttvv#.",
    "...#Ttttttttttv#.",
    "...#tttttttttvv#.",
    "...#ttttttttvvv#.",
    "....#tttttttvv#..",
    "...##tttttvvv#...",
    "..#PP########....",
    ".#PPpppppqqq#....",
    ".#Pp####ppqq#....",
    ".#pq#..#ppq#.....",
    ".#pq#..#pq#......",
    "#Bnu#..#Bnu#.....",
    "#####..#####....."
  ]];
  const smallSeated = [8, 17, [
    "......#######...",
    "....##TTwwttv#..",
    "...#TTtttttttv#.",
    "...#Tttttttttv#.",
    "...#ttttttttvv#.",
    "....#ttttttvv#..",
    "...##tttttvv#...",
    "..#PP########...",
    ".#PPppppqqq#....",
    ".#Pp###ppqq#....",
    ".#pq#.#ppq#.....",
    ".#pq#.#pq#......",
    "#Bnu#.#Bnu#.....",
    "#####.#####....."
  ]];

  // Standing legs hinge at the waist. The pass pose keeps one shoe planted.
  const strides = {
    walkA: [7, 25, [
      "....#PPppppqq#....",
      "....#PPpppq#......",
      "...#Ppp##pqq#.....",
      "...#pq#..#pqq#....",
      "..#nnu#...#quu#...",
      ".#BBnu#....#Bnu#..",
      ".#####......####.."
    ]],
    walkB: [7, 25, [
      "....#PPppppqq#....",
      "....#PPppppqq#....",
      ".....#Ppp#qq#.....",
      "......#pq#q#......",
      ".....#nnu#u#......",
      "....#BBnu#nu#.....",
      "....#####.###....."
    ]],
    walkC: [7, 25, [
      "....#PPppppqq#....",
      ".....#Pppppqq#....",
      "....#ppq##pqq#....",
      "...#ppq#..#pqq#...",
      "..#quu#....#nnu#..",
      ".#Bnu#.....#BBnu#.",
      ".####......#####.."
    ]]
  };

  const looseHands = [
    [7, 20, ["..###", ".#TT#", ".#tt#", "#Sst#", "#ssd#", ".###."]],
    [21, 20, ["##..", "#vv#", "#vv#", "#ds#", "#dd#", ".##."]]
  ];
  const clipboard = [18, 19, [
    "...###...",
    ".##gg###.",
    "#CWggWm#.",
    "#CWWWWm#.",
    "#Caaaam#.",
    "#CWWWWm#.",
    "#Casssm#.",
    "#CCccmm#.",
    ".######.."
  ]];
  const tie = [14, 17, ["###", "#C#", "#c#", "#c#", "#m#", ".#."]];
  const collar = [11, 14, [
    ".#########.",
    "#TTtttttv#.",
    ".#ttttvv#..",
    "..vvvvv....",
    "...ttt....."
  ]];

  const festive = {
    "#":"#372437", R:"#f35954", r:"#cf3544", D:"#912643",
    W:"#fff9de", w:"#d2e2da", G:"#57bc91", g:"#237563", V:"#155056",
    A:"#ffcb70", a:"#b96939"
  };
  const items = {
    "santa-hat": {name:"Noel şapkası", slot:"head", rows:[
      "........######.......",
      "......##RRRRrr##.....",
      ".....#RRRrrrrrrr#....",
      "....#RRrrrrrrDrrr#...",
      "...#RRrrrrrrrDD#r#...",
      "..#RRrrrrrrrrDD####..",
      ".#RRrrrrrrrrrDD#WWW#.",
      ".###############WWw#.",
      "#WWWWWWWWWWWWww#ww#..",
      "#WWWWWWWWWWwwww###...",
      ".##############......"
    ]},
    antlers: {name:"Geyik boynuzları", slot:"head", rows:[
      "...##...........##...",
      "..#Aa#.........#Aa#..",
      "###Aa#.##...##.#Aa###",
      "#AaAa##Aa#.#Aa##AaAa#",
      ".##AAa#Aa#.#Aa#aAA##.",
      "...#aAAA#...#AAAa#...",
      "....##aa#...#aa##....",
      "......#a#####a#......",
      ".....##RRrrrDr##.....",
      "....#Rr######DrD#....",
      "....###......###....."
    ]},
    sweater: {name:"Yılbaşı kazağı", slot:"body", rows:[
      "....####...####....",
      "...#RRrr###rrrD#...",
      "..#RRRrrrrrrrrDD#..",
      ".#RR#rWrWrWrWr#DD#.",
      "#RRr#rrrrrrrrr#rDD#",
      "#RrD#rrrWrWrrr#rDD#",
      "#rrD#rrrrWrrrr#rDD#",
      "#WrD#rrrWrWrrr#rWD#",
      "#WWD#rrrrrrrrr#WWD#",
      ".####rWrWrWrWr####.",
      "....#DDDDDDDDD#....",
      ".....#########....."
    ]},
    scarf: {name:"Atkı", slot:"neck", rows:[
      ".###########.",
      "#GGGGWGGGWWG#",
      "#ggggwgggwwg#",
      ".#VVVVVVggg#.",
      "..######GWg#.",
      ".......#GWg#.",
      ".......#WWw#.",
      ".......#Ggg#.",
      "........#.#.."
    ]}
  };
  const tinyHat = [
    "...####....",
    "..#Rrrr#...",
    ".#RrrD###..",
    ".#RrrD#WW#.",
    "#######ww#.",
    "#WWWWww##..",
    ".######...."
  ];
  function itemIcon(id) {
    const {rows} = items[id];
    const canvas = bitmap(22, 14);
    stamp(canvas.getContext("2d"), festive, [Math.floor((22-rows[0].length)/2), 1, rows]);
    return canvas.toDataURL();
  }

  const gestures = {
    idle: looseHands,
    walkA: [
      [6, 20, ["...###", "..#TT#", ".#tt#.", "#Ss#..", "#sd#..", ".##..."]],
      [22, 19, ["##...", "#vv#.", ".#vv#", "..#d#", "..###"]]
    ],
    walkB: looseHands,
    walkC: [
      [8, 20, ["###..", "#TT#.", ".#tt#", "..#S#", "..#d#", "..##."]],
      [22, 20, ["##...", "#v#..", "#vv#.", ".#ds#", "..###"]]
    ],
    mug: [looseHands[1], [4, 17, [
      "..........",
      ".######...",
      "#WWWWww#..",
      "#Waaaa#w#.",
      "#WFFfw#w#.",
      ".#Fff###..",
      ".##SSst##.",
      "..#sddttv#",
      "...###vv#.",
      "......##.."
    ]]],
    sip: [looseHands[1], [5, 11, [
      "..........",
      "..#####...",
      ".#WWWWw#..",
      "#w#Ffff#..",
      "#w#Ffgg#..",
      ".###gg#...",
      "...#Ss#...",
      "...#Sst#..",
      "....#sdtt#",
      ".....#ttv#",
      "......###."
    ]]],
    typingA: [
      [4, 14, [
        ".###.......",
        "#SSs##.....",
        "#sssdv##...",
        ".####ttt#..",
        ".....#Ttt#.",
        "......###.."
      ]],
      [0, 14, [
        "##.........",
        "#S###......",
        "#SSss##....",
        ".###sdv##..",
        "....#vttt#.",
        ".....####..",
        ".......#t#.",
        "........##."
      ]]
    ],
    typingB: [
      [3, 14, [
        ".####.......",
        "#SSss##.....",
        ".###sdv##...",
        "....#vttt#..",
        ".....#####..",
        ".......##..."
      ]],
      [0, 14, [
        "...........",
        "...........",
        ".####......",
        "#SSss##....",
        ".###sdv##..",
        "....#vttt#.",
        ".....####..",
        ".......#t#.",
        "........##."
      ]]
    ],
    reading: [[4, 19, [
      ".####....#####....",
      "#WWww####WWWWw##..",
      "#WWWWww#WWWwWWa#..",
      "#WaaWWW#WaWWaaa##.",
      "#SWWwaa#WWaaaWsds#",
      "#SSwWWW#WWWWWWss#.",
      ".#swWaa#WWWwwaa#..",
      "..##wwa#wwaa###...",
      "....########......"
    ]]],
    review: [looseHands[1], [1, 12, [
      "..#####......",
      ".#FFFFf#.....",
      "#FWFffff#....",
      "#FWfffgf#....",
      "#Ffffgff#....",
      "#fgffffg#....",
      ".#ggggg#.....",
      "..#####......",
      ".....#g#.....",
      ".....#Sst##..",
      ".....#sdttt#.",
      "......##vvv#.",
      "........###.."
    ]]],
    pointing: [looseHands[1], [1, 15, [
      ".###.........",
      "#SSs##.......",
      ".##ss##......",
      "...#sd#......",
      "....#sd##....",
      ".....#TTt##..",
      "......#tttt#.",
      ".......##vv#.",
      ".........##.."
    ]]],
    thumbs: [looseHands[1], [3, 16, [
      "....##.......",
      "...#SS#......",
      "...#Ss#......",
      "...#Ss#......",
      ".##SSs#......",
      "#SSSSss##....",
      "#SssddtTT##..",
      ".#dddsttttv#.",
      "..####vvvv#..",
      "......####..."
    ]]]
  };

  const poses = {
    idle: "Ayakta", typingA: "Yazıyor · 1", typingB: "Yazıyor · 2",
    reading: "Okuyor", review: "İnceliyor", pointing: "Tahtayı gösteriyor", thumbs: "Başparmak"
  };
  const ambientPoses = {
    walkA:"Adım · 1", walkB:"Adım · 2", walkC:"Adım · 3", mug:"Kupayla", sip:"Yudumluyor"
  };
  const cache = new Map();

  function stamp(context, colors, [left, top, rows]) {
    rows.forEach((row, y) => {
      [...row].forEach((pixel, x) => {
        if (pixel === ".") return;
        context.fillStyle = colors[pixel];
        context.fillRect(left + x, top + y, 1, 1);
      });
    });
  }

  function bitmap(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  // Padding grows upwards only, so the feet stay on the same floor pixel.
  const hatSpace = 8;
  function frame(type, pose, outfit = {}) {
    const {head, body:shirt, neck} = outfit;
    const key = [type, pose, head, shirt, neck].join("/");
    if (cache.has(key)) return cache.get(key);
    const person = people[type];
    const colors = {...palette, ...person.colors};
    const typing = pose === "typingA" || pose === "typingB";
    const body = person.intern
      ? (typing ? smallSeated : smallStanding)
      : (typing ? seated : standing);
    const canvas = bitmap(width, height + (head ? hatSpace : 0));
    const context = canvas.getContext("2d");
    if (head) context.translate(0, hatSpace);
    // Reuse each pose's sleeve outline. Hands and props still go on top.
    const fabric = shirt ? {...colors, T:festive.R, t:festive.r, v:festive.D} : colors;
    stamp(context, shirt ? {...fabric, w:festive.r} : colors, body);
    const stride = strides[pose.startsWith("carry") ? pose.slice(5) : pose];
    if (stride) {
      context.clearRect(0, 25, width, height-25);
      stamp(context, colors, stride);
    }
    if (shirt) {
      if (type === "antigravity") stamp(context, festive, [12,14,["########", "#rrrrrD#", "#DDDDDD#"]]);
      stamp(context, festive, [13, person.intern ? 19 : 18, [
        "WrWrWrW", "rrrWrrr", "rrWWWrD", "rrrWrrD", "WrWrWrw"
      ]]);
    } else {
      if (type === "lead" && !neck) stamp(context, colors, tie);
      if (type === "antigravity" && !neck) stamp(context, colors, collar);
    }
    stamp(context, colors, [person.headX, person.headY, person.head]);
    if (head) stamp(context, festive, [head === "antlers" ? 5 : 8, person.headY-7, items[head].rows]);
    if (neck) stamp(context, festive, [10, person.headY + person.head.length - 1, items[neck].rows]);
    for (const layer of gestures[pose.startsWith("carry") ? "mug" : pose]) {
      const [x, y, rows] = layer;
      stamp(context, fabric, [x, y + (person.intern && typing ? 2 : 0), rows]);
    }
    if (type === "lead" && (pose === "idle" || pose === "pointing")) {
      stamp(context, colors, clipboard);
    }
    const result = {canvas, url:canvas.toDataURL()};
    cache.set(key, result);
    return result;
  }

  const catSize = [32, 22];
  const tabby = {
    "#":"#482b39", H:"#ffc178", O:"#e58c48", S:"#b8613e", T:"#884431",
    C:"#fff0ce", c:"#e7b489", P:"#e38c91", E:"#372738", G:"#dce6a4"
  };
  const catViews = {
    front:{
      body:[8, 8, [
        "....######....",
        "..##HHTHHO##..",
        ".#HHHTOHTOOO#.",
        "#HHOTOOHTTOOS#",
        "#HOTOOOOOTSSS#",
        "#OTOOOOTSSSS#.",
        ".#OOSOTSSSS#..",
        "..#SSSSS###...",
        "...#####......"
      ]],
      head:[15, 6, [
        "..#.......#...",
        ".#H#.....#O#..",
        ".#HP#...#PP#..",
        ".#HHP###PPO#..",
        ".#HHHHHHOOO#..",
        "#HHTHTHTOOOS#.",
        "#HHHTHTOOOOOS#",
        "#HEHHTHHEOTOS#",
        "#HGCCHCCGOTTS#",
        ".#CCCPCCccOSS#",
        ".#CCC#CCCcSS#.",
        "..##CCCccS##..",
        "....######...."
      ]],
      tail:[3, 3, [
        "..##........",
        ".#HO#.......",
        ".#HT#.......",
        ".#TO#.......",
        "..#HO#......",
        "..#HT#......",
        "...#TO##....",
        "...#HOT#....",
        "....#OTSO##.",
        ".....##SSSS#",
        ".......####."
      ]],
      paws:[[20,18],[11,15],[24,16],[9,13]],
      seated:[8, 12, [
        ".....#######......",
        "....#HHOOOOS###...",
        "...#HTHOOTOOOSS#..",
        "..#HTHOOTOSCOOSS#.",
        ".#HOOOOOSCccCSOS#.",
        "#HHOTOOOCCccCSOS#.",
        "#OOTOOOSCCc#ccSS#.",
        ".##OSSS#CCc#ccS#..",
        "..######CCc#cc##..",
        ".......########..."
      ]],
      sitHead:[14, 1]
    },
    side:{
      body:[7, 9, [
        ".....##########...",
        "...##HHTHHHTHHO##.",
        "..#HHHTTHHTOHTOOS#",
        ".#HHHOTOOOTOTTOSS#",
        ".#HOOTOOOTOOOOSS#.",
        ".#OOTOOTOOOScCcS#.",
        "..#OTOOOOOCcccSS#.",
        "...##SSSSccSS###..",
        ".....########....."
      ]],
      head:[19, 4, [
        "..#....#...",
        ".#H#..#O#..",
        ".#HP##PO#..",
        ".#HHHPOO#..",
        "#HHTHHOO#..",
        "#HHTOHOE#..",
        "#HOTOOEEO#.",
        "#HOOTCCGCP#",
        ".#OTCCCCcc#",
        ".#OScCCCc#.",
        "..##SS###.."
      ]],
      tail:[1, 6, [
        "..###.......",
        ".#HHT#......",
        ".#OT#.......",
        "..#HO#......",
        "..#HT#......",
        "...#HO##....",
        "....#TOT##..",
        ".....#OOTS##",
        "......##SSS#",
        "........###."
      ]],
      paws:[[21,18],[10,18],[23,16],[12,16]],
      seated:[8, 10, [
        "........#####.....",
        ".......#HHHOc#....",
        "......#HHTOCCc#...",
        ".....#HHTOOCCc#...",
        "...##HTHOOSCCc#...",
        "..#HHOOOOSOCCc#...",
        ".#HOTOOOTSOSCc#...",
        "#HOTOOOOSSOScS#...",
        "#HOTOOTOOSSScS##..",
        ".#OOSSSSO#SScSSS#.",
        "..#SSSSSS#SSSSSS#.",
        "...#############.."
      ]],
      sitHead:[17, 1]
    },
    back:{
      body:[8, 9, [
        ".......#######...",
        ".....##HHTHHTO##.",
        "...##HHHTTHTTOOS#",
        "..#HHOTTHOTOOTSS#",
        ".#HHOTTOOTOOTOSS#",
        "#HHTTOOOTOTTSSS#.",
        "#HOTTOOTOOOSSS#..",
        "#OOTOOOTSSSSS#...",
        ".#OOSSSSSSS##....",
        "..#########......"
      ]],
      head:[16, 3, [
        ".#........#...",
        "#H#......#O#..",
        "#HH#....#OO#..",
        "#HOH####HOO#..",
        "#HHHHHHOOOOS#.",
        "#HHHTHTOOOOS#.",
        ".#HHTTOOOOOSS#",
        ".#HOTOOOTTOSS#",
        "..#OOOOTSSSS#.",
        "...#########.."
      ]],
      tail:[2, 7, [
        "..##........",
        ".#HH#.......",
        ".#HT#.......",
        ".#TO#.......",
        "..#HO#......",
        "..#HT##.....",
        "...#TOT#....",
        "....#OOO##..",
        ".....#OOT##.",
        "......##TSS#",
        "........###."
      ]],
      paws:[[22,14],[10,18],[24,13],[14,16]],
      seated:[8, 10, [
        ".........####.....",
        ".......##HHOO##...",
        "......#HHTTHOOO#..",
        ".....#HHTOOHTOS#..",
        "....#HTTOHTTOOS#..",
        "..##HOOOOTOOOSS#..",
        ".#HHOTTOOOOTSSS#..",
        "#HHTTOOOOOTSSSS#..",
        "#HOTOOOTTOSSSSS#..",
        "#OOTOOOTOOOSSOOS#.",
        ".#OOSSSSSOOOSSSS#.",
        "..##############.."
      ]],
      sitHead:[15, 2]
    }
  };

  const catNap = [4, 11, [
    ".....#########.........",
    "...##HHTHHTHHO##..#....",
    "..#HHHTHOTOOOOSS##P#.#.",
    ".#HTTHOOOOTOOSSOHHP##O#",
    "#HTOOOTTOOOSSSHHHTOOOS#",
    "#HOOOTOOOOOSSCHHTHTOSS#",
    "#OOTOOOTOOOSCCCO#O#CCP#",
    ".#OOTSOTSSSCCCCCCCCcC#.",
    ".##OTHOTTHOTHOTCCcc##..",
    "..#OSOTOOOTOOOTSSS##...",
    "...###############....."
  ]];
  const catStretch = [3, 7, [
    "..###.......................",
    ".#HHT#......................",
    ".#OT#....#######............",
    "..#HO#.##HHTHHTO##..........",
    "..#HT##HHHTOOTHTOO#.........",
    "...#OOTTHOOOTOOOTOO#...#....",
    "....#HHTOOOTOOOTOOcS#.#P#.#.",
    ".....#OTOOOSOOOTOCcc##HH##O#",
    ".....#OOS##SSSOOOCccOHHHTOO#",
    ".....#SS#..###SSOCcCOHTOOEO#",
    ".....#SS#.....#SSOCCCCCCCCP#",
    ".....#SS#......##SScCCcCc##.",
    ".....#SSS#.......#SSc##SSc#.",
    ".....#####........#cSSSSSSc#",
    "...................#########"
  ]];
  const catRestTail = [4, 15, [
    "..###.......",
    ".#HHT#......",
    ".#OT#.......",
    ".#OH#.......",
    "..#OT##.....",
    "...#OOTH##..",
    "....########"
  ]];
  const catFlickTail = [3, 10, [
    "..###........",
    ".#HHT#.......",
    ".#OT#........",
    ".#HO#........",
    ".#HT#........",
    "..#HO#.......",
    "..#OT#.......",
    "...#HO#......",
    "...#HTO#.....",
    "....#OTH##...",
    ".....#OSSS##.",
    "......#######"
  ]];
  const catCircleTail = [3, 10, [
    "...####......",
    "..#HHTO#.....",
    ".#HT####.....",
    ".#TO#........",
    ".#HO#........",
    "..#HT##......",
    "...#OOT###...",
    "....###SSS##.",
    ".......######"
  ]];
  const catPaws = [
    [0, ["#SS#..", ".#SS#.", "..#SS#", "...###"]],
    [0, ["#SS#.", ".#S#.", ".###."]],
    [-1, ["..#SS#", ".#SS#.", "#SS#..", "####.."]],
    [0, ["#SS#", "#SS#", "#SS#", "####"]]
  ];
  const catNames = {
    sleep:"Uyku", sleepB:"Nefes", stretch:"Esneme", sit:"Oturma",
    groom:"Temizlik", flick:"Kuyruk", circle:"Dönüş", curl:"Kıvrılma"
  };

  function catWalk(context, view, step, circling) {
    const paint = layer => stamp(context, tabby, layer);
    // Diagonal pairs trade reach and lift. The far paws sit higher on screen.
    for (const limb of [3, 2, 1, 0]) {
      const [x, y] = view.paws[limb];
      const [shift, rows] = catPaws[(step + (limb === 1 || limb === 2 ? 2 : 0)) % 4];
      paint([x+shift, y, limb < 2 ? rows.map(row => row.replaceAll("S", "O")) : rows]);
    }
    const [x,y,tail] = circling ? catCircleTail : view.tail;
    paint([x, y + [0, -1, 0, 1][step], tail]);
    paint(view.body);
    paint(view.head);
  }

  function catFrame(pose = "sleep", facing = "side", facesRight = true, hat = false) {
    const key = ["cat", pose, facing, facesRight, hat].join("/");
    if (cache.has(key)) return cache.get(key);
    const canvas = bitmap(catSize[0], catSize[1] + (hat ? 4 : 0));
    const context = canvas.getContext("2d");
    if (hat) context.translate(0, 4);
    if (!facesRight) {
      context.translate(catSize[0], 0);
      context.scale(-1, 1);
    }
    const paint = layer => stamp(context, tabby, layer);
    const view = catViews[facing];
    let hatX, hatY;
    if (pose.startsWith("walk") || pose.startsWith("circle")) {
      catWalk(context, view, Number(pose.at(-1)), pose.startsWith("circle"));
      [hatX, hatY] = view.head;
    } else if (pose === "stretch") {
      paint(catStretch);
      [hatX, hatY] = [22, 12];
    } else if (pose === "sleep" || pose === "sleepB" || pose === "curl") {
      const [x, y, rows] = catNap;
      const breathing = pose === "sleepB";
      const raised = [rows[0], "...##HHTHHTHHO##.......", "..#HHHTHOTOOOOSS#.#....", ...rows.slice(2)];
      paint(breathing ? [x,y-1,raised] : catNap);
      [hatX, hatY] = [18, 12];
      if (pose === "curl") paint([15, 17, [".......###.", "....###OT#.", ".###OOTOOS#", "#OOTOOSSS#.", ".########.."]]);
    } else {
      paint(pose === "flick" ? catFlickTail : catRestTail);
      paint(view.seated);
      const [x,y] = view.sitHead;
      const rows = view.head[2];
      const grooming = pose === "groom";
      let head = rows;
      if (grooming && facing !== "back") {
        head = rows.map(row => row.replace(/E|G/g, "T"));
      }
      paint([x,y+(grooming?2:0),head]);
      [hatX, hatY] = [x, y+(grooming?2:0)];
      if (grooming && facing !== "back") {
        const paw = facing === "front" ? [21, 13] : [23, 12];
        paint([...paw, ["..###", ".#CP#", "#CCc#", "#Oc#.", "#O#..", "##..."]]);
      }
    }
    if (hat) stamp(context, festive, [Math.min(22, hatX + (facing==="side" ? 1 : 2)), hatY-4, tinyHat]);
    const result = {canvas, url:canvas.toDataURL()};
    cache.set(key, result);
    return result;
  }

  function image(frame, x, y, extraClass = "") {
    return `<image class="pixel-image ${extraClass}" x="${x}" y="${y}" width="${frame.canvas.width}" height="${frame.canvas.height}" href="${frame.url}"/>`;
  }

  function family(c) {
    // A lead running in Codex (model gpt-..., or plain "codex") wears Codex's look.
    if (c.agent === "lead" && /^(gpt-|codex)/i.test(String(c.model || ""))) return "codex";
    if (c.agent === "claude") return String(c.model).toLowerCase().match(/haiku|opus|sonnet/)?.[0] || "sonnet";
    return Object.hasOwn(people, c.agent) ? c.agent : "sonnet";
  }

  function poseFor(c) {
    if (c.status === "done") return "thumbs";
    if (c.status !== "working") return "idle";
    if (c.role === "lead") return "pointing";
    if (c.role === "researcher") return "reading";
    if (c.role === "reviewer") return "review";
    return c.seat ? "typingA" : "idle";
  }

  // Fable shares Sonnet's base art but keeps its own clothes.
  function identity(c) {
    return c.agent === "claude" && /fable/i.test(c.model) ? "fable" : family(c);
  }

  function person(c, {portrait = false, scale = "", pose = portrait ? "idle" : poseFor(c), facesRight, outfit} = {}) {
    const type = family(c);
    const top = -foot[1] - (outfit?.head ? hatSpace : 0);
    let frames = image(frame(type, pose, outfit), -foot[0], top, pose === "typingA" ? "typing-a" : "");
    if (pose === "typingA") frames += image(frame(type, "typingB", outfit), -foot[0], top, "typing-b");
    const muted = !portrait && c.status === "stopped" ? "resting" : "";
    const mirror = (facesRight ?? (pose === "typingA" && c.seat.facesRight)) ? ' transform="scale(-1 1)"' : "";
    const target = portrait ? "" : `data-wearer="${identity(c)}"`;
    return `<g class="pixel-scale ${muted}" ${target} ${scale ? `style="--sprite-scale:${scale}"` : ""}><g${mirror}>${frames}</g></g>`;
  }

  function headHeight(c, outfit) {
    return foot[1] - people[family(c)].headY + (outfit?.head ? 7 : 0);
  }

  function cat(pose, facing, facesRight, hat) {
    const frame = catFrame(pose, facing, facesRight, hat);
    return `<g class="pixel-scale" data-wearer="cat">${image(frame, -catSize[0]/2, 1-frame.canvas.height)}</g>`;
  }

  return {person, family, identity, headHeight, poseFor, cat, catFrame, catSize, frame, people, poses, ambientPoses, catNames, items, itemIcon};
})();

"use strict";

function swatch(bitmap, tone, compact) {
  const canvas = document.createElement("canvas");
  canvas.className = "sheet-swatch " + tone;
  canvas.width = compact ? bitmap.width * 2 : 76;
  canvas.height = compact ? bitmap.height * 2 : Math.max(70,bitmap.height * 2 + 6);
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  context.imageSmoothingEnabled = false;
  context.drawImage(bitmap, canvas.width/2 - bitmap.width, canvas.height - (compact ? 0 : 3) - bitmap.height * 2,
    bitmap.width * 2, bitmap.height * 2);
  return canvas;
}

function compare(bitmap, host, compact = false) {
  host.append(swatch(bitmap, "light", compact), swatch(bitmap, "dark", compact));
}

function heading(row, title, scope) {
  const cell = document.createElement("th");
  cell.scope = scope;
  cell.textContent = title;
  row.append(cell);
}

function pairOf(bitmap, compact) {
  const pair = document.createElement("div");
  pair.className = "sheet-pair";
  compare(bitmap, pair, compact);
  return pair;
}

function peopleTable(id, poses) {
  const table = document.getElementById(id);
  const titles = table.createTHead().insertRow();
  const body = table.createTBody();
  heading(titles, "Karakter", "col");
  for (const title of Object.values(poses)) heading(titles, title, "col");
  for (const [type, person] of Object.entries(Cast.people)) {
    const row = body.insertRow();
    heading(row, person.name, "row");
    for (const pose of Object.keys(poses)) {
      row.insertCell().append(pairOf(Cast.frame(type, pose).canvas));
    }
  }
}

peopleTable("sheet", Cast.poses);
peopleTable("sheet-ambient", Cast.ambientPoses);
const cats = document.getElementById("sheet-cat");
document.getElementById("sheet-cat-size").textContent = Cast.catSize.join(" × ") + " piksel · 2× ölçek";
const catPoses = document.createElement("div");
catPoses.className = "sheet-cat-poses";
const catViews = {front:"Ön", side:"Yan", back:"Arka"};
const samples = [
  ["sleep"], ["sleepB"], ["stretch"], ["curl"],
  ["sit", "front"], ["sit", "side"], ["sit", "back"], ["flick"],
  ["groom"], ["circle0", "front"], ["circle1", "side"], ["circle2", "back"]
];
samples.forEach(([pose, facing], i) => {
  const sample = document.createElement("figure");
  const caption = document.createElement("figcaption");
  const name = pose.startsWith("circle") ? Cast.catNames.circle : Cast.catNames[pose];
  caption.textContent = facing ? (pose === "sit" ? "Otur" : name) + " · " + catViews[facing] : name;
  sample.append(swatch(Cast.catFrame(pose, facing).canvas, i % 2 ? "dark" : "light", true), caption);
  catPoses.append(sample);
});
cats.append(catPoses);

for (const [facing, name] of Object.entries(catViews)) {
  for (const facesRight of [true, false]) {
    const row = document.createElement("div");
    row.className = "sheet-cat-walk";
    const label = document.createElement("span");
    label.textContent = name + (facesRight ? " · sağ" : " · sol");
    row.setAttribute("role", "img");
    row.setAttribute("aria-label", label.textContent + " · dört adım");
    row.append(label);
    for (let step = 0; step < 4; step++) {
      const frame = Cast.catFrame("walk" + step, facing, facesRight);
      row.append(swatch(frame.canvas, facesRight ? "light" : "dark", true));
    }
    cats.append(row);
  }
}

const holidayTable = document.getElementById("sheet-outfits");
const holidayTitles = holidayTable.createTHead().insertRow();
const holidayBody = holidayTable.createTBody();
const examples = [
  ["lead","pointing"], ["codex","typingA"], ["antigravity","idle"],
  ["haiku","walkA"], ["sonnet","mug"], ["opus","sip"]
];
heading(holidayTitles,"Kıyafet","col");
for (const [type] of examples) heading(holidayTitles,Cast.people[type].name,"col");
heading(holidayTitles,"Saruman · Şapka","col");
const catSamples = [["sleep","side"],["walk0","front"],["sit","side"],["stretch","side"]];
Object.entries(Cast.items).forEach(([id,item],i) => {
  const row = holidayBody.insertRow();
  heading(row,item.name,"row");
  for (const [type,pose] of examples) {
    const frame = Cast.frame(type,pose,{[item.slot]:id});
    row.insertCell().append(pairOf(frame.canvas));
  }
  const [pose,facing] = catSamples[i];
  row.insertCell().append(pairOf(Cast.catFrame(pose,facing,true,true).canvas));
});

import {DEMO_ENTRIES,CATEGORIES,classify,previewKind,formatSize,filterEntries,sortEntries,summarize,toggleFavorite,withTag,t} from "./core.js";
const $=id=>document.getElementById(id);
const ICON={folder:"📁",image:"🖼️",document:"📄",code:"💻",audio:"🎵",video:"🎬",archive:"🗜️",other:"📦"};
let lang=localStorage.getItem("vitra-lang")||"en";
let entries=structuredClone(DEMO_ENTRIES);
let selected=null;
const saved=JSON.parse(localStorage.getItem("vitra-meta")||"{}");
function persist(){ const meta={}; for(const e of entries) meta[e.path]={favorite:!!e.favorite,tags:e.tags||[]}; localStorage.setItem("vitra-meta",JSON.stringify(meta)); }
function applySaved(list){ return list.map(e=>({...e,...(saved[e.path]||{})})); }
entries=applySaved(entries);
function render(){
  document.documentElement.lang=lang;
  $("subtitle").textContent=t(lang,"subtitle"); $("localNote").textContent=t(lang,"localNote");
  $("openFolder").textContent=t(lang,"openFolder"); $("demoBtn").textContent=t(lang,"demo");
  $("search").placeholder=t(lang,"search"); $("favLabel").textContent=t(lang,"favorites");
  $("previewTitle").textContent=t(lang,"preview"); $("addTag").textContent=t(lang,"addTag");
  $("tagInput").placeholder=t(lang,"addTag");
  const cat=$("category"); const cur=cat.value||"all";
  cat.innerHTML=`<option value="all">${t(lang,"all")}</option>`+CATEGORIES.map(c=>`<option value="${c}">${c}</option>`).join("");
  cat.value=cur;
  $("sort").children[0].textContent=t(lang,"sortName"); $("sort").children[1].textContent=t(lang,"sortSize"); $("sort").children[2].textContent=t(lang,"sortDate");
  const list=sortEntries(filterEntries(entries,{query:$("search").value,category:cat.value,favoritesOnly:$("favOnly").checked}),$("sort").value,$("sort").value==="name"?1:-1);
  const s=summarize(list); $("summary").textContent=`${s.count} · ${formatSize(s.bytes)} · ★ ${s.favorites}`;
  $("grid").innerHTML=list.length?list.map((e,i)=>`<button class="card" data-path="${e.path.replaceAll('"',"&quot;")}"><span class="icon">${ICON[classify(e)]}</span><b>${e.favorite?"★ ":""}${e.name}</b><small>${classify(e)} · ${formatSize(e.size)}</small><div class="tags">${(e.tags||[]).map(x=>`<span class="tag">${x}</span>`).join("")}</div></button>`).join(""):`<p>${t(lang,"empty")}</p>`;
  for(const card of document.querySelectorAll(".card")) card.onclick=()=>select(entries.find(e=>e.path===card.dataset.path));
}
async function select(e){
  if(!e) return; selected=e;
  let body=`<p><b>${e.name}</b></p><p>${t(lang,"type")}: ${classify(e)}<br>${t(lang,"size")}: ${formatSize(e.size)}<br>${t(lang,"modified")}: ${e.modified?new Date(e.modified).toLocaleString():"—"}<br>${e.path||""}</p><button id="favBtn">${e.favorite?"★":"☆"} ${t(lang,"favorite")}</button>`;
  const kind=previewKind(e);
  if(kind==="text"&&(e.previewText||e.handle)){ const text=e.previewText??(await (await e.handle.getFile()).text()).slice(0,4000); body+=`<pre></pre>`; $("previewBody").innerHTML=body; $("previewBody").querySelector("pre").textContent=text; }
  else if(kind==="image"&&e.handle){ const url=URL.createObjectURL(await e.handle.getFile()); body+=`<img alt="" src="${url}">`; $("previewBody").innerHTML=body; }
  else { if(kind!=="metadata"||true) body+=`<p>${t(lang,"noPreview")}</p>`; $("previewBody").innerHTML=body; }
  $("favBtn").onclick=()=>{ Object.assign(e,toggleFavorite(e)); persist(); render(); select(e); };
}
async function walk(dir,path,depth,out){
  for await(const handle of dir.values()){
    const p=`${path}/${handle.name}`;
    if(handle.kind==="directory"){ out.push({name:handle.name,kind:"directory",path:p,size:0,tags:[],favorite:false}); if(depth<2) await walk(handle,p,depth+1,out); }
    else { const f=await handle.getFile(); out.push({name:handle.name,kind:"file",path:p,size:f.size,modified:f.lastModified,tags:[],favorite:false,handle}); }
    if(out.length>=500) return;
  }
}
$("openFolder").onclick=async()=>{
  if(!window.showDirectoryPicker){ alert("File System Access API needs Chrome/Edge. Demo files loaded."); return; }
  const dir=await showDirectoryPicker(); const out=[]; await walk(dir,dir.name,0,out);
  entries=applySaved(out); selected=null; $("previewBody").innerHTML=""; render();
};
$("demoBtn").onclick=()=>{ entries=applySaved(structuredClone(DEMO_ENTRIES)); render(); };
$("addTag").onclick=()=>{ if(!selected) return; Object.assign(selected,withTag(selected,$("tagInput").value)); $("tagInput").value=""; persist(); render(); select(selected); };
for(const id of ["search","category","sort","favOnly"]) $(id).addEventListener("input",render);
$("lang").value=lang;
$("lang").onchange=e=>{ lang=e.target.value; localStorage.setItem("vitra-lang",lang); render(); };
render();

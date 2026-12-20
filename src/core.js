// VitraFiles core — pure logic, no DOM, no network. Original code, MIT.
export const CATEGORIES = ["folder","image","document","code","audio","video","archive","other"];
const EXT = {
  image:["png","jpg","jpeg","gif","webp","svg","bmp","avif"],
  document:["pdf","doc","docx","txt","md","rtf","odt","xls","xlsx","csv","ppt","pptx"],
  code:["js","ts","py","html","css","json","java","c","cpp","rs","go","sh"],
  audio:["mp3","wav","ogg","flac","m4a"],
  video:["mp4","mkv","webm","mov","avi"],
  archive:["zip","rar","7z","tar","gz"]
};
export function extensionOf(name=""){ const i=String(name).lastIndexOf("."); return i>0?String(name).slice(i+1).toLowerCase():""; }
export function classify(entry){
  if(entry?.kind==="directory"||entry?.isFolder) return "folder";
  const ext=extensionOf(entry?.name);
  for(const [cat,list] of Object.entries(EXT)) if(list.includes(ext)) return cat;
  return "other";
}
export function previewKind(entry){
  const c=classify(entry);
  if(c==="image") return "image";
  if(["txt","md","csv","json","js","ts","py","html","css","log"].includes(extensionOf(entry?.name))) return "text";
  if(c==="audio") return "audio";
  if(c==="video") return "video";
  return "metadata";
}
export function formatSize(bytes){
  if(!Number.isFinite(bytes)||bytes<0) return "—";
  const u=["B","KB","MB","GB","TB"]; let v=bytes,i=0;
  while(v>=1024&&i<u.length-1){v/=1024;i++;}
  return `${v>=100||i===0?Math.round(v):v.toFixed(1)} ${u[i]}`;
}
export function normalizeTag(tag){ return String(tag||"").trim().toLowerCase().replace(/\s+/g,"-").replace(/[^a-z0-9\-_]/g,"").slice(0,32); }
export function withTag(entry,tag){
  const t=normalizeTag(tag); if(!t) return entry;
  const tags=[...new Set([...(entry.tags||[]),t])];
  return {...entry,tags};
}
export function toggleFavorite(entry){ return {...entry,favorite:!entry.favorite}; }
export function filterEntries(entries,{query="",category="all",favoritesOnly=false,tag=""}={}){
  const q=query.trim().toLowerCase();
  return entries.filter(e=>{
    if(category!=="all"&&classify(e)!==category) return false;
    if(favoritesOnly&&!e.favorite) return false;
    if(tag&&!(e.tags||[]).includes(normalizeTag(tag))) return false;
    if(q&&!`${e.name} ${e.path||""} ${(e.tags||[]).join(" ")}`.toLowerCase().includes(q)) return false;
    return true;
  });
}
export function sortEntries(entries,key="name",dir=1){
  const val=e=> key==="size"?(e.size||0):key==="modified"?(e.modified||0):String(e.name||"").toLowerCase();
  return [...entries].sort((a,b)=>{
    const fa=classify(a)==="folder"?0:1, fb=classify(b)==="folder"?0:1;
    if(fa!==fb) return fa-fb;
    const va=val(a),vb=val(b);
    return (va<vb?-1:va>vb?1:0)*dir;
  });
}
export function summarize(entries){
  const by={}; let bytes=0;
  for(const e of entries){ const c=classify(e); by[c]=(by[c]||0)+1; bytes+=e.size||0; }
  return {count:entries.length,bytes,byCategory:by,favorites:entries.filter(e=>e.favorite).length};
}
export const STRINGS={
  en:{title:"VitraFiles",subtitle:"Your files, behind clear glass.",openFolder:"Open folder",demo:"Demo files",search:"Search files, paths, tags…",all:"All",favorites:"Favorites",preview:"Preview",noPreview:"Metadata preview only for this type.",name:"Name",size:"Size",modified:"Modified",type:"Type",addTag:"Add tag",language:"Language",sortName:"Name",sortSize:"Size",sortDate:"Date",empty:"No files match.",localNote:"Files stay on your device. Nothing is uploaded.",favorite:"Favorite"},
  hi:{title:"VitraFiles",subtitle:"आपकी फ़ाइलें, साफ़ काँच के पीछे।",openFolder:"फ़ोल्डर खोलें",demo:"डेमो फ़ाइलें",search:"फ़ाइल, पथ, टैग खोजें…",all:"सभी",favorites:"पसंदीदा",preview:"झलक",noPreview:"इस प्रकार के लिए केवल जानकारी झलक।",name:"नाम",size:"आकार",modified:"बदला गया",type:"प्रकार",addTag:"टैग जोड़ें",language:"भाषा",sortName:"नाम",sortSize:"आकार",sortDate:"तारीख़",empty:"कोई फ़ाइल नहीं मिली।",localNote:"फ़ाइलें आपके डिवाइस पर रहती हैं। कुछ अपलोड नहीं होता।",favorite:"पसंदीदा"},
  mr:{title:"VitraFiles",subtitle:"तुमच्या फाइल्स, स्वच्छ काचेमागे.",openFolder:"फोल्डर उघडा",demo:"डेमो फाइल्स",search:"फाइल, पथ, टॅग शोधा…",all:"सर्व",favorites:"आवडते",preview:"झलक",noPreview:"या प्रकारासाठी फक्त माहिती झलक.",name:"नाव",size:"आकार",modified:"बदलले",type:"प्रकार",addTag:"टॅग जोडा",language:"भाषा",sortName:"नाव",sortSize:"आकार",sortDate:"तारीख",empty:"कोणतीही फाइल जुळली नाही.",localNote:"फाइल्स तुमच्या डिव्हाइसवर राहतात. काहीही अपलोड होत नाही.",favorite:"आवडते"}
};
export function t(lang,key){ return STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key; }
export const DEMO_ENTRIES=[
  {name:"Projects",kind:"directory",path:"Demo/Projects",size:0,modified:1733000000000,tags:["work"],favorite:true},
  {name:"budget-2026.xlsx",kind:"file",path:"Demo/budget-2026.xlsx",size:48213,modified:1733100000000,tags:["money"],favorite:false},
  {name:"notes.md",kind:"file",path:"Demo/notes.md",size:3120,modified:1733200000000,tags:["ideas"],favorite:true,previewText:"# Ideas\n\nBuild small, useful, local-first tools."},
  {name:"sunset-photo.jpg",kind:"file",path:"Demo/sunset-photo.jpg",size:2841200,modified:1733300000000,tags:["travel"],favorite:false},
  {name:"app.js",kind:"file",path:"Demo/app.js",size:9214,modified:1733400000000,tags:["code"],favorite:false,previewText:"console.log('hello, local files');"},
  {name:"lecture.mp4",kind:"file",path:"Demo/lecture.mp4",size:98412000,modified:1733500000000,tags:["study"],favorite:false},
  {name:"backup.zip",kind:"file",path:"Demo/backup.zip",size:12400000,modified:1733600000000,tags:[],favorite:false},
  {name:"song.mp3",kind:"file",path:"Demo/song.mp3",size:5200000,modified:1733700000000,tags:["music"],favorite:true}
];

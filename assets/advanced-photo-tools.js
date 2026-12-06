const $=(root,selector)=>root.querySelector(selector);
const node=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const wait=()=>new Promise(resolve=>setTimeout(resolve,0));
const safeError=e=>e?.message||String(e);
function cropPreview(canvas,box){
 try{
  if(!Array.isArray(box)||box.length!==4||!box.every(Number.isFinite))return null;
  const [x,y,w,h]=box;if(w<=0||h<=0)return null;
  const left=Math.max(0,x-w*.15),top=Math.max(0,y-h*.15),width=Math.min(canvas.width-left,w*1.3),height=Math.min(canvas.height-top,h*1.3);
  if(width<=0||height<=0)return null;
  const out=document.createElement("canvas");out.width=160;out.height=160;
  const ctx=out.getContext("2d");ctx.fillStyle="#fff";ctx.fillRect(0,0,160,160);
  const scale=Math.min(160/width,160/height);ctx.drawImage(canvas,left,top,width,height,(160-width*scale)/2,(160-height*scale)/2,width*scale,height*scale);
  return out.toDataURL("image/jpeg",.7);
 }catch{return null;}
}
async function loadImage(url,max=1024){
 const response=await fetch(url);if(!response.ok)throw Error("Photo inaccessible ("+response.status+").");
 const blob=await response.blob();if(blob.size>50*1048576)throw Error("Photo supérieure à 50 Mo, ignorée pour protéger la mémoire.");
 const objectUrl=URL.createObjectURL(blob);
 try{
  const img=new Image();img.src=objectUrl;await img.decode();
  if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>32000000)throw Error("Dimensions non prises en charge (maximum 32 mégapixels).");
  const scale=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
  return {canvas,width:img.naturalWidth,height:img.naturalHeight,blob};
 }finally{URL.revokeObjectURL(objectUrl);}
}
async function getAllImageFiles(){
 const all=[];for(let offset=0;offset<10000;offset+=500){const batch=await window.monUnivers.listFiles(500,offset);all.push(...batch.filter(f=>f.type==="image"));if(batch.length<500)break;}return all;
}
function mountFaceAnalysis(root){
 const host=$(root,"#face-analysis");if(!host||host.dataset.mounted)return;host.dataset.mounted="true";
 const intro=node("p","L’analyse des visages est effectuée localement sur cet appareil. Les signatures biométriques restent uniquement en mémoire pendant cette session : elles ne sont ni enregistrées durablement ni envoyées à Mon Univers. Une nouvelle analyse sera nécessaire après fermeture ou rechargement. Les groupes sont des propositions : aucun nom n’est deviné. Vérifiez chaque photo et choisissez vous-même le contact.");
 const consent=node("label");const consentBox=node("input");consentBox.type="checkbox";consentBox.required=true;consent.append(consentBox,document.createTextNode(" J’accepte de lancer l’analyse locale des visages sur mes photos."));
 const allowLabel=node("label");const allow=node("input");allow.type="checkbox";allowLabel.append(allow,document.createTextNode(" Autoriser la création de nouveaux groupes si les références locales précédentes sont absentes (risque de doublons)."));
 const start=node("button","Analyser les visages et proposer des groupes");start.type="button";start.className="soft-action";const stop=node("button","Arrêter l’analyse");stop.type="button";stop.className="soft-action";stop.disabled=true;
 const reset=node("button","Effacer les références de cette session");reset.type="button";reset.className="soft-action";
 const status=node("p","Aucune analyse lancée.");status.setAttribute("role","status");const groupsRoot=node("div");groupsRoot.className="feature-grid two-col";
 host.replaceChildren(intro,consent,allowLabel,start,stop,reset,status,groupsRoot);
 let human=null,busy=false,stopRequested=false;
 let state={groups:[],done:[]};
 function loadState(){state={groups:[],done:[]};}
 function save(){return true;}
 async function draw(){
  const ready=await(window.monUniversReady||Promise.resolve(false));if(!ready||!window.monUnivers?.connected)throw Error("Connexion à Mon Univers requise.");
  const [groups,contacts,files]=await Promise.all([window.monUnivers.listFaceGroups(),window.monUnivers.listContacts(""),getAllImageFiles()]);
  const fileById=new Map(files.map(f=>[f.id,f]));groupsRoot.replaceChildren();
  if(!groups.length){groupsRoot.append(node("p","Aucun groupe de visages pour le moment."));return;}
  for(const group of groups){
   const card=node("article");card.className="feature-card";const title=node("h3",group.name);card.append(title,node("p",(group.fileIds||[]).length+" photo(s) proposée(s) dans ce groupe. Vérifiez-les individuellement."));
   const local=state.groups.find(x=>x.id===group.id);
   if(local?.facePreview){const img=node("img");img.src=local.facePreview;img.alt="Aperçu de référence proposé, identité non confirmée";img.loading="lazy";img.style.cssText="width:120px;height:120px;object-fit:contain;border-radius:12px";card.append(img);}
   const select=node("select");select.setAttribute("aria-label","Contact à associer après vérification");const blank=node("option","Choisir un contact après vérification");blank.value="";select.append(blank);
   for(const c of contacts){const option=node("option",[c.display_name,c.email,c.phone].filter(Boolean).join(" · "));option.value=c.id;option.selected=group.contact_id===c.id;select.append(option);}
   const link=node("button","Associer ce contact au groupe");link.type="button";link.className="soft-action";link.addEventListener("click",async()=>{const c=contacts.find(x=>x.id===select.value);if(!c){status.textContent="Choisissez d’abord un contact.";return;}link.disabled=true;try{await window.monUnivers.linkFaceGroupContact(group.id,c.id,c.display_name);status.textContent="Contact associé. Vérifiez les photos du groupe séparément.";}catch(e){status.textContent="Association impossible : "+safeError(e);}finally{link.disabled=false;}});
   card.append(select,link);
   const preview=node("div");preview.className="feature-grid";
   for(const id of (group.fileIds||[]).slice(0,12)){const f=fileById.get(id);if(!f)continue;const img=node("img");img.src=f.url;img.alt=f.name;img.loading="lazy";img.style.cssText="width:100%;height:100px;object-fit:cover;border-radius:10px";preview.append(img);}
   card.append(preview);
   const reject=node("button","Refuser les propositions de ce groupe");reject.type="button";reject.className="soft-action";reject.addEventListener("click",async()=>{if(!window.confirm("Retirer les associations automatiques de ce groupe ? Les photos et autres associations ne seront pas supprimées."))return;reject.disabled=true;try{await window.monUnivers.removeFaceSuggestions(group.id,group.automaticFileIds||[]);status.textContent="Propositions retirées. Les photos sont conservées.";await draw();}catch(e){status.textContent="Retrait impossible : "+safeError(e);reject.disabled=false;}});
   card.append(reject);groupsRoot.append(card);
  }
 }
 async function restoreGroupReferences(accountGroups,files){
  const fileById=new Map(files.map(file=>[file.id,file]));let restored=0,ambiguous=0;
  for(const group of accountGroups){
   if(!group.contact_id||state.groups.some(item=>item.id===group.id))continue;
   for(const fileId of (group.fileIds||[]).slice(0,5)){
    const file=fileById.get(fileId);if(!file?.url)continue;
    try{
     const {canvas}=await loadImage(file.url,1024);const detected=await human.detect(canvas);
     const faces=(detected.face||[]).filter(face=>Array.isArray(face.embedding)&&face.embedding.length);
     if(faces.length===1){const face=faces[0];state.groups.push({id:group.id,embedding:Array.from(face.embedding),facePreview:cropPreview(canvas,face.box)});restored++;break;}
     if(faces.length>1)ambiguous++;
    }catch(error){console.warn("Référence de visage non restaurée",file.name,error);}
    await wait();
   }
  }
  return{restored,ambiguous};
 }
 start.addEventListener("click",async()=>{
  if(busy)return;if(!consentBox.checked){status.textContent="Cochez votre accord avant de lancer l’analyse locale.";return;}
  busy=true;stopRequested=false;start.disabled=true;stop.disabled=false;reset.disabled=true;allow.disabled=true;
  let count=0,errors=0,deferred=0;
  try{
   const ready=await(window.monUniversReady||Promise.resolve(false));if(!ready||!window.monUnivers?.connected)throw Error("Connexion à Mon Univers requise.");
   status.textContent="Chargement du moteur de détection local…";
   if(!human){const mod=await import("https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.6/dist/human.esm.js");const Human=mod.Human||mod.default;human=new Human({backend:"webgl",modelBasePath:"https://cdn.jsdelivr.net/npm/@vladmandic/human@3.3.6/models/",cacheSensitivity:0,face:{enabled:true,detector:{rotation:true,maxDetected:20},mesh:{enabled:true},description:{enabled:true},iris:{enabled:false},emotion:{enabled:false},age:{enabled:false},gender:{enabled:false}},body:{enabled:false},hand:{enabled:false},object:{enabled:false},gesture:{enabled:false}});await human.load();}
   const [accountGroups,files]=await Promise.all([window.monUnivers.listFaceGroups(),getAllImageFiles()]);
   status.textContent="Reconstruction temporaire des références à partir des photos déjà associées…";const restored=await restoreGroupReferences(accountGroups,files);
   const valid=new Set(accountGroups.map(g=>g.id)),localIds=new Set(state.groups.map(g=>g.id));
   const preventNew=accountGroups.some(g=>!localIds.has(g.id))&&!allow.checked;
   const pending=files.filter(f=>f.type==="image"&&!state.done.includes(f.id));
   for(const file of pending){
    if(stopRequested)break;status.textContent="Analyse "+(count+1)+" / "+pending.length+" : "+file.name;
    try{
     const {canvas}=await loadImage(file.url,1024);const result=await human.detect(canvas);if(stopRequested)break;
     const used=new Set();let deferredFile=false;
     for(const face of result.face||[]){
      if(!face.embedding?.length)continue;let bestGroup=null,best=0;
      for(const candidate of state.groups){if(!valid.has(candidate.id)||used.has(candidate.id))continue;const score=human.match.similarity(face.embedding,candidate.embedding);if(score>best){best=score;bestGroup=candidate;}}
      if(!bestGroup||best<.65){
       if(preventNew){deferred++;deferredFile=true;continue;}
       const album=await window.monUnivers.createFaceGroup("Visage à vérifier");
       bestGroup={id:album.id,embedding:Array.from(face.embedding),photo:file.storage_path,facePreview:cropPreview(canvas,face.box)};
       state.groups.push(bestGroup);valid.add(album.id);save();
      }
      if(!bestGroup.facePreview){bestGroup.facePreview=cropPreview(canvas,face.box);save();}
      used.add(bestGroup.id);await window.monUnivers.addFacePhoto(bestGroup.id,file.id);
     }
     if(!deferredFile)state.done.push(file.id);save();
    }catch(e){errors++;console.warn("Analyse visage",file.name,e);}
    count++;await wait();
   }
   status.textContent=(stopRequested?"Analyse arrêtée. ":"Analyse terminée. ")+count+" photo(s) examinée(s), "+errors+" erreur(s), "+deferred+" visage(s) laissés sans groupe ; "+restored.restored+" référence(s) restaurée(s) temporairement depuis une photo sans ambiguïté. Les propositions doivent être vérifiées.";
   await draw();
  }catch(e){status.textContent="Analyse impossible : "+safeError(e);}
  finally{busy=false;start.disabled=false;stop.disabled=true;reset.disabled=false;allow.disabled=false;}
 });
 stop.addEventListener("click",()=>{stopRequested=true;stop.disabled=true;status.textContent="Arrêt demandé ; fin de la photo en cours…";});
 reset.addEventListener("click",()=>{if(!window.confirm("Effacer les signatures de visages et l’historique de cette session ? Les photos, contacts et collections de Mon Univers ne seront pas supprimés."))return;state={groups:[],done:[]};status.textContent="Signatures biométriques effacées de la mémoire de cette session. Les albums et photos de Mon Univers sont conservés.";});
 loadState();draw().catch(e=>{status.textContent="Chargement des groupes impossible : "+safeError(e);});
}
function mountVisualComparison(root){
 const host=$(root,"#visual-comparison");if(!host||host.dataset.mounted)return;host.dataset.mounted="true";
 const intro=node("p","Analyse locale avec empreinte SHA-256, empreinte perceptuelle, définition, netteté indicative et métadonnées EXIF. Les ressemblances sont des suggestions à vérifier : aucun fichier n’est supprimé automatiquement.");
 const start=node("button","Comparer les photos et leurs versions");start.type="button";start.className="soft-action";const stop=node("button","Arrêter");stop.type="button";stop.className="soft-action";stop.disabled=true;
 const status=node("p","Prêt. Le moteur OpenCV est chargé uniquement au lancement.");status.setAttribute("role","status");const output=node("div");output.className="feature-grid";
 host.replaceChildren(intro,start,stop,status,output);
 let worker=null,seq=0,pending=new Map(),cancelled=false;
 function closeWorker(){worker?.terminate();worker=null;for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error("Analyse arrêtée."));}pending.clear();}
 function call(message,transfers=[]){
  if(!worker){worker=new Worker(new URL("./photo-compare-worker.js",import.meta.url));worker.onmessage=({data})=>{const p=pending.get(data.id);if(!p)return;clearTimeout(p.timer);pending.delete(data.id);data.error?p.reject(Error(data.error)):p.resolve(data.result);};worker.onerror=e=>{status.textContent="Moteur photo indisponible : "+e.message;closeWorker();};}
  return new Promise((resolve,reject)=>{const id=++seq,timer=setTimeout(()=>{pending.delete(id);closeWorker();reject(Error("Le moteur photo ne répond plus. Relancez l’analyse."));},message.type==="init"?120000:120000);pending.set(id,{resolve,reject,timer});worker.postMessage({...message,id},transfers);});
 }
 const hamming=(a,b)=>{let d=0;for(let i=0;i<64;i++)d+=a[i]!==b[i];return d;};
 async function analyse(file){
  if(Number(file.size)>50*1048576)throw Error("Fichier supérieur à 50 Mo.");
  const response=await fetch(file.url);if(!response.ok)throw Error("Téléchargement impossible : HTTP "+response.status);
  const blob=await response.blob();if(blob.size>50*1048576)throw Error("Fichier réel supérieur à 50 Mo.");
  const objectUrl=URL.createObjectURL(blob);
  try{
   const img=new Image();img.src=objectUrl;await img.decode();const width=img.naturalWidth,height=img.naturalHeight;
   if(!width||!height||width*height>32000000)throw Error("Image supérieure à 32 mégapixels ou illisible.");
   const scale=Math.min(1,256/Math.max(width,height)),canvas=document.createElement("canvas");canvas.width=Math.max(3,Math.round(width*scale));canvas.height=Math.max(3,Math.round(height*scale));
   const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);
   const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data.buffer,bytes=await blob.arrayBuffer();
   const computed=await call({type:"analyze",rgba,bytes,width:canvas.width,height:canvas.height},[rgba,bytes]);canvas.width=canvas.height=1;
   return {...file,...computed,width,height,actualSize:blob.size,format:blob.type||"Non indiqué"};
  }finally{URL.revokeObjectURL(objectUrl);}
 }
 async function groupResults(results){
  const used=new Set(),groups=[];
  for(let i=0;i<results.length;i++){if(used.has(i))continue;const base=results[i],group=[base];for(let j=i+1;j<results.length;j++){if(used.has(j))continue;const other=results[j],ratio=Math.abs(base.width/base.height-other.width/other.height)/(base.width/base.height);if(base.hash===other.hash||(ratio<.01&&hamming(base.phash,other.phash)<=4)){group.push(other);used.add(j);}}if(group.length>1)groups.push(group);if(i%25===0){status.textContent="Regroupement visuel : "+(i+1)+" / "+results.length;await wait();}}
  return groups;
 }
 function render(groups){
  output.replaceChildren();
  if(!groups.length){output.append(node("p","Aucun groupe similaire trouvé parmi les photos analysées."));return;}
  const exportCsv=node("button","Exporter le rapport des ressemblances (CSV)");exportCsv.type="button";exportCsv.className="soft-action";
  exportCsv.addEventListener("click",()=>{
   const quote=value=>'"'+String(value??"").replace(/"/g,'""')+'"';
   const rows=[["Groupe","Type","Fichier","Identifiant","Largeur px","Hauteur px","Taille octets","Netteté indicative","Date de prise de vue","Appareil","Empreinte SHA-256","Empreinte perceptuelle"]];
   groups.forEach((group,index)=>{
    const exact=group.every(file=>file.hash===group[0].hash);
    group.forEach(file=>rows.push([index+1,exact?"Copie strictement identique":"Version visuellement proche",file.name,file.id,file.width,file.height,file.actualSize,file.sharpness,file.meta?.DateTimeOriginal||"",[file.meta?.Make,file.meta?.Model].filter(Boolean).join(" "),file.hash,(file.phash||[]).join("")]));
   });
   const csv="\\uFEFF"+rows.map(row=>row.map(quote).join(";")).join("\\r\\n");
   const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
   const link=node("a");link.href=url;link.download="rapport-comparaison-visuelle.csv";document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  });
  output.append(exportCsv);
  groups.forEach((group,index)=>{
   const exact=group.every(f=>f.hash===group[0].hash);
   const sorted=[...group].sort((a,b)=>b.width*b.height-a.width*a.height||b.sharpness-a.sharpness);
   const section=node("section");section.className="feature-card";section.append(node("h3","Groupe "+(index+1)+" · "+(exact?"copies strictement identiques":"versions visuellement proches")),node("p",exact?"Même contenu binaire.":"Ressemblance perceptuelle à vérifier manuellement. Un recadrage ou une retouche peut ne pas être détecté."));
   const grid=node("div");grid.className="feature-grid two-col";
   sorted.forEach((f,i)=>{
    const card=node("article");card.className="feature-card";const img=node("img");img.src=f.url;img.alt=f.name;img.loading="lazy";img.style.cssText="width:100%;height:150px;object-fit:contain;border-radius:12px";
    card.append(img,node("h4",f.name),node("p",f.width+" × "+f.height+" px · "+(f.actualSize/1048576).toFixed(2)+" Mo"),node("p","Netteté indicative : "+f.sharpness.toFixed(1)),node("p","Prise de vue : "+(f.meta?.DateTimeOriginal||"Non indiquée")),node("p","Appareil : "+([f.meta?.Make,f.meta?.Model].filter(Boolean).join(" ")||"Non indiqué")),node("p",i===0?"Définition la plus élevée (proposition)":"À comparer"));
    const open=node("a","Ouvrir l’original");open.href=f.url;open.target="_blank";open.rel="noopener noreferrer";card.append(open);grid.append(card);
   });section.append(grid);output.append(section);
  });
 }
 start.addEventListener("click",async()=>{
  if(start.disabled)return;start.disabled=true;stop.disabled=false;cancelled=false;output.replaceChildren();let files=[],errors=0,results=[];
  try{
   const ready=await(window.monUniversReady||Promise.resolve(false));if(!ready||!window.monUnivers.connected)throw Error("Connexion à Mon Univers requise.");
   files=await getAllImageFiles();
   if(!files.length){status.textContent="Aucune photo indexée dans Mon Univers.";return;}
   let cache={};
   status.textContent="Initialisation du moteur de comparaison…";let workerReady=false;
   for(let i=0;i<files.length;i++){if(cancelled)break;const f=files[i],key=JSON.stringify([f.id,f.storage_path,f.size,f.created_at]);
    status.textContent="Comparaison "+(i+1)+" / "+files.length+" : "+f.name;
    try{const cached=cache[key];if(cached&&/^[a-f0-9]{64}$/.test(cached.hash||"")&&/^[01]{64}$/.test(cached.phash||"")&&Number.isFinite(cached.sharpness)&&cached.width>0&&cached.height>0){results.push({...f,...cached});}
     else{if(!workerReady){await call({type:"init"});workerReady=true;}const computed=await analyse(f);results.push(computed);const {hash,phash,sharpness,meta,metadataStatus,width,height,actualSize,format}=computed;cache[key]={hash,phash,sharpness,meta,metadataStatus,width,height,actualSize,format};}
    }catch(e){errors++;console.warn("Comparaison",f.name,e);}await wait();
   }

   if(!cancelled){const groups=await groupResults(results);render(groups);status.textContent=results.length+" photo(s) analysée(s), "+groups.length+" groupe(s), "+errors+" erreur(s). Aucun fichier supprimé.";}
   else status.textContent="Analyse arrêtée. "+results.length+" résultat(s) partiel(s), aucune suppression.";
  }catch(e){status.textContent="Comparaison impossible : "+safeError(e);}
  finally{start.disabled=false;stop.disabled=true;closeWorker();}
 });
 stop.addEventListener("click",()=>{cancelled=true;closeWorker();stop.disabled=true;status.textContent="Arrêt demandé.";});
}
export function mountAdvancedPhotoTools(root){mountFaceAnalysis(root);mountVisualComparison(root);}

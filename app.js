(() => {
const names={photos:"Mes photos",messages:"Messagerie",collections:"Collections",people:"Personnes & animaux",shared:"Partagés avec moi",documents:"Documents & dossiers",search:"Recherche intuitive",creative:"Atelier créatif",imports:"Importer",settings:"Apparence & réglages"};
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
let toastTimer;
function notify(msg){const t=$("#toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000)}
const icon=(symbol)=>'<span class="feature-icon">'+symbol+'</span>';
const card=(symbol,title,copy,tag="À connecter")=>'<article class="feature-card">'+icon(symbol)+'<div class="feature-card-body"><h3>'+title+'</h3><p>'+copy+'</p></div><span class="feature-tag">'+tag+'</span></article>';
const pages={
collections:{kicker:"VOTRE BIBLIOTHÈQUE VISUELLE",title:"Collections",subtitle:"Créez vos albums et rassemblez vos photos, vidéos et souvenirs.",html:()=>'<section class="collections-workspace"><div class="feature-toolbar"><div><b>Vos collections</b><small>Créez vos albums et classez-y vos contenus importés.</small></div><button class="soft-action" type="button" id="new-collection">＋ Nouvelle collection</button></div><div class="collection-create" id="collection-create" hidden><input id="collection-name" type="text" maxlength="60" placeholder="Nom de la collection"><button class="soft-action" type="button" id="save-collection">Créer la collection</button><button class="soft-action" type="button" id="cancel-collection">Annuler</button></div><div id="collection-list" class="collection-grid"></div><section id="collection-detail" class="collection-detail" hidden></section><p class="feature-footnote">Les collections et leurs associations sont enregistrées dans votre espace central Mon Univers.</p></section>'},
people:{kicker:"CLASSEMENT INTELLIGENT",title:"Personnes & animaux",subtitle:"Retrouvez les catégories détectées et gérez votre carnet de contacts central.",html:()=>'<section class="people-workspace"><div class="feature-toolbar"><div><b>Catégories automatiques</b><small>Les thèmes proposés par l’analyse des photos, sans identification forcée.</small></div></div><div class="feature-toolbar"><button type="button" class="soft-action" id="analyze-uncategorized">Analyser les photos non classées</button></div><div id="classification-list" class="feature-grid two-col"></div><div class="feature-toolbar"><div><b>Mon carnet de contacts</b><small>Contacts personnels centralisés dans Mon Univers.</small></div></div><form id="contact-create-form" class="contact-create-form"><input name="display_name" maxlength="180" required placeholder="Nom du contact"><input name="email" type="email" maxlength="254" placeholder="Adresse e-mail"><input name="phone" type="tel" maxlength="80" placeholder="Téléphone"><button class="soft-action" type="submit">＋ Ajouter le contact</button></form><input id="contact-search" type="search" placeholder="Rechercher un contact"><div id="central-contact-list" class="feature-grid"></div><p class="feature-footnote">Les suggestions de catégories ne sont pas des identifications certaines. Le regroupement des visages est volontairement désactivé tant que les règles de confidentialité et de consentement ne sont pas validées.</p></section>'},
shared:{kicker:"PARTAGE ET AUTORISATIONS",title:"Partagés avec moi",subtitle:"Un point d’accès aux albums, médias et documents partagés avec vous.",html:()=>'<section class="shared-workspace"><div class="feature-grid">'+card("↙","Reçus","Albums, photos, vidéos et documents partagés avec vous.")+card("↗","Envoyés","Éléments que vous avez partagés, avec leurs autorisations.")+card("◈","Accès","Vérification des droits et des liens de partage actifs.")+'</div><p class="feature-footnote">Les partages respecteront les autorisations centrales et ne créeront pas de copie indépendante.</p></section>'},
documents:{kicker:"BIBLIOTHÈQUE DE FICHIERS",title:"Documents & dossiers",subtitle:"Retrouvez, parcourez et téléchargez vos fichiers dans Mon Univers.",html:()=>'<section class="documents-workspace"><div class="feature-toolbar"><div><b>Vos documents</b><small>Les originaux restent dans le stockage privé central.</small></div></div><div class="collection-create"><input id="new-folder-name" type="text" maxlength="120" placeholder="Nom du nouveau dossier"><button class="soft-action" type="button" id="create-folder">＋ Créer un dossier</button><button class="soft-action" type="button" id="folder-up">↑ Dossier parent</button></div><p class="feature-footnote" id="document-path">Racine de Mon Nuage</p><div id="document-list" class="feature-grid"></div></section>'},
search:{kicker:"EXPLORATION INTELLIGENTE",title:"Recherche intuitive",subtitle:"Décrivez simplement le souvenir, le fichier ou la conversation que vous cherchez.",html:()=>'<div class="smart-search"><span>⌕</span><input id="feature-query" type="search" placeholder="Ex. : photos de mon chien à la plage cet été"><button id="feature-search">Rechercher</button></div><div class="search-chips"><span>Personnes</span><span>Animaux</span><span>Lieux</span><span>Dates</span><span>Événements</span><span>Documents</span><span>Conversations</span></div><div class="notice-panel"><b>Recherche prête à être raccordée</b><p>La recherche exploitera les index et métadonnées autorisés de Mon Univers. Aucun résultat fictif ne sera affiché avant le raccordement.</p></div>'},
creative:{kicker:"STUDIO PHOTO",title:"Atelier créatif",subtitle:"Un espace de préparation pour sublimer vos images sans altérer les originaux.",html:()=>'<div class="feature-grid">'+card("◫","Retouches","Recadrage, rotation, lumière, contraste, couleurs et netteté.")+card("✧","Effets","Filtres et effets visuels avec aperçu avant/après.")+card("▦","Compositions","Création de collages, montages et compositions.")+'</div><div class="notice-panel"><b>Retouches non destructives</b><p>Les modifications seront enregistrées comme versions ou dérivés via Mon Univers, sans écraser les originaux.</p></div>'},
imports:{kicker:"RÉCUPÉRATION DE VOS CONTENUS",title:"Importer",subtitle:"Sélectionnez des photos depuis votre appareil pour les afficher dans votre espace.",html:()=>'<section class="local-import"><div class="local-import-top"><div><b>Importer des photos</b><small>Choisissez plusieurs images depuis votre téléphone, tablette ou ordinateur.</small></div><span class="local-badge">Import de test</span></div><div class="import-dropzone"><span class="import-cloud">⇧</span><strong>Ajouter vos contenus</strong><small>Photos, vidéos, musiques, documents et dossiers complets.</small><div class="import-pickers"><button type="button" class="soft-action" id="pick-files">Choisir des fichiers</button><button type="button" class="soft-action" id="pick-folder">Choisir un dossier</button></div><small>Vous pouvez sélectionner plusieurs fichiers en une seule fois.</small></div><input id="photo-file-input" type="file" accept="*/*" multiple hidden><input id="folder-file-input" type="file" multiple webkitdirectory directory hidden><div class="import-summary" id="import-summary" aria-live="polite">Aucune photo importée</div><div class="import-preview-grid" id="import-preview-grid"></div><div class="import-local-note"><b>Enregistrement sécurisé</b><p>Les originaux importés sont enregistrés dans Mon Univers et la bibliothèque est rechargée depuis votre espace à chaque ouverture.</p></div></section><div class="feature-grid import-sources">'+card("▧","Google Photos","Import via export officiel ou intégration autorisée.")+card("☁","Photos iCloud","Récupération selon les possibilités Apple et les exports disponibles.")+card("◌","WhatsApp & Messenger","Archives et médias via les outils d’export officiels.")+card("✉","Messages & iMessage","Pièces jointes et archives selon les possibilités du système.")+'</div><div class="notice-panel"><b>Migration avec suivi</b><p>Préserver les originaux, classer par date et contact, détecter les doublons et suivre précisément les éléments importés. Certaines données nécessitent un export manuel officiel.</p></div>'},
settings:{kicker:"VOTRE INTERFACE",title:"Apparence & réglages",subtitle:"Ajustez l’ambiance visuelle de votre espace. Le choix reste temporaire dans ce prototype.",html:()=>'<div class="settings-panel"><div class="settings-title"><b>Choisir une ambiance</b><small>Couleurs douces, luminosité et profondeur</small></div><div class="theme-options"><button class="theme-choice selected" data-theme="sky"><i class="swatch sky"></i><b>Bleu pastel</b><small>Clair et lumineux</small></button><button class="theme-choice" data-theme="lagoon"><i class="swatch lagoon"></i><b>Lagune</b><small>Bleu et turquoise</small></button><button class="theme-choice" data-theme="lilac"><i class="swatch lilac"></i><b>Lavande</b><small>Pastel et doux</small></button><button class="theme-choice" data-theme="pearl"><i class="swatch pearl"></i><b>Perle</b><small>Neutre et lumineux</small></button><button class="theme-choice" data-theme="rose"><i class="swatch rose"></i><b>Rosé</b><small>Chaleureux et léger</small></button><button class="theme-choice" data-theme="mint"><i class="swatch mint"></i><b>Sauge</b><small>Naturel et frais</small></button></div><div class="settings-bottom"><span>Effets translucides, halos lumineux et animations douces activés dans le prototype.</span><button id="theme-reset" class="soft-action">Réinitialiser</button></div></div>'}
};
const themes={sky:["#eaf4fb","#f6faff","#edf5fb","#7eafd5"],lagoon:["#e3f5f7","#f7fcfd","#eaf7f8","#72b8c5"],lilac:["#eeeafa","#fbfaff","#f3effb","#a99bd1"],pearl:["#f0f3f5","#fcfdfe","#f4f6f8","#9aafc1"],rose:["#faeeee","#fffafa","#f9f0f2","#d49eae"],mint:["#eaf4ef","#fbfdfb","#eff6f1","#88b8a0"]};
function applyTheme(name){const v=themes[name]||themes.sky;document.documentElement.style.setProperty("--page-glow",v[0]);document.documentElement.style.setProperty("--page-base",v[1]);document.documentElement.style.setProperty("--page-mid",v[2]);document.documentElement.style.setProperty("--accent",v[3]);$$(".theme-choice").forEach(b=>b.classList.toggle("selected",b.dataset.theme===name))}
let importedPhotos=[];
let collections=[];

let activeCollectionId=null;
let nextPhotoId=1;
function escapePhotoName(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function photoSize(bytes){if(bytes<1024)return bytes+" o";if(bytes<1048576)return (bytes/1024).toFixed(0)+" Ko";return (bytes/1048576).toFixed(1)+" Mo"}
function mediaKind(file){if(file.type.startsWith("image/"))return "photo";if(file.type.startsWith("video/"))return "video";if(file.type.startsWith("audio/"))return "music";return "file"}
function mediaVisual(item){const n=escapePhotoName(item.file.name),u=item.url;if(item.kind==="photo")return '<img src="'+u+'" alt="'+n+'">';if(item.kind==="video")return '<video src="'+u+'" controls preload="metadata"></video>';if(item.kind==="music")return '<div class="import-file-icon">♫</div>';return '<div class="import-file-icon">▤</div>'}
async function hydrateCentralLibrary(){
 const ready=await (window.monUniversReady||Promise.resolve(false));
 if(!ready||!window.monUnivers?.connected)return;
 try{
  const [files,albums,classifications]=await Promise.all([window.monUnivers.listFiles(),window.monUnivers.listCollections(),window.monUnivers.listClassifications()]);
  collections=albums||[];
  importedPhotos=(files||[]).map((f,index)=>{
   const kindMap={image:"photo",video:"video",audio:"music",document:"file"};
   const kind=kindMap[f.type]||"file",labels={photo:"Photo",video:"Vidéo",music:"Musique",file:"Fichier"};
   const albumIds=collections.filter(c=>(c.fileIds||[]).includes(f.id)).map(c=>c.id);
   return{id:index+1,centralId:f.id,storagePath:f.storage_path,folder:f.folder||"",file:{name:f.name,size:f.size||0,lastModified:f.capture_date?new Date(f.capture_date).getTime():(f.modified_at?new Date(f.modified_at).getTime():(f.created_at?new Date(f.created_at).getTime():0)),webkitRelativePath:""},captureDate:f.capture_date||null,url:f.url,favorite:!!f.is_favorite,kind,kindLabel:labels[kind],collectionIds:albumIds,createdAt:f.created_at?new Date(f.created_at).getTime():0,autoCategories:[...(Array.isArray(f.tags)?f.tags:[]),...(classifications||[]).filter(c=>(c.fileIds||[]).includes(f.id)).map(c=>c.name)]};
  });
  nextPhotoId=importedPhotos.length+1;
  renderImportedLibrary();renderCollections();renderImportPreview();
  if($("#generic")?.classList.contains("active")){const heading=$("#generic-title")?.textContent||"";if(heading.startsWith("Documents"))renderDocuments();if(heading.startsWith("Personnes"))renderPeopleCategories();}
  announceLibraryReady(importedPhotos.length);
 }catch(error){console.error("Chargement de la bibliothèque centrale impossible",error);notify("La bibliothèque centrale n'a pas pu être rechargée : "+(error.message||error))}
}
function announceLibraryReady(count){const status=document.querySelector("#central-status");if(status&&window.monUnivers?.connected)status.textContent="Connecté à Mon Univers · "+count+" contenu(s) chargé(s).";}
function renderCollections(){
 const list=$("#collection-list"),detail=$("#collection-detail");if(!list||!detail)return;
 list.innerHTML=collections.length?collections.map(c=>{const count=importedPhotos.filter(p=>(p.collectionIds||[]).includes(c.id)).length;return '<button type="button" class="collection-card" data-open-collection="'+c.id+'"><span class="collection-card-art">▧</span><span class="collection-card-copy"><b>'+escapePhotoName(c.name)+'</b><small>'+count+' élément(s)</small></span><span class="collection-card-arrow">↗</span></button>'}).join(""):'<div class="collection-empty"><span>▧</span><b>Vos collections apparaîtront ici</b><p>Créez votre premier album, puis ajoutez-y vos photos et autres contenus.</p></div>';
 const active=collections.find(c=>String(c.id)===String(activeCollectionId));if(!active){detail.hidden=true;detail.innerHTML="";return}
 detail.hidden=false;const items=importedPhotos.filter(p=>(p.collectionIds||[]).includes(active.id));
 detail.innerHTML='<div class="collection-detail-head"><div><b>'+escapePhotoName(active.name)+'</b><small>'+items.length+' élément(s) dans cette collection</small></div><button type="button" class="soft-action" data-close-collection>Fermer</button></div><div class="collection-add-panel"><b>Ajouter des contenus</b><small>Sélectionnez les éléments importés à réunir dans cet album.</small>'+(importedPhotos.length?'<div class="collection-add-list">'+importedPhotos.filter(p=>!(p.collectionIds||[]).includes(active.id)).map(p=>'<label><input type="checkbox" data-collection-pick="'+p.id+'"><span>'+escapePhotoName(p.file.name)+'</span><small>'+p.kindLabel+' · '+photoSize(p.file.size)+'</small></label>').join("")+'</div><button type="button" class="soft-action" data-add-selected-collection>Ajouter la sélection</button>':'<p>Aucun contenu importé pour le moment. Importez des photos ou fichiers pour les retrouver ici.</p>')+'</div>'+(items.length?'<div class="local-gallery-grid">'+items.map(p=>'<article class="local-gallery-item">'+mediaVisual(p)+'<div><b>'+escapePhotoName(p.file.name)+'</b><small>'+p.kindLabel+' · '+photoSize(p.file.size)+'</small><button type="button" class="soft-action" data-remove-from-collection="'+p.id+'">Retirer de la collection</button></div></article>').join("")+'</div>':'<p class="collection-empty-note">Cette collection est vide. Choisissez des contenus ci-dessus pour la remplir.</p>');
}
async function renderPeopleCategories(){
 const groupsRoot=$("#classification-list"),contactsRoot=$("#central-contact-list");
 if(!groupsRoot||!contactsRoot)return;
 try{
  const ready=await(window.monUniversReady||Promise.resolve(false));
  if(!ready||!window.monUnivers?.connected){groupsRoot.textContent="Connexion à Mon Univers requise.";contactsRoot.textContent="Le carnet central sera disponible après connexion.";return;}
  const [groups,contacts]=await Promise.all([window.monUnivers.listClassifications(),window.monUnivers.listContacts($("#contact-search")?.value||"")]);
  groupsRoot.replaceChildren();
  if(!groups.length){const empty=document.createElement("div");empty.className="notice-panel";empty.textContent="Aucune catégorie automatique enregistrée pour le moment. Les photos sont analysées à l'import ; seules les catégories dépassant le seuil de confiance sont proposées.";groupsRoot.append(empty);}
  for(const group of groups){const card=document.createElement("article");card.className="feature-card";const title=document.createElement("h3");title.textContent=group.name;const desc=document.createElement("p");desc.textContent=(group.fileIds||[]).length+" photo(s) associée(s) · catégorie suggérée automatiquement";card.append(title,desc);groupsRoot.append(card);}
  contactsRoot.replaceChildren();
  if(!contacts.length){const empty=document.createElement("div");empty.className="notice-panel";empty.textContent="Aucun contact pour le moment. Ajoutez vos premiers contacts ci-dessus.";contactsRoot.append(empty);}
  for(const contact of contacts){const card=document.createElement("article");card.className="feature-card";const title=document.createElement("h3");title.textContent=contact.display_name;const details=document.createElement("p");details.textContent=[contact.email,contact.phone,contact.company].filter(Boolean).join(" · ")||"Fiche contact";const archive=document.createElement("button");archive.type="button";archive.className="soft-action";archive.textContent="Archiver";archive.dataset.archiveContact=contact.id;card.append(title,details,archive);contactsRoot.append(card);}
 }catch(error){groupsRoot.textContent="Chargement impossible : "+(error.message||error);contactsRoot.textContent="Le carnet central est indisponible pour le moment.";}
 const analyzeButton=$("#analyze-uncategorized");
 if(analyzeButton&&!analyzeButton.dataset.bound){analyzeButton.dataset.bound="true";analyzeButton.addEventListener("click",async event=>{
  const button=event.currentTarget,queue=importedPhotos.filter(photo=>photo.kind==="photo"&&photo.centralId&&!(photo.autoCategories||[]).length).slice(0,100);
  if(!queue.length){notify("Aucune photo non classée à analyser.");return;}
  button.disabled=true;let done=0,classified=0,failed=0;
  try{
   for(const photo of queue){
    button.textContent="Analyse "+(done+1)+"/"+queue.length+"…";
    try{const result=await window.monUnivers.analyzeStoredFile({id:photo.centralId,url:photo.url,name:photo.file.name,lastModified:photo.file.lastModified});photo.autoCategories=result.categories||[];if(result.classified)classified++;}
    catch(error){failed++;console.warn("Analyse photo impossible",photo.file.name,error);}
    done++;
   }
   renderImportedLibrary();notify(done+" photo(s) analysée(s), "+classified+" avec catégories proposées"+(failed?" · "+failed+" échec(s)":"")+".");await renderPeopleCategories();
  }finally{button.disabled=false;button.textContent="Analyser les photos non classées";}
 });}
 const form=$("#contact-create-form");
 if(form&&!form.dataset.bound){form.dataset.bound="true";form.addEventListener("submit",async event=>{event.preventDefault();const data=new FormData(form);const display_name=String(data.get("display_name")||"").trim();if(!display_name)return;const button=form.querySelector('button[type="submit"]');button.disabled=true;try{await window.monUnivers.createContact({display_name,email:String(data.get("email")||"").trim()||null,phone:String(data.get("phone")||"").trim()||null,source_app:"mon-nuage"});form.reset();notify("Contact enregistré dans Mon Univers.");await renderPeopleCategories();}catch(error){notify("Création du contact impossible : "+(error.message||error));}finally{button.disabled=false;}});}
 const contactSearch=$("#contact-search");if(contactSearch&&!contactSearch.dataset.bound){contactSearch.dataset.bound="true";contactSearch.addEventListener("input",()=>{clearTimeout(window.__monNuageContactSearch);window.__monNuageContactSearch=setTimeout(()=>renderPeopleCategories(),250);});}
 contactsRoot.querySelectorAll("[data-archive-contact]").forEach(button=>button.addEventListener("click",async()=>{button.disabled=true;try{await window.monUnivers.archiveContact(button.dataset.archiveContact);notify("Contact archivé.");await renderPeopleCategories();}catch(error){notify("Archivage impossible : "+(error.message||error));button.disabled=false;}}));
}

function renderImportPreview(){
 const grid=$("#import-preview-grid"),summary=$("#import-summary");if(!grid||!summary)return;
 const total=importedPhotos.reduce((n,p)=>n+p.file.size,0),counts={photo:0,video:0,music:0,file:0};importedPhotos.forEach(p=>counts[p.kind]++);
 summary.textContent=importedPhotos.length?importedPhotos.length+" élément(s) · "+counts.photo+" photo(s) · "+counts.video+" vidéo(s) · "+counts.music+" musique(s) · "+counts.file+" fichier(s) · "+photoSize(total):"Aucun contenu importé";
 grid.innerHTML=importedPhotos.map(p=>'<article class="import-thumb">'+mediaVisual(p)+'<div><b title="'+escapePhotoName(p.file.name)+'">'+escapePhotoName(p.file.name)+'</b><small>'+p.kindLabel+' · '+photoSize(p.file.size)+(p.file.webkitRelativePath?' · '+escapePhotoName(p.file.webkitRelativePath.split('/').slice(0,-1).join('/')):'')+'</small></div><button type="button" data-remove-import="'+p.id+'" aria-label="Masquer de cet aperçu">×</button></article>').join("");
}
function renderImportedLibrary(){
 const root=$("#library-empty");if(!root)return;
 let list=importedPhotos.slice();
 if(libraryFilter==="favorites")list=list.filter(p=>p.favorite);
 if(libraryFilter==="photos")list=list.filter(p=>p.kind==="photo");
 if(libraryFilter==="videos")list=list.filter(p=>p.kind==="video");
 if(libraryFilter==="music")list=list.filter(p=>p.kind==="music");
 if(libraryFilter==="files")list=list.filter(p=>p.kind==="file");
 if(librarySort==="name")list.sort((a,b)=>a.file.name.localeCompare(b.file.name));
 if(librarySort==="old")list.sort((a,b)=>(a.file.lastModified||a.createdAt||0)-(b.file.lastModified||b.createdAt||0));
 if(librarySort==="recent")list.sort((a,b)=>(b.file.lastModified||b.createdAt||0)-(a.file.lastModified||a.createdAt||0));
 if(!list.length){const labels={videos:"vidéo",music:"musique",files:"fichier",photos:"photo"};root.innerHTML='<div class="library-empty-art"><span>▧</span><i>✧</i></div><b>'+(libraryFilter==="all"?"Votre médiathèque apparaîtra ici":"Aucun "+(labels[libraryFilter]||"contenu")+" importé")+'</b><p>'+(libraryFilter==="all"?"Importez vos contenus pour les retrouver ici.":"Les éléments de cette catégorie apparaîtront ici après import.")+'</p><button class="soft-action" data-go="imports">Importer des contenus <span>↗</span></button>';return}
 root.innerHTML='<div class="local-gallery-grid '+(libraryView==="list"?"is-list":"")+'">'+list.map(p=>'<article class="local-gallery-item">'+mediaVisual(p)+'<div><b>'+escapePhotoName(p.file.name)+'</b><small>'+p.kindLabel+' · '+photoSize(p.file.size)+' · '+(p.kind==="photo"?"Espace Photos · analyse visuelle à connecter à Mon Univers":p.kind==="video"?"Espace Vidéos":p.kind==="music"?"Espace Musiques":"Espace Documents") +'</small><button class="soft-action" type="button" data-favorite-import="'+p.id+'">'+(p.favorite?"♥ Favori":"♡ Ajouter aux favoris")+'</button>'+(collections.length?'<select aria-label="Ajouter à une collection" data-collection-assign="'+p.id+'"><option value="">＋ Ajouter à une collection</option>'+collections.map(c=>'<option value="'+c.id+'" '+((p.collectionIds||[]).includes(c.id)?"selected":"")+'>'+escapePhotoName(c.name)+'</option>').join("")+'</select>':'')+'</div></article>').join("")+'</div>';
}
async function addSelectedFiles(fileList){
 const files=Array.from(fileList||[]);let added=0,skipped=0,failed=0;
 const connected=await (window.monUniversReady||Promise.resolve(false));
 if(!connected||!window.monUnivers?.connected){notify("Ouvre Mon Nuage depuis Mon Univers pour importer dans ton espace sécurisé. Aucun fichier ne sera conservé uniquement dans cette interface.");return}
 for(const file of files){
  if(importedPhotos.some(p=>p.file.name===file.name&&p.file.size===file.size&&p.file.lastModified===file.lastModified)){skipped++;continue}
  try{const saved=await window.monUnivers.importFile(file);if(saved.duplicate){skipped++;notify(saved.analysisNote);continue}const kind=mediaKind(file),labels={photo:"Photo",video:"Vidéo",music:"Musique",file:"Fichier"};
   importedPhotos.push({id:nextPhotoId++,centralId:saved.id,storagePath:saved.path,folder:(file.webkitRelativePath||"").split("/").slice(0,-1).join("/"),file:{name:file.name,size:file.size,lastModified:saved.captureDate?new Date(saved.captureDate).getTime():(file.lastModified||Date.now()),webkitRelativePath:file.webkitRelativePath||""},captureDate:saved.captureDate||null,url:saved.url,favorite:false,kind,kindLabel:labels[kind],autoCategories:saved.categories,analysisNote:saved.analysisNote});
   added++;renderImportPreview();renderImportedLibrary();notify(saved.analysisNote);
  }catch(error){failed++;notify("Import de "+file.name+" impossible : "+(error.message||error))}
 }
 renderImportPreview();renderImportedLibrary();
 if(added||failed)notify(added+" fichier(s) confirmé(s) dans Mon Univers · "+failed+" échec(s) · "+skipped+" doublon(s) ignoré(s).");
}
document.addEventListener("change",e=>{
 if(e.target.id==="photo-file-input"||e.target.id==="folder-file-input"){addSelectedFiles(e.target.files);e.target.value="";return}
 if(e.target.id==="library-sort"){librarySort=e.target.value;renderImportedLibrary()}
});
document.addEventListener("change",e=>{
 const move=e.target.closest("[data-move-file]");if(!move)return;
 const source=decodeURIComponent(move.dataset.moveFile),destination=decodeURIComponent(move.value);move.disabled=true;
 (async()=>{try{await window.monUnivers.moveFile(source,destination);notify("Fichier déplacé et catalogue central mis à jour.");await renderDocuments()}catch(error){notify("Déplacement impossible : "+(error.message||error));move.disabled=false}})();
});
document.addEventListener("click",e=>{
 if(e.target.closest("#create-folder")){const field=$("#new-folder-name"),name=field.value.trim();if(!name){notify("Indiquez un nom de dossier.");field.focus();return}(async()=>{try{await window.monUnivers.createFolder(name,currentDocumentFolder);field.value="";notify("Dossier créé dans Mon Univers.");await renderDocuments()}catch(error){notify("Création du dossier impossible : "+(error.message||error))}})();return}
 const openFolder=e.target.closest("[data-open-folder]");if(openFolder){const name=decodeURIComponent(openFolder.dataset.openFolder);currentDocumentFolder=[currentDocumentFolder,name].filter(Boolean).join("/");renderDocuments();return}
 if(e.target.closest("#folder-up")){currentDocumentFolder=currentDocumentFolder.split("/").slice(0,-1).join("/");renderDocuments();return}
 const download=e.target.closest("[data-download-path]");if(download){(async()=>{try{const result=await window.monUnivers.downloadFile(decodeURIComponent(download.dataset.downloadPath));const link=document.createElement("a");link.href=result.signedUrl;link.target="_blank";link.rel="noopener";link.click()}catch(error){notify("Téléchargement impossible : "+(error.message||error))}})();return}
});
document.addEventListener("click",e=>{
 if(e.target.closest("#pick-files")){$("#photo-file-input")?.click();return}
 if(e.target.closest("#pick-folder")){$("#folder-file-input")?.click();return}
 if(e.target.closest("#new-collection")){$("#collection-create").hidden=false;$("#collection-name").focus();return}
 if(e.target.closest("#cancel-collection")){$("#collection-create").hidden=true;$("#collection-name").value="";return}
 if(e.target.closest("#save-collection")){const field=$("#collection-name"),name=field.value.trim();if(!name){notify("Donnez un nom à votre collection.");field.focus();return}(async()=>{try{const created=await window.monUnivers.createCollection(name);collections.push(created);field.value="";$("#collection-create").hidden=true;renderCollections();renderImportedLibrary();notify("Collection enregistrée dans Mon Univers.")}catch(error){notify("Création impossible : "+(error.message||error))}})();return}
 const open=e.target.closest("[data-open-collection]");if(open){activeCollectionId=open.dataset.openCollection;renderCollections();return}
 if(e.target.closest("[data-close-collection]")){activeCollectionId=null;renderCollections();return}
 if(e.target.closest("[data-add-selected-collection]")){const active=collections.find(c=>String(c.id)===String(activeCollectionId));if(active){const chosen=$$("[data-collection-pick]:checked");let added=0;(async()=>{for(const box of chosen){const item=importedPhotos.find(p=>String(p.id)===String(box.dataset.collectionPick));if(item&&item.centralId){try{await window.monUnivers.setCollectionItem(active.id,item.centralId,true);item.collectionIds=item.collectionIds||[];if(!item.collectionIds.includes(active.id)){item.collectionIds.push(active.id);added++}}catch(error){notify("Association impossible : "+(error.message||error))}}}renderCollections();renderImportedLibrary();notify(added?added+" contenu(s) enregistré(s) dans la collection.":"Sélectionnez au moins un contenu à ajouter.")})();}return}
 const removeFrom=e.target.closest("[data-remove-from-collection]");if(removeFrom){const item=importedPhotos.find(p=>String(p.id)===String(removeFrom.dataset.removeFromCollection));if(item&&item.centralId){(async()=>{try{await window.monUnivers.setCollectionItem(activeCollectionId,item.centralId,false);item.collectionIds=(item.collectionIds||[]).filter(id=>String(id)!==String(activeCollectionId));renderCollections();renderImportedLibrary();notify("Contenu retiré de la collection.")}catch(error){notify("Retrait impossible : "+(error.message||error))}})()}return}
});
document.addEventListener("change",e=>{const select=e.target.closest("[data-collection-assign]");if(select){const item=importedPhotos.find(p=>String(p.id)===String(select.dataset.collectionAssign)),id=select.value;if(item&&id&&item.centralId){(async()=>{try{await window.monUnivers.setCollectionItem(id,item.centralId,true);item.collectionIds=item.collectionIds||[];if(!item.collectionIds.includes(id))item.collectionIds.push(id);renderCollections();notify("Contenu ajouté à la collection.")}catch(error){notify("Association impossible : "+(error.message||error))}})()}}});
document.addEventListener("click",e=>{
 const remove=e.target.closest("[data-remove-import]");
 if(remove){const idx=importedPhotos.findIndex(p=>p.id===Number(remove.dataset.removeImport));if(idx>=0){URL.revokeObjectURL(importedPhotos[idx].url);importedPhotos.splice(idx,1)}renderImportPreview();renderImportedLibrary();return}
 const favorite=e.target.closest("[data-favorite-import]");
 if(favorite){const item=importedPhotos.find(p=>String(p.id)===String(favorite.dataset.favoriteImport));if(item&&item.centralId){const next=!item.favorite;(async()=>{try{await window.monUnivers.setFavorite(item.centralId,next);item.favorite=next;renderImportedLibrary();notify(next?"Ajouté aux favoris.":"Retiré des favoris.")}catch(error){notify("Modification du favori impossible : "+(error.message||error))}})()}return}
});
let currentDocumentFolder="";
async function renderDocuments(){
 const root=$("#document-list");if(!root)return;
 try{
  const ready=await (window.monUniversReady||Promise.resolve(false));
  if(!ready||!window.monUnivers?.connected){root.innerHTML='<div class="notice-panel"><b>Connexion à Mon Univers requise</b><p>Ouvrez Mon Nuage depuis votre espace central pour consulter les dossiers privés.</p></div>';return;}
  const data=await window.monUnivers.listStorage(currentDocumentFolder);
  const path=$("#document-path");if(path)path.textContent=currentDocumentFolder||"Racine de Mon Nuage";
  const folders=(data.folders||[]).map(folder=>'<button type="button" class="feature-card" data-open-folder="'+encodeURIComponent(folder.name)+'"><span class="feature-icon">▱</span><div class="feature-card-body"><h3>'+escapePhotoName(folder.name)+'</h3><p>Ouvrir ce dossier</p></div><span class="feature-tag">Dossier</span></button>').join("");
  const moveTargets=[{path:"",label:"Racine"} ,...(data.folders||[]).map(folder=>({path:[currentDocumentFolder,folder.name].filter(Boolean).join("/"),label:folder.name}))];const files=(data.files||[]).map(file=>'<article class="feature-card"><span class="feature-icon">▤</span><div class="feature-card-body"><h3>'+escapePhotoName(file.name)+'</h3><p>'+(file.metadata?.size?photoSize(Number(file.metadata.size)):"Fichier")+'</p><label>Déplacer vers <select data-move-file="'+encodeURIComponent(file.path)+'">'+moveTargets.filter(target=>target.path!==currentDocumentFolder).map(target=>'<option value="'+encodeURIComponent(target.path)+'">'+escapePhotoName(target.label)+'</option>').join("")+'</select></label></div><button type="button" class="soft-action" data-download-path="'+encodeURIComponent(file.path)+'">Télécharger</button></article>').join("");
  root.innerHTML=folders+files||'<div class="collection-empty"><span>▤</span><b>Ce dossier est vide</b><p>Importez un fichier ou créez un sous-dossier pour commencer.</p></div>';
 }catch(error){root.innerHTML='<div class="notice-panel"><b>Impossible de charger ce dossier</b><p>'+escapePhotoName(error.message||String(error))+'</p></div>';}
}

function renderPage(name){
 const p=pages[name],root=$("#generic-content");
 if(!p||!root){if(root)root.innerHTML='<div class="notice-panel"><b>Rubrique indisponible</b><p>Cette page ne possède pas de contenu valide.</p></div>';return}
 try{
  $("#generic-title").innerHTML=p.title+'<span>.</span>';
  $("#generic-subtitle").textContent=p.subtitle;
  root.innerHTML='<div class="feature-eyebrow">'+p.kicker+'</div>'+p.html();
  if(name==="collections")renderCollections();
  if(name==="documents")renderDocuments();
  if(name==="people")renderPeopleCategories();
  if(name==="search"){$("#feature-search")?.addEventListener("click",()=>{const q=$("#feature-query").value.trim().toLocaleLowerCase();if(!q){notify("Décrivez le contenu à rechercher.");return}const hits=importedPhotos.filter(p=>(p.file.name+" "+(p.file.webkitRelativePath||"")+" "+(p.autoCategories||[]).join(" ")).toLocaleLowerCase().includes(q));if(hits.length){show("photos");notify(hits.length+" résultat(s) trouvé(s) dans les noms de fichiers.")}else notify("Aucun nom de fichier correspondant. La recherche par contenu (personnes, animaux, lieux) sera active après le raccordement de l’analyse intelligente Mon Univers.")})}
  $$("[data-not-ready]").forEach(b=>b.addEventListener("click",()=>notify(b.dataset.notReady)));
  $$(".theme-choice").forEach(b=>b.addEventListener("click",()=>{applyTheme(b.dataset.theme);notify("Ambiance appliquée à cet aperçu.")}));
  $("#theme-reset")?.addEventListener("click",()=>{applyTheme("sky");notify("Ambiance bleu pastel réinitialisée.")});
  $("#feature-search")?.addEventListener("click",()=>notify($("#feature-query")?.value.trim()?"La recherche sera exécutée après le raccordement à Mon Univers.":"Décrivez le contenu que vous recherchez."));
  $("#feature-query")?.addEventListener("keydown",e=>{if(e.key==="Enter")$("#feature-search")?.click()});
 }catch(error){console.error("Erreur d’affichage de la rubrique "+name,error);root.innerHTML='<div class="notice-panel"><b>Impossible de charger cette rubrique</b><p>Une erreur d’affichage a été interceptée. La navigation reste disponible.</p></div>'}
}
function show(name){
 if(!names[name])return;
 $$(".view").forEach(v=>v.classList.remove("active"));
 $$(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
 $$(".mobile-dock button").forEach(b=>b.classList.toggle("dock-active",b.dataset.view===name));
 if(name==="photos"||name==="messages")$("#"+name)?.classList.add("active");
 else{$("#generic")?.classList.add("active");renderPage(name);if(name==="imports")renderImportPreview()}
 if(name==="photos")renderImportedLibrary();
 $("#crumb").textContent=names[name];
 window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{const target=e.target.closest("[data-view],[data-go]");if(!target)return;const name=target.dataset.view||target.dataset.go;if(name&&names[name]){e.preventDefault();show(name)}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-connect]");if(b)notify("Le raccordement sécurisé à Mon Univers reste à configurer. Aucune donnée n'est enregistrée ici.")});

const profileToggle=$("#profile-toggle"),profileMenu=$("#profile-menu"),menuScrim=$("#menu-scrim");
function closeProfile(){profileMenu.hidden=true;menuScrim.hidden=true;profileToggle.setAttribute("aria-expanded","false")}
profileToggle.addEventListener("click",()=>{const opening=profileMenu.hidden;profileMenu.hidden=!opening;menuScrim.hidden=!opening;profileToggle.setAttribute("aria-expanded",String(opening))});
menuScrim.addEventListener("click",closeProfile);
$$("[data-profile-go]").forEach(b=>b.addEventListener("click",()=>{closeProfile();show(b.dataset.profileGo)}));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeProfile()});
document.addEventListener("click",e=>{if(!profileMenu.hidden&&!profileMenu.contains(e.target)&&!profileToggle.contains(e.target))closeProfile()});


let libraryFilter="all",libraryView="grid",librarySort="recent";
$$("[data-library-filter]").forEach(b=>b.addEventListener("click",()=>{libraryFilter=b.dataset.libraryFilter;$$("[data-library-filter]").forEach(x=>x.classList.toggle("active",x===b));const labels={all:"Tous les médias",photos:"Vos photos",videos:"Vos vidéos",favorites:"Vos favoris"};renderImportedLibrary();notify("Filtre « "+b.textContent+" » appliqué.")}));
$$("[data-library-view]").forEach(b=>b.addEventListener("click",()=>{libraryView=b.dataset.libraryView;$$("[data-library-view]").forEach(x=>x.classList.toggle("active",x===b));$("#library-empty").classList.toggle("list-mode",libraryView==="list");renderImportedLibrary();notify(libraryView==="grid"?"Affichage en grille sélectionné.":"Affichage en liste sélectionné.")}));
$("#library-sort").addEventListener("change",e=>{librarySort=e.target.value;renderImportedLibrary();notify("Tri appliqué : "+e.target.options[e.target.selectedIndex].text)});

$("#search-open").addEventListener("click",()=>{show("search");$("#feature-query")?.focus()});
$("#search-go").addEventListener("click",()=>{show("search");const q=$("#query").value.trim();if(q)$("#feature-query").value=q;$("#feature-query")?.focus()});
$("#query").addEventListener("keydown",e=>{if(e.key==="Enter")$("#search-go").click()});
window.addEventListener("mon-univers-ready",hydrateCentralLibrary);
hydrateCentralLibrary();
})();
(() => {
const names={contacts:"Contacts",phone:"Téléphone",photos:"Photo",messages:"Messages",collections:"Collections",people:"Personnes & animaux",shared:"Partagés avec moi",documents:"Documents & dossiers",search:"Recherche intuitive",creative:"Atelier créatif",imports:"Importer",settings:"Apparence & réglages"};
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
let toastTimer;
function notify(msg){const t=$("#toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000)}
const icon=(symbol)=>'<span class="feature-icon">'+symbol+'</span>';
const card=(symbol,title,copy,tag="À connecter")=>'<article class="feature-card">'+icon(symbol)+'<div class="feature-card-body"><h3>'+title+'</h3><p>'+copy+'</p></div><span class="feature-tag">'+tag+'</span></article>';
const pages={
contacts:{kicker:"CARNET CENTRAL",title:"Contacts",subtitle:"Votre carnet central, organisé et réutilisable dans tous vos échanges.",html:()=>'<section class="contacts-workspace"><form id="central-contact-create-form" class="contact-create-form"><input name="display_name" maxlength="180" required placeholder="Nom du contact *"><input name="email" type="email" maxlength="254" placeholder="Adresse courriel"><input name="phone" type="tel" maxlength="80" placeholder="Numéro de téléphone"><input name="company" maxlength="180" placeholder="Entreprise"><textarea name="notes" maxlength="20000" placeholder="Notes personnelles"></textarea><button class="soft-action" type="submit">＋ Ajouter le contact</button></form><div class="feature-toolbar"><div><b>Importer vos contacts</b><small>Importez un carnet au format vCard (.vcf) si vos contacts ne sont pas encore enregistrés.</small></div><button class="soft-action" type="button" id="contacts-import-open">Importer un carnet (.vcf)</button><input id="contacts-vcf-file" type="file" accept=".vcf,text/vcard,text/x-vcard" hidden></div><input id="contacts-search" type="search" placeholder="Rechercher un contact"><div id="contacts-list" class="feature-grid"></div><section id="contact-detail" class="contact-detail" hidden></section><p class="feature-footnote">Les fiches et les historiques sont conservés dans le carnet central de Mon Univers.</p></section>'},
phone:{kicker:"ESPACE TÉLÉPHONE",title:"Téléphone",subtitle:"Votre carnet central et vos appels, reliés à Mon Univers.",html:()=>'<section class="phone-workspace"><div class="feature-toolbar"><div><b>Votre carnet de contacts</b><small>Les coordonnées sont chargées depuis votre compte central Mon Univers.</small></div></div><input id="phone-contact-search" type="search" placeholder="Rechercher un nom ou un numéro"><div id="phone-contact-list" class="feature-grid"></div><div class="feature-toolbar"><div><b>Historique des appels</b><small>Événements téléphoniques déjà enregistrés dans votre espace central.</small></div></div><div id="phone-call-history" class="feature-grid"></div><p class="feature-footnote">Les boutons Appeler ouvrent le composeur du téléphone. Mon Nuage ne lit pas les journaux privés de votre opérateur.</p></section>'},
collections:{kicker:"VOTRE BIBLIOTHÈQUE VISUELLE",title:"Collections",subtitle:"Créez vos albums et rassemblez vos photos, vidéos et souvenirs.",html:()=>'<section class="collections-workspace"><div class="feature-toolbar"><div><b>Vos collections</b><small>Créez vos albums et classez-y vos contenus importés.</small></div><button class="soft-action" type="button" id="new-collection">＋ Nouvelle collection</button></div><div class="collection-create" id="collection-create" hidden><input id="collection-name" type="text" maxlength="60" placeholder="Nom de la collection"><button class="soft-action" type="button" id="save-collection">Créer la collection</button><button class="soft-action" type="button" id="cancel-collection">Annuler</button></div><div id="collection-list" class="collection-grid"></div><section id="collection-detail" class="collection-detail" hidden></section><p class="feature-footnote">Les collections et leurs associations sont enregistrées dans votre espace central Mon Univers.</p></section>'},
people:{kicker:"CLASSEMENT INTELLIGENT",title:"Personnes & animaux",subtitle:"Retrouvez les catégories détectées et gérez votre carnet de contacts central.",html:()=>'<section class="people-workspace"><div class="feature-toolbar"><div><b>Catégories automatiques</b><small>Les thèmes proposés par l’analyse des photos, sans identification forcée.</small></div></div><div class="feature-toolbar"><button type="button" class="soft-action" id="analyze-uncategorized">Analyser les photos non classées</button></div><div id="classification-list" class="feature-grid two-col"></div><div class="feature-toolbar"><div><b>Mon carnet de contacts</b><small>Contacts personnels centralisés dans Mon Univers.</small></div></div><form id="contact-create-form" class="contact-create-form"><input name="display_name" maxlength="180" required placeholder="Nom affiché *"><input name="first_name" maxlength="120" placeholder="Prénom"><input name="last_name" maxlength="120" placeholder="Nom"><input name="email" type="email" maxlength="254" placeholder="Adresse e-mail"><input name="phone" type="tel" maxlength="80" placeholder="Téléphone"><input name="company" maxlength="180" placeholder="Entreprise"><input name="job_title" maxlength="180" placeholder="Fonction"><textarea name="addresses" maxlength="5000" placeholder="Adresses (une par ligne)"></textarea><input name="tags" maxlength="1000" placeholder="Étiquettes, séparées par des virgules"><textarea name="notes" maxlength="20000" placeholder="Notes personnelles"></textarea><button class="soft-action" type="submit">＋ Ajouter le contact</button></form><div class="feature-toolbar"><button type="button" class="soft-action" id="contacts-export">Télécharger le carnet (.vcf)</button><button type="button" class="soft-action" id="contacts-import-open">Importer un carnet (.vcf)</button><input id="contacts-vcf-file" type="file" accept=".vcf,text/vcard,text/x-vcard" hidden><button type="button" class="soft-action" id="contacts-find-duplicates">Rechercher les doublons</button></div><div id="contact-duplicates" class="feature-grid"></div><input id="contact-search" type="search" placeholder="Rechercher un contact"><div id="central-contact-list" class="feature-grid"></div><div class="feature-toolbar"><button type="button" class="soft-action" id="contacts-show-archived">Afficher les contacts archivés</button></div><div id="archived-contact-list" class="feature-grid"></div><section class="feature-card"><div class="feature-card-body"><h3>Reconnaissance et regroupement des visages</h3><p>Analyse locale sur cet appareil ; signatures conservées uniquement en mémoire pendant la session. Les groupes sont des propositions à vérifier, sans nom automatique.</p><div id="face-analysis"></div></div></section><section class="feature-card"><div class="feature-card-body"><h3>Comparaison visuelle avancée</h3><p>Détectez les copies identiques et les versions visuellement proches, comparez la définition, la netteté indicative et les métadonnées.</p><div id="visual-comparison"></div></div></section><p class="feature-footnote">Les suggestions automatiques ne sont jamais des identifications certaines. Vous gardez le contrôle des associations et des suppressions.</p></section>'},
shared:{kicker:"PARTAGE ET AUTORISATIONS",title:"Partagés avec moi",subtitle:"Un point d’accès aux albums, médias et documents partagés avec vous.",html:()=>'<section class="shared-workspace"><div class="feature-grid">'+card("↙","Reçus","Albums, photos, vidéos et documents partagés avec vous.")+card("↗","Envoyés","Éléments que vous avez partagés, avec leurs autorisations.")+card("◈","Accès","Vérification des droits et des liens de partage actifs.")+'</div><p class="feature-footnote">Les partages respecteront les autorisations centrales et ne créeront pas de copie indépendante.</p></section>'},
documents:{kicker:"BIBLIOTHÈQUE DE FICHIERS",title:"Documents & dossiers",subtitle:"Retrouvez, parcourez et téléchargez vos fichiers dans Mon Univers.",html:()=>'<section class="documents-workspace"><div class="feature-toolbar"><div><b>Vos documents</b><small>Les originaux restent dans le stockage privé central.</small></div><button type="button" class="soft-action" id="scan-file-duplicates">Rechercher les fichiers en double</button></div><div id="file-duplicate-results" class="feature-grid"></div><div class="collection-create"><input id="new-folder-name" type="text" maxlength="120" placeholder="Nom du nouveau dossier"><button class="soft-action" type="button" id="create-folder">＋ Créer un dossier</button><button class="soft-action" type="button" id="folder-up">↑ Dossier parent</button></div><p class="feature-footnote" id="document-path">Racine de Mon Nuage</p><div id="document-list" class="feature-grid"></div></section>'},
search:{kicker:"EXPLORATION INTELLIGENTE",title:"Recherche intuitive",subtitle:"Décrivez simplement le souvenir, le fichier, l’animal ou la personne que vous cherchez.",html:()=>'<div class="smart-search"><span>⌕</span><input id="feature-query" type="search" placeholder="Ex. : photos de mon chien en 2025"><button id="feature-search">Rechercher</button></div><div class="search-chips"><button type="button" data-search-filter="personnes">Personnes</button><button type="button" data-search-filter="animaux">Animaux</button><button type="button" data-search-filter="dates">Dates</button><button type="button" data-search-filter="documents">Documents</button><button type="button" data-search-filter="collections">Collections</button><button type="button" data-search-filter="favoris">Favoris</button></div><div id="smart-search-results" class="smart-search-results" aria-live="polite"><div class="notice-panel"><b>Recherche dans votre bibliothèque</b><p>Les résultats s’appuient sur les noms, dates, catégories et associations réellement présents dans Mon Univers. Les lieux et conversations seront ajoutés lorsque leurs index seront disponibles.</p></div></div>'},
creative:{kicker:"STUDIO PHOTO",title:"Atelier créatif",subtitle:"Un espace de préparation pour sublimer vos images sans altérer les originaux.",html:()=>'<div class="feature-grid">'+card("◫","Retouches","Recadrage, rotation, lumière, contraste, couleurs et netteté.")+card("✧","Effets","Filtres et effets visuels avec aperçu avant/après.")+card("▦","Compositions","Création de collages, montages et compositions.")+'</div><div class="notice-panel"><b>Retouches non destructives</b><p>Les modifications seront enregistrées comme versions ou dérivés via Mon Univers, sans écraser les originaux.</p></div>'},
imports:{kicker:"RÉCUPÉRATION DE VOS CONTENUS",title:"Importer",subtitle:"Ajoutez vos contenus à votre bibliothèque centrale Mon Univers.",html:()=>'<section class="local-import"><div class="local-import-top"><div><b>Importer vos contenus</b><small>Choisissez plusieurs photos, vidéos ou fichiers depuis votre téléphone, tablette ou ordinateur. Les transferts volumineux peuvent reprendre après une interruption.</small></div><span class="local-badge">Bibliothèque centrale</span></div><div class="import-dropzone"><span class="import-cloud">⇧</span><strong>Ajouter vos contenus</strong><small>Photos, vidéos, musiques, documents et dossiers complets.</small><div class="import-pickers"><button type="button" class="soft-action" id="pick-files">Choisir des fichiers</button><button type="button" class="soft-action" id="pick-folder">Choisir un dossier</button></div><small>Vous pouvez sélectionner plusieurs fichiers en une seule fois.</small></div><input id="photo-file-input" type="file" accept="*/*" multiple hidden><input id="folder-file-input" type="file" multiple webkitdirectory directory hidden><div class="import-summary" id="import-summary" aria-live="polite">Aucune photo importée</div><button type="button" class="soft-action" id="retry-failed-imports" hidden>Réessayer les échecs</button><div class="import-preview-grid" id="import-preview-grid"></div><div class="import-local-note"><b>Enregistrement sécurisé</b><p>Les originaux importés sont enregistrés dans Mon Univers et la bibliothèque est rechargée depuis votre espace à chaque ouverture.</p></div></section><div class="feature-grid import-sources">'+card("▧","Google Photos","Import via export officiel ou intégration autorisée.")+card("☁","Photos iCloud","Récupération selon les possibilités Apple et les exports disponibles.")+card("◌","WhatsApp & Messenger","Archives et médias via les outils d’export officiels.")+card("✉","Messages & iMessage","Pièces jointes et archives selon les possibilités du système.")+'</div><div class="notice-panel"><b>Migration avec suivi</b><p>Préserver les originaux, classer par date et contact, détecter les doublons et suivre précisément les éléments importés. Certaines données nécessitent un export manuel officiel.</p></div>'},
settings:{kicker:"VOTRE INTERFACE",title:"Apparence & réglages",subtitle:"Ajustez l’ambiance visuelle de votre espace. Votre choix est enregistré dans Mon Univers.",html:()=>'<div class="settings-panel"><div class="settings-title"><b>Importer des médias</b><small>Retrouvez ici l’accès à l’importation de vos photos, vidéos et autres fichiers.</small><button type="button" class="soft-action settings-import-button" data-go="imports">Importer des médias <span>↗</span></button></div><div class="settings-title settings-appearance-title"><b>Choisir une ambiance</b><small>Couleurs douces, luminosité et profondeur</small></div><div class="theme-options"><button class="theme-choice selected" data-theme="sky"><i class="swatch sky"></i><b>Bleu pastel</b><small>Clair et lumineux</small></button><button class="theme-choice" data-theme="lagoon"><i class="swatch lagoon"></i><b>Lagune</b><small>Bleu et turquoise</small></button><button class="theme-choice" data-theme="lilac"><i class="swatch lilac"></i><b>Lavande</b><small>Pastel et doux</small></button><button class="theme-choice" data-theme="pearl"><i class="swatch pearl"></i><b>Perle</b><small>Neutre et lumineux</small></button><button class="theme-choice" data-theme="rose"><i class="swatch rose"></i><b>Rosé</b><small>Chaleureux et léger</small></button><button class="theme-choice" data-theme="mint"><i class="swatch mint"></i><b>Sauge</b><small>Naturel et frais</small></button></div><div class="settings-bottom"><span>Effets translucides, halos lumineux et animations douces activés dans le prototype.</span><button id="theme-reset" class="soft-action">Réinitialiser</button></div></div>'}
};
const themes={sky:["#eaf4fb","#f6faff","#edf5fb","#7eafd5"],lagoon:["#e3f5f7","#f7fcfd","#eaf7f8","#72b8c5"],lilac:["#eeeafa","#fbfaff","#f3effb","#a99bd1"],pearl:["#f0f3f5","#fcfdfe","#f4f6f8","#9aafc1"],rose:["#faeeee","#fffafa","#f9f0f2","#d49eae"],mint:["#eaf4ef","#fbfdfb","#eff6f1","#88b8a0"]};
function applyTheme(name){const v=themes[name]||themes.sky;document.documentElement.style.setProperty("--page-glow",v[0]);document.documentElement.style.setProperty("--page-base",v[1]);document.documentElement.style.setProperty("--page-mid",v[2]);document.documentElement.style.setProperty("--accent",v[3]);$$(".theme-choice").forEach(b=>b.classList.toggle("selected",b.dataset.theme===name))}
let importedPhotos=[];
let importProgress=null,importBusy=false,failedImportFiles=[];
let collections=[];
let photoContactLinks=[];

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
  const [files,albums,classifications,contactLinks,faceGroups]=await Promise.all([window.monUnivers.listFiles(),window.monUnivers.listCollections(),window.monUnivers.listClassifications(),window.monUnivers.listPhotoContactLinks(),window.monUnivers.listFaceGroups()]);
  try{const savedTheme=await window.monUnivers.getPreference("appearance-theme");if(typeof savedTheme==="string"&&themes[savedTheme])applyTheme(savedTheme);}catch(error){console.warn("Préférence d’apparence non chargée",error)}
  collections=albums||[];photoContactLinks=contactLinks||[];
  importedPhotos=(files||[]).map((f,index)=>{
   const kindMap={image:"photo",video:"video",audio:"music",document:"file"};
   const kind=kindMap[f.type]||"file",labels={photo:"Photo",video:"Vidéo",music:"Musique",file:"Fichier"};
   const albumIds=collections.filter(c=>(c.fileIds||[]).includes(f.id)).map(c=>c.id);
   return{id:index+1,centralId:f.id,storagePath:f.storage_path,folder:f.folder||"",file:{name:f.name,size:f.size||0,lastModified:f.capture_date?new Date(f.capture_date).getTime():(f.modified_at?new Date(f.modified_at).getTime():(f.created_at?new Date(f.created_at).getTime():0)),webkitRelativePath:""},captureDate:f.capture_date||null,url:f.url,favorite:!!f.is_favorite,kind,kindLabel:labels[kind],collectionIds:albumIds,contactIds:[...new Set([...photoContactLinks.filter(link=>link.file_id===f.id).map(link=>link.contact_id),...(faceGroups||[]).filter(group=>(group.fileIds||[]).includes(f.id)&&group.contact_id).map(group=>group.contact_id)])],createdAt:f.created_at?new Date(f.created_at).getTime():0,autoCategories:[...(Array.isArray(f.tags)?f.tags:[]),...(classifications||[]).filter(c=>(c.fileIds||[]).includes(f.id)).map(c=>c.name)]};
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
  const {mountContactActions}=await import("./assets/contact-actions.js");
  const contactPortraits=await window.monUnivers.getPreference("contact-portraits")||{};
  groupsRoot.replaceChildren();
  if(!groups.length){const empty=document.createElement("div");empty.className="notice-panel";empty.textContent="Aucune catégorie automatique enregistrée pour le moment. Les photos sont analysées à l'import ; seules les catégories dépassant le seuil de confiance sont proposées.";groupsRoot.append(empty);}
  for(const group of groups){const card=document.createElement("article");card.className="feature-card";const title=document.createElement("h3");title.textContent=group.name;const desc=document.createElement("p");desc.textContent=(group.fileIds||[]).length+" photo(s) associée(s) · catégorie suggérée automatiquement";card.append(title,desc);groupsRoot.append(card);}
  contactsRoot.replaceChildren();
  if(!contacts.length){const empty=document.createElement("div");empty.className="notice-panel";empty.textContent="Aucun contact pour le moment. Ajoutez vos premiers contacts ci-dessus.";contactsRoot.append(empty);}
  for(const contact of contacts){const card=document.createElement("article");card.className="feature-card";const title=document.createElement("h3");title.textContent=contact.display_name;const details=document.createElement("p");details.textContent=[contact.first_name,contact.last_name,contact.email,contact.phone,contact.company,contact.job_title].filter(Boolean).join(" · ")||"Fiche contact";const extraDetails=document.createElement("details");extraDetails.className="contact-extra-details";const extraSummary=document.createElement("summary");extraSummary.textContent="Coordonnées et informations complémentaires";extraDetails.append(extraSummary);const addExtra=(label,value)=>{if(!value)return;const line=document.createElement("p");line.textContent=label+" : "+value;extraDetails.append(line);};if(Array.isArray(contact.addresses))contact.addresses.forEach(address=>addExtra(address.label||"Adresse",address.formatted));addExtra("Étiquettes",Array.isArray(contact.tags)?contact.tags.join(" · "):"");addExtra("Notes",contact.notes);if(extraDetails.children.length>1)card.append(extraDetails);const favorite=document.createElement("button");favorite.type="button";favorite.className="soft-action contact-favorite";favorite.textContent=contact.favorite?"★ Contact favori":"☆ Ajouter aux favoris";favorite.setAttribute("aria-pressed",String(!!contact.favorite));favorite.addEventListener("click",async()=>{favorite.disabled=true;try{await window.monUnivers.updateContact(contact.id,{favorite:!contact.favorite});notify(contact.favorite?"Contact retiré des favoris.":"Contact ajouté aux favoris.");await renderPeopleCategories();}catch(error){notify("Favori non enregistré : "+(error.message||error));favorite.disabled=false;}});const portraitBox=document.createElement("div");portraitBox.className="contact-central-portrait";const portraitFileId=contactPortraits[contact.id]||"";const portraitPhoto=importedPhotos.find(photo=>photo.kind==="photo"&&photo.centralId===portraitFileId);if(portraitPhoto){const portrait=document.createElement("img");portrait.src=portraitPhoto.url;portrait.alt="Portrait choisi pour "+contact.display_name;portrait.loading="lazy";portraitBox.append(portrait);}const portraitSelect=document.createElement("select");portraitSelect.setAttribute("aria-label","Choisir une photo centrale comme portrait de "+contact.display_name);const noPortrait=document.createElement("option");noPortrait.value="";noPortrait.textContent="Aucun portrait";portraitSelect.append(noPortrait);for(const photo of importedPhotos.filter(item=>item.kind==="photo"&&item.centralId)){const option=document.createElement("option");option.value=photo.centralId;option.textContent=photo.file.name;option.selected=photo.centralId===portraitFileId;portraitSelect.append(option);}const portraitSave=document.createElement("button");portraitSave.type="button";portraitSave.className="soft-action";portraitSave.textContent="Enregistrer le portrait";portraitSave.addEventListener("click",async()=>{portraitSave.disabled=true;try{const nextPortraits={...contactPortraits};if(portraitSelect.value)nextPortraits[contact.id]=portraitSelect.value;else delete nextPortraits[contact.id];await window.monUnivers.setPreference("contact-portraits",nextPortraits);notify("Portrait associé depuis Mon Univers.");await renderPeopleCategories();}catch(error){notify("Portrait non enregistré : "+(error.message||error));portraitSave.disabled=false;}});portraitBox.append(portraitSelect,portraitSave);const edit=document.createElement("details");edit.className="contact-edit";const summary=document.createElement("summary");summary.textContent="Modifier la fiche";const formEdit=document.createElement("form");formEdit.dataset.editContact=contact.id;formEdit.innerHTML='<input name="display_name" required maxlength="180" aria-label="Nom affiché" placeholder="Nom affiché"><input name="first_name" maxlength="120" aria-label="Prénom" placeholder="Prénom"><input name="last_name" maxlength="120" aria-label="Nom" placeholder="Nom"><input name="email" type="email" maxlength="254" aria-label="E-mail" placeholder="E-mail"><input name="phone" type="tel" maxlength="80" aria-label="Téléphone" placeholder="Téléphone"><input name="company" maxlength="180" aria-label="Entreprise" placeholder="Entreprise"><input name="job_title" maxlength="180" aria-label="Fonction" placeholder="Fonction"><textarea name="addresses" maxlength="5000" aria-label="Adresses" placeholder="Une adresse par ligne"></textarea><input name="tags" maxlength="1000" aria-label="Étiquettes" placeholder="Étiquettes séparées par des virgules"><textarea name="notes" maxlength="20000" aria-label="Notes" placeholder="Notes personnelles"></textarea><textarea name="social_links" aria-label="Liens personnels" placeholder="Un lien par ligne : Facebook | https://..."></textarea><button class="soft-action" type="submit">Enregistrer les modifications</button>';for(const field of ["display_name","first_name","last_name","email","phone","company","job_title","notes"]){const input=formEdit.elements.namedItem(field);if(input)input.value=contact[field]||"";}formEdit.elements.namedItem("addresses").value=(contact.addresses||[]).map(item=>String(item.formatted||"")).filter(Boolean).join("\n");formEdit.elements.namedItem("tags").value=(contact.tags||[]).join(", ");formEdit.elements.namedItem("social_links").value=(contact.social_links||[]).map(link=>String(link.label||"Lien")+" | "+String(link.url||"")).join("\n");edit.append(summary,formEdit);const archive=document.createElement("button");archive.type="button";archive.className="soft-action";archive.textContent="Archiver";archive.dataset.archiveContact=contact.id;card.append(title,details,favorite,portraitBox);
 const photoDetails=document.createElement("details");photoDetails.className="contact-photo-links";const photoSummary=document.createElement("summary");photoSummary.textContent="Photos associées ("+importedPhotos.filter(photo=>(photo.contactIds||[]).includes(contact.id)).length+")";photoDetails.append(photoSummary);
 const photoSelect=document.createElement("select");photoSelect.dataset.photoContactSelect=contact.id;photoSelect.setAttribute("aria-label","Choisir une photo à associer à "+contact.display_name);const emptyPhoto=document.createElement("option");emptyPhoto.value="";emptyPhoto.textContent="Choisir une photo";photoSelect.append(emptyPhoto);
 for(const photo of importedPhotos.filter(item=>item.kind==="photo")){const option=document.createElement("option");option.value=photo.centralId;option.textContent=photo.file.name+(photo.contactIds?.includes(contact.id)?" · déjà associée":"");option.disabled=(photo.contactIds||[]).includes(contact.id);photoSelect.append(option);}
 const addPhoto=document.createElement("button");addPhoto.type="button";addPhoto.className="soft-action";addPhoto.textContent="Associer la photo choisie";addPhoto.dataset.photoContactAdd=contact.id;photoDetails.append(photoSelect,addPhoto);
 const linkedPhotos=importedPhotos.filter(photo=>(photo.contactIds||[]).includes(contact.id));if(linkedPhotos.length){const linkedList=document.createElement("div");linkedList.className="contact-linked-photos";for(const photo of linkedPhotos){const row=document.createElement("div");row.className="contact-linked-photo";const name=document.createElement("span");name.textContent=photo.file.name;const remove=document.createElement("button");remove.type="button";remove.className="soft-action";remove.textContent="Retirer";remove.dataset.photoContactRemove=contact.id;remove.dataset.photoId=photo.centralId;row.append(name,remove);linkedList.append(row);}photoDetails.append(linkedList);}else{const empty=document.createElement("p");empty.textContent="Aucune photo associée pour le moment.";photoDetails.append(empty);}
 card.append(photoDetails);for(const link of contact.social_links||[]){try{const url=new URL(String(link.url||""));if(url.protocol==="https:"&&!url.username&&!url.password){const anchor=document.createElement("a");anchor.href=url.href;anchor.target="_blank";anchor.rel="noopener noreferrer";anchor.textContent=String(link.label||url.hostname);anchor.className="soft-action";card.append(anchor);}}catch{}}const quickActions=document.createElement("div");quickActions.dataset.contactActions=contact.id;card.append(quickActions);mountContactActions({root:quickActions,contact,onSave:async next=>{await window.monUnivers.updateContact(contact.id,{social_links:next});}});card.append(edit,archive);contactsRoot.append(card);}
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
 if(form&&!form.dataset.bound){form.dataset.bound="true";form.addEventListener("submit",async event=>{event.preventDefault();const data=new FormData(form);const display_name=String(data.get("display_name")||"").trim();if(!display_name)return;const button=form.querySelector('button[type="submit"]');button.disabled=true;try{const addresses=String(data.get("addresses")||"").split(/\r?\n/).map(value=>value.trim()).filter(Boolean).slice(0,20).map(formatted=>({label:"Adresse",formatted}));const tags=String(data.get("tags")||"").split(",").map(value=>value.trim()).filter(Boolean).slice(0,30);await window.monUnivers.createContact({display_name,first_name:String(data.get("first_name")||"").trim()||null,last_name:String(data.get("last_name")||"").trim()||null,email:String(data.get("email")||"").trim()||null,phone:String(data.get("phone")||"").trim()||null,company:String(data.get("company")||"").trim()||null,job_title:String(data.get("job_title")||"").trim()||null,notes:String(data.get("notes")||"").trim()||null,addresses,tags,source_app:"mon-nuage"});form.reset();notify("Contact enregistré dans Mon Univers.");await renderPeopleCategories();}catch(error){notify("Création du contact impossible : "+(error.message||error));}finally{button.disabled=false;}});}
 const importOpen=$("#contacts-import-open"),importFile=$("#contacts-vcf-file");
 if(importOpen&&!importOpen.dataset.bound){importOpen.dataset.bound="true";importOpen.addEventListener("click",()=>importFile?.click());}
 if(importFile&&!importFile.dataset.bound){importFile.dataset.bound="true";importFile.addEventListener("change",async()=>{
  const file=importFile.files?.[0];if(!file)return;importFile.value="";
  if(file.size>5*1024*1024){notify("Fichier vCard trop volumineux (maximum 5 Mo).");return;}
  importOpen.disabled=true;
  try{
   const {parseVCardText,findVCardDuplicates}=await import("./assets/vcard-import.js");
   const parsed=parseVCardText(await file.text());
   if(!parsed.length)throw Error("Aucune fiche vCard exploitable trouvée.");
   const existing=await window.monUnivers.listContacts("");
   const rows=findVCardDuplicates(parsed,existing);
   const fresh=rows.filter(row=>!row._duplicate);
   const duplicateCount=rows.length-fresh.length;
   const dialog=document.createElement("dialog");dialog.className="vcard-import-dialog";
   const title=document.createElement("h2");title.textContent="Vérifier l’import du carnet";
   const summary=document.createElement("p");summary.textContent=rows.length+" fiche(s) reconnue(s) · "+fresh.length+" nouvelle(s) · "+duplicateCount+" doublon(s) probable(s) ignoré(s).";
   const note=document.createElement("p");note.textContent="Les fiches ayant une adresse e-mail ou un numéro déjà présent seront ignorées. Les originaux ne sont pas modifiés. Les portraits intégrés aux vCards ne sont pas importés dans cette version.";
   const list=document.createElement("div");list.className="vcard-import-list";
   for(const row of rows.slice(0,100)){const item=document.createElement("div");item.className="vcard-import-row";const name=document.createElement("b");name.textContent=row.display_name;const detail=document.createElement("small");detail.textContent=[row.email,row.phone,row.company].filter(Boolean).join(" · ")||"Coordonnées complémentaires";const state=document.createElement("span");state.textContent=row._duplicate?"Doublon probable — ignoré":"Nouvelle fiche";state.className=row._duplicate?"vcard-duplicate":"vcard-new";item.append(name,detail,state);list.append(item);}
   if(rows.length>100){const more=document.createElement("p");more.textContent=(rows.length-100)+" autre(s) fiche(s) non affichée(s), mais prises en compte.";list.append(more);}
   const status=document.createElement("p");status.setAttribute("role","status");
   const actions=document.createElement("div");actions.className="vcard-import-actions";
   const cancel=document.createElement("button");cancel.type="button";cancel.className="soft-action";cancel.textContent="Annuler";
   const confirm=document.createElement("button");confirm.type="button";confirm.className="soft-action";confirm.textContent="Importer "+fresh.length+" nouvelle(s) fiche(s)";confirm.disabled=!fresh.length;
   actions.append(cancel,confirm);dialog.append(title,summary,note,list,status,actions);document.body.append(dialog);
   const close=()=>{if(dialog.open)dialog.close();dialog.remove();};cancel.addEventListener("click",close);dialog.addEventListener("cancel",event=>{event.preventDefault();close();});
   confirm.addEventListener("click",async()=>{confirm.disabled=true;cancel.disabled=true;let done=0,failed=0;for(let index=0;index<fresh.length;index++){const row=fresh[index];status.textContent="Import de "+(index+1)+"/"+fresh.length+"…";const { _duplicate,_extra,...contact}=row;try{await window.monUnivers.createContact({...contact,source_app:"mon-nuage-vcard"});done++;}catch(error){failed++;console.warn("Import vCard refusé",row.display_name,error);}}status.textContent=done+" fiche(s) importée(s) dans Mon Univers"+(failed?" · "+failed+" échec(s)":"")+". Les doublons probables ont été ignorés.";confirm.textContent="Terminer";confirm.disabled=false;confirm.onclick=()=>{close();renderPeopleCategories();};cancel.disabled=false;cancel.textContent="Fermer";});
   dialog.showModal();
  }catch(error){notify("Import vCard impossible : "+(error.message||error));}
  finally{importOpen.disabled=false;}
 });}
 const duplicatesRoot=$("#contact-duplicates");
 const exportButton=$("#contacts-export");if(exportButton&&!exportButton.dataset.bound){exportButton.dataset.bound="true";exportButton.addEventListener("click",async()=>{try{const all=await window.monUnivers.listContacts("");if(!all.length){notify("Aucun contact à exporter.");return;}const esc=v=>String(v||"").replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");const lines=all.map(c=>["BEGIN:VCARD","VERSION:3.0","FN:"+esc(c.display_name),...(c.first_name?["N:"+esc(c.last_name)+";"+esc(c.first_name)+";;;"]:[]),...(c.email?["EMAIL:"+esc(c.email)]:[]),...(c.phone?["TEL:"+esc(c.phone)]:[]),...(c.company?["ORG:"+esc(c.company)]:[]),...(c.job_title?["TITLE:"+esc(c.job_title)]:[]),...(c.notes?["NOTE:"+esc(c.notes)]:[]),...(Array.isArray(c.tags)&&c.tags.length?["CATEGORIES:"+c.tags.map(esc).join(",")]:[]),...(Array.isArray(c.addresses)?c.addresses.filter(x=>x?.formatted).map(x=>"ADR;TYPE=HOME:"+esc(x.formatted)):[]),...(Array.isArray(c.social_links)?c.social_links.filter(x=>/^https:\/\//i.test(String(x.url||""))).map(x=>"URL:"+esc(x.url)):[]),"END:VCARD"].join("\r\n")).join("\r\n")+"\r\n";const url=URL.createObjectURL(new Blob([lines],{type:"text/vcard;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="mon-carnet-de-contacts.vcf";a.click();URL.revokeObjectURL(url);notify(all.length+" contact(s) exporté(s).");}catch(error){notify("Export impossible : "+(error.message||error));}});}
 const findDup=$("#contacts-find-duplicates");if(findDup&&!findDup.dataset.bound){findDup.dataset.bound="true";findDup.addEventListener("click",async()=>{findDup.disabled=true;if(duplicatesRoot)duplicatesRoot.textContent="Recherche des doublons…";try{const result=await window.monUnivers.findDuplicateContacts();const groups=result.duplicates||[];if(!groups.length){duplicatesRoot.textContent="Aucun doublon détecté parmi "+(result.scanned_contacts||0)+" contact(s).";return;}duplicatesRoot.replaceChildren();for(const group of groups){const box=document.createElement("section");box.className="feature-card";const heading=document.createElement("h3");heading.textContent="Correspondance par "+group.matched_by;const detail=document.createElement("p");detail.textContent="Valeur commune : "+group.value;const select=document.createElement("select");select.setAttribute("aria-label","Fiche à conserver");for(const contact of group.contacts){const option=document.createElement("option");option.value=contact.id;option.textContent="Conserver : "+contact.display_name;select.append(option);}const merge=document.createElement("button");merge.type="button";merge.className="soft-action";merge.textContent="Fusionner les autres fiches dans celle-ci";merge.addEventListener("click",async()=>{const keep=select.value,others=group.contacts.filter(c=>c.id!==keep);if(!others.length)return;if(!confirm("Fusionner "+others.length+" fiche(s) dans "+(group.contacts.find(c=>c.id===keep)?.display_name||"la fiche choisie")+" ? Les fiches secondaires seront archivées, pas supprimées."))return;merge.disabled=true;try{for(const other of others)await window.monUnivers.mergeContacts(keep,other.id);notify("Fusion terminée. Les fiches secondaires restent archivées.");await renderPeopleCategories();findDup.click();}catch(error){notify("Fusion interrompue : "+(error.message||error));merge.disabled=false;}});box.append(heading,detail,select,merge);duplicatesRoot.append(box);}}catch(error){duplicatesRoot.textContent="Recherche impossible : "+(error.message||error);}finally{findDup.disabled=false;}});}
 contactsRoot.querySelectorAll("[data-photo-contact-add]").forEach(button=>button.addEventListener("click",async()=>{const contactId=button.dataset.photoContactAdd,select=contactsRoot.querySelector('[data-photo-contact-select="'+contactId+'"]'),fileId=select?.value;if(!fileId){notify("Choisissez une photo à associer.");return;}button.disabled=true;try{await window.monUnivers.setPhotoContactLink(fileId,contactId,true);const photo=importedPhotos.find(item=>item.centralId===fileId);if(photo){photo.contactIds=photo.contactIds||[];if(!photo.contactIds.includes(contactId))photo.contactIds.push(contactId);}photoContactLinks.push({file_id:fileId,contact_id:contactId});notify("Photo associée à la fiche contact.");await renderPeopleCategories();}catch(error){notify("Association impossible : "+(error.message||error));button.disabled=false;}}));
 contactsRoot.querySelectorAll("[data-photo-contact-remove]").forEach(button=>button.addEventListener("click",async()=>{const contactId=button.dataset.photoContactRemove,fileId=button.dataset.photoId;button.disabled=true;try{await window.monUnivers.setPhotoContactLink(fileId,contactId,false);const photo=importedPhotos.find(item=>item.centralId===fileId);if(photo)photo.contactIds=(photo.contactIds||[]).filter(id=>id!==contactId);photoContactLinks=photoContactLinks.filter(link=>!(link.file_id===fileId&&link.contact_id===contactId));notify("Association retirée. La photo et le contact sont conservés.");await renderPeopleCategories();}catch(error){notify("Retrait impossible : "+(error.message||error));button.disabled=false;}}));
 contactsRoot.querySelectorAll("form[data-edit-contact]").forEach(formEdit=>formEdit.addEventListener("submit",async event=>{event.preventDefault();const button=formEdit.querySelector("button[type=submit]");button.disabled=true;try{const data=new FormData(formEdit),patch={};for(const key of ["display_name","first_name","last_name","email","phone","company","job_title","notes"]){const value=String(data.get(key)||"").trim();patch[key]=value||null;}patch.addresses=String(data.get("addresses")||"").split(/\r?\n/).map(value=>value.trim()).filter(Boolean).slice(0,20).map(formatted=>({label:"Adresse",formatted}));patch.tags=String(data.get("tags")||"").split(",").map(value=>value.trim()).filter(Boolean).slice(0,30);const links=String(data.get("social_links")||"").split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const parts=line.split("|");const label=(parts.shift()||"Lien").trim().slice(0,80),url=parts.join("|").trim();if(!url)throw Error("Chaque lien doit contenir une adresse HTTPS.");const parsed=new URL(url);if(parsed.protocol!=="https:"||parsed.username||parsed.password)throw Error("Les liens personnels doivent être des adresses HTTPS valides.");return{label,url:parsed.href};});if(links.length>30)throw Error("30 liens personnels maximum.");patch.social_links=links;await window.monUnivers.updateContact(formEdit.dataset.editContact,patch);notify("Fiche contact mise à jour.");await renderPeopleCategories();}catch(error){notify("Modification impossible : "+(error.message||error));button.disabled=false;}}));
 const contactSearch=$("#contact-search");if(contactSearch&&!contactSearch.dataset.bound){contactSearch.dataset.bound="true";contactSearch.addEventListener("input",()=>{clearTimeout(window.__monNuageContactSearch);window.__monNuageContactSearch=setTimeout(()=>renderPeopleCategories(),250);});}
 contactsRoot.querySelectorAll("[data-archive-contact]").forEach(button=>button.addEventListener("click",async()=>{button.disabled=true;try{await window.monUnivers.archiveContact(button.dataset.archiveContact);notify("Contact archivé.");await renderPeopleCategories();}catch(error){notify("Archivage impossible : "+(error.message||error));button.disabled=false;}}));
}

function renderImportPreview(){
 const grid=$("#import-preview-grid"),summary=$("#import-summary");if(!grid||!summary)return;
 const total=importedPhotos.reduce((n,p)=>n+p.file.size,0),counts={photo:0,video:0,music:0,file:0};importedPhotos.forEach(p=>counts[p.kind]++);
 summary.textContent=importedPhotos.length?importedPhotos.length+" élément(s) · "+counts.photo+" photo(s) · "+counts.video+" vidéo(s) · "+counts.music+" musique(s) · "+counts.file+" fichier(s) · "+photoSize(total):"Aucun contenu importé";
 const retryButton=$("#retry-failed-imports");if(retryButton){retryButton.hidden=!failedImportFiles.length||!!importBusy;retryButton.textContent="Réessayer "+failedImportFiles.length+" fichier(s) en échec";}
 if(importProgress){const progress=document.createElement("progress");progress.className="import-progress";progress.max=importProgress.total;progress.value=importProgress.done;progress.setAttribute("aria-label","Progression de l’import");const status=document.createElement("small");status.className="import-progress-status";status.textContent="Import "+importProgress.done+" / "+importProgress.total+" · "+importProgress.added+" ajouté(s) · "+importProgress.skipped+" doublon(s) ignoré(s) · "+importProgress.failed+" échec(s)"+(importProgress.current?" · "+importProgress.current:"");summary.append(progress,status);}
 grid.innerHTML=importedPhotos.map(p=>'<article class="import-thumb">'+mediaVisual(p)+'<div><b title="'+escapePhotoName(p.file.name)+'">'+escapePhotoName(p.file.name)+'</b><small>'+p.kindLabel+' · '+photoSize(p.file.size)+(p.file.webkitRelativePath?' · '+escapePhotoName(p.file.webkitRelativePath.split('/').slice(0,-1).join('/')):'')+'</small></div><button type="button" data-remove-import="'+p.id+'" aria-label="Masquer de cet aperçu">×</button></article>').join("");
}
function normalizeSearchText(value){return String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr").replace(/[^\p{L}\p{N}\s._-]/gu," ").replace(/\s+/g," ").trim();}
async function runSmartSearch(filter=""){
 const input=$("#feature-query"),root=$("#smart-search-results");if(!input||!root)return;
 const query=normalizeSearchText(input.value),tokens=query.split(/\s+/).filter(Boolean);
 if(!tokens.length&&!filter){root.textContent="Saisissez un nom, une catégorie, une date ou un mot présent dans vos fichiers.";return;}
 root.replaceChildren();const loading=document.createElement("p");loading.textContent="Recherche dans Mon Univers…";root.append(loading);
 try{
  const contacts=await window.monUnivers.listContacts("");
  const contactById=new Map(contacts.map(contact=>[contact.id,contact]));
  const aliases={"chien":["chien","chienne","chiens"],"chienne":["chien","chienne","chiens"],"chiens":["chien","chienne","chiens"],"chat":["chat","chatte","chats"],"chatte":["chat","chatte","chats"],"chats":["chat","chatte","chats"],"animaux":["animal","animaux","chien","chat","cheval","oiseau"]};
  const expanded=[...new Set(tokens.flatMap(token=>aliases[token]||[token]))];
  const year=tokens.find(token=>/^(19|20)\d{2}$/.test(token));
  const season=tokens.find(token=>["printemps","ete","automne","hiver"].includes(token));
  const seasonMonths={printemps:[3,4,5],ete:[6,7,8],automne:[9,10,11],hiver:[12,1,2]};
  const stop=new Set(["photo","photos","image","images","mon","ma","mes","de","du","des","la","le","les","un","une","en","et","à","au","aux","pour","avec","dans","sur","retrouve","cherche","chercher"]);
  const terms=expanded.filter(token=>!stop.has(token)&&!/^(19|20)\d{2}$/.test(token)&&!["printemps","ete","automne","hiver"].includes(token));
  const photos=importedPhotos.filter(item=>filter==="documents"?item.kind==="file":filter==="favoris"?!!item.favorite:item.kind==="photo"||item.kind==="video");
  const ranked=photos.map(item=>{
   const linked=(item.contactIds||[]).map(id=>contactById.get(id)).filter(Boolean);
   const collectionNames=(item.collectionIds||[]).map(id=>collections.find(col=>String(col.id)===String(id))?.name||"");
   const date=item.captureDate||(item.file.lastModified?new Date(item.file.lastModified).toISOString():"");
   const haystack=normalizeSearchText([item.file.name,item.folder,...(item.autoCategories||[]),...linked.map(x=>x.display_name),...collectionNames].join(" "));
   let score=terms.filter(term=>haystack.includes(normalizeSearchText(term))).length;
   if(filter==="personnes"){const peopleMatch=linked.length&&(!terms.length||linked.some(contact=>terms.some(term=>normalizeSearchText(contact.display_name).includes(normalizeSearchText(term)))));score=peopleMatch?Math.max(score,1):0;}
   if(filter==="animaux"){const animalMatch=(item.autoCategories||[]).some(value=>/animal|chien|chat|cheval|oiseau|faune/i.test(value));score=animalMatch?Math.max(score,1):0;}
   if(filter==="collections")score=collectionNames.length?Math.max(score,1):0;
   if(filter==="documents")score=item.kind==="file"?Math.max(score,1):0;
   if(filter==="dates")score=date?Math.max(score,1):0;
   if(filter==="favoris")score=Math.max(score,1);
   if(year){if(date.startsWith(year))score++;else score=0;}
   if(season){const month=date?new Date(date).getMonth()+1:0;if(seasonMonths[season].includes(month))score++;else score=0;}
   return{item,linked,date,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||String(b.date).localeCompare(String(a.date))).slice(0,60);
  const contactMatches=contacts.filter(contact=>filter==="favoris"?!!contact.favorite:!terms.length?filter==="personnes":terms.some(term=>normalizeSearchText([contact.display_name,contact.first_name,contact.last_name,contact.email,contact.company].join(" ")).includes(normalizeSearchText(term))));
  root.replaceChildren();const summary=document.createElement("p");summary.className="search-result-summary";summary.textContent=ranked.length+" contenu(s) trouvé(s)"+(contactMatches.length?" · "+contactMatches.length+" contact(s) correspondant(s)":"")+". Correspondances classées par pertinence.";root.append(summary);
  if(!ranked.length&&!contactMatches.length){const empty=document.createElement("div");empty.className="notice-panel";empty.textContent="Aucune correspondance dans les informations actuellement indexées. Les lieux, conversations et contenus non importés ne sont pas encore recherchés.";root.append(empty);return;}
  if(contactMatches.length){const heading=document.createElement("h3");heading.textContent="Contacts";root.append(heading);for(const contact of contactMatches.slice(0,12)){const row=document.createElement("article");row.className="search-result-row";const title=document.createElement("b");title.textContent=contact.display_name;const meta=document.createElement("span");meta.textContent=[contact.email,contact.phone,contact.company].filter(Boolean).join(" · ")||"Contact central";row.append(title,meta);root.append(row);}}
  if(ranked.length){const heading=document.createElement("h3");heading.textContent=filter==="documents"?"Documents":filter==="favoris"?"Favoris":"Photos et vidéos";root.append(heading);for(const result of ranked){const row=document.createElement("article");row.className="search-result-row";const title=document.createElement("b");title.textContent=result.item.file.name;const meta=document.createElement("span");meta.textContent=[result.date?new Date(result.date).toLocaleDateString("fr-FR"):"Date inconnue",...(result.item.autoCategories||[]),...result.linked.map(x=>x.display_name)].filter(Boolean).join(" · ");row.append(title,meta);if(result.item.kind==="photo"&&result.item.url){const img=document.createElement("img");img.src=result.item.url;img.alt=result.item.file.name;img.loading="lazy";row.prepend(img);}const open=document.createElement("button");open.type="button";open.className="soft-action";open.textContent=result.item.kind==="file"?"Télécharger":"Ouvrir";open.addEventListener("click",async()=>{open.disabled=true;try{let url=result.item.url;if(result.item.kind==="file"){const download=await window.monUnivers.downloadFile(result.item.storagePath);url=download.signedUrl;}if(url)window.open(url,"_blank","noopener,noreferrer");else throw Error("Adresse du contenu indisponible.");}catch(error){notify("Ouverture impossible : "+(error.message||error));}finally{open.disabled=false;}});row.append(open);root.append(row);}}
 }catch(error){root.textContent="Recherche indisponible : "+(error.message||error);}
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
window.addEventListener("beforeunload",event=>{if(importBusy){event.preventDefault();event.returnValue="";}});
async function retryFailedImports(){if(importBusy||!failedImportFiles.length)return;const retry=failedImportFiles.slice();failedImportFiles=[];renderImportPreview();await addSelectedFiles(retry);}
async function addSelectedFiles(fileList){
 const files=Array.from(fileList||[]);if(!files.length)return;
 if(importBusy){notify("Un import est déjà en cours. Attendez sa fin avant d’en lancer un autre.");return;}
 importBusy=true;let connected=false;try{connected=await(window.monUniversReady||Promise.resolve(false));}catch(error){importBusy=false;notify("Connexion à Mon Univers indisponible : "+(error.message||error));return;}
 if(!connected||!window.monUnivers?.connected){importBusy=false;notify("Ouvre Mon Nuage depuis Mon Univers pour importer dans ton espace sécurisé. Aucun fichier ne sera conservé uniquement dans cette interface.");return;}
 let added=0,skipped=0,failed=0;
 const pickers=[$("#photo-file-input"),$("#folder-file-input")].filter(Boolean);pickers.forEach(input=>input.disabled=true);
 importProgress={total:files.length,done:0,added:0,skipped:0,failed:0,current:""};renderImportPreview();
 try{
  for(const file of files){
   importProgress.current=file.name;renderImportPreview();
   try{
    const saved=await window.monUnivers.importFile(file,(uploaded,total)=>{
     importProgress.current=file.name+" · "+Math.round(uploaded/Math.max(1,total)*100)+" %";
     renderImportPreview();
    });failedImportFiles=failedImportFiles.filter(item=>!(item.name===file.name&&item.size===file.size&&item.lastModified===file.lastModified));
    if(saved.duplicate){skipped++;}
    else{
     const kind=mediaKind(file),labels={photo:"Photo",video:"Vidéo",music:"Musique",file:"Fichier"};
     importedPhotos.push({id:nextPhotoId++,centralId:saved.id,storagePath:saved.path,folder:(file.webkitRelativePath||"").split("/").slice(0,-1).join("/"),file:{name:file.name,size:file.size,lastModified:saved.captureDate?new Date(saved.captureDate).getTime():(file.lastModified||Date.now()),webkitRelativePath:file.webkitRelativePath||""},captureDate:saved.captureDate||null,url:saved.url,favorite:false,kind,kindLabel:labels[kind],autoCategories:saved.categories,analysisNote:saved.analysisNote});
     added++;
    }
   }catch(error){failed++;if(!failedImportFiles.some(item=>item.name===file.name&&item.size===file.size&&item.lastModified===file.lastModified))failedImportFiles.push(file);console.warn("Import impossible pour "+file.name,error);}
   importProgress.done++;importProgress.added=added;importProgress.skipped=skipped;importProgress.failed=failed;renderImportPreview();renderImportedLibrary();
  }
 }finally{importProgress=null;importBusy=false;pickers.forEach(input=>input.disabled=false);}
 await hydrateCentralLibrary();
 renderImportPreview();renderImportedLibrary();
 notify(added+" fichier(s) confirmé(s) dans Mon Univers · "+failed+" échec(s) · "+skipped+" doublon(s) ignoré(s).");
}
document.addEventListener("change",e=>{
 if(e.target.id==="photo-file-input"||e.target.id==="folder-file-input"){addSelectedFiles(e.target.files);e.target.value="";return}
 if(e.target.id==="library-sort"){librarySort=e.target.value;renderImportedLibrary()}
});
document.addEventListener("change",e=>{
 const cover=e.target.closest("[data-folder-cover]");if(cover){const name=decodeURIComponent(cover.dataset.folderCover);folderCovers={...folderCovers};if(cover.value)folderCovers[name]=cover.value;else delete folderCovers[name];cover.disabled=true;(async()=>{try{await window.monUnivers.setPreference("folder-covers",folderCovers);notify("Couverture du dossier enregistrée dans Mon Univers.");await renderDocuments();}catch(error){notify("Couverture non enregistrée : "+(error.message||error));cover.disabled=false;}})();return;}
 const symbol=e.target.closest("[data-folder-symbol]");if(symbol){const name=decodeURIComponent(symbol.dataset.folderSymbol);folderSymbols={...folderSymbols,[name]:symbol.value};symbol.disabled=true;(async()=>{try{await window.monUnivers.setPreference("folder-symbols",folderSymbols);notify("Symbole du dossier enregistré dans Mon Univers.");}catch(error){notify("Symbole non enregistré : "+(error.message||error));symbol.value="▱";}finally{symbol.disabled=false;}})();return;}
 const move=e.target.closest("[data-move-file]");if(!move)return;
 const source=decodeURIComponent(move.dataset.moveFile),destination=decodeURIComponent(move.value);move.disabled=true;
 (async()=>{try{await window.monUnivers.moveFile(source,destination);notify("Fichier déplacé et catalogue central mis à jour.");await renderDocuments()}catch(error){notify("Déplacement impossible : "+(error.message||error));move.disabled=false}})();
});
document.addEventListener("keydown",e=>{if(e.target?.id==="feature-query"&&e.key==="Enter"){e.preventDefault();runSmartSearch();}});
document.addEventListener("click",e=>{
 if(e.target.closest("#retry-failed-imports")){retryFailedImports();return;}
 if(e.target.closest("#feature-search")){runSmartSearch();return;}
 const searchFilter=e.target.closest("[data-search-filter]");if(searchFilter){runSmartSearch(searchFilter.dataset.searchFilter);return;}
 if(e.target.closest("#create-folder")){const field=$("#new-folder-name"),name=field.value.trim();if(!name){notify("Indiquez un nom de dossier.");field.focus();return}(async()=>{try{await window.monUnivers.createFolder(name,currentDocumentFolder);field.value="";notify("Dossier créé dans Mon Univers.");await renderDocuments()}catch(error){notify("Création du dossier impossible : "+(error.message||error))}})();return}
 const openFolder=e.target.closest("[data-open-folder]");if(openFolder){const name=decodeURIComponent(openFolder.dataset.openFolder);currentDocumentFolder=[currentDocumentFolder,name].filter(Boolean).join("/");renderDocuments();return}
 if(e.target.closest("#folder-up")){currentDocumentFolder=currentDocumentFolder.split("/").slice(0,-1).join("/");renderDocuments();return}
 const favoriteDocument=e.target.closest("[data-favorite-document]");if(favoriteDocument){(async()=>{favoriteDocument.disabled=true;try{await window.monUnivers.setFavorite(decodeURIComponent(favoriteDocument.dataset.favoriteDocument),favoriteDocument.dataset.favoriteValue!=="true");notify("Favori du document enregistré.");await renderDocuments();}catch(error){notify("Favori non enregistré : "+(error.message||error));favoriteDocument.disabled=false;}})();return;}
 const preview=e.target.closest("[data-preview-path]");if(preview){(async()=>{preview.disabled=true;try{const result=await window.monUnivers.downloadFile(decodeURIComponent(preview.dataset.previewPath));window.open(result.signedUrl,"_blank","noopener,noreferrer");}catch(error){notify("Aperçu impossible : "+(error.message||error));}finally{preview.disabled=false;}})();return;}
 const rename=e.target.closest("[data-rename-file]");
 if(rename){(async()=>{const oldPath=decodeURIComponent(rename.dataset.renameFile),oldName=oldPath.split("/").pop(),newName=window.prompt("Nouveau nom du fichier",oldName);if(!newName||newName.trim()===oldName)return;rename.disabled=true;try{await window.monUnivers.renameFile(oldPath,newName.trim());await renderDocuments();notify("Nom du fichier modifié dans Mon Univers.");}catch(error){notify("Renommage impossible : "+(error.message||error));}finally{rename.disabled=false;}})();return}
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
let folderSymbols={};
let folderCovers={};
const folderSymbolChoices=["▱","📁","📷","🎞️","🎵","📄","⭐","❤️","🔖","🏠","💼","🗂️","🪷","🌐","🍃"];
function documentFileIcon(fileName){
 const ext=String(fileName||"").split(".").pop().toLowerCase();
 const shapes={
  pdf:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9 13h7M9 16h5"/><path d="M9 10h2.5"/>',
  image:'<rect x="6" y="4" width="13" height="16" rx="2"/><circle cx="10" cy="9" r="1.4"/><path d="m7.5 17 4-4 2.5 2 2-2 2.5 3"/>',
  audio:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4"/><path d="M10 15v-3l5-1v3"/><circle cx="9.5" cy="16" r="1.5"/><circle cx="14" cy="15" r="1.5"/>',
  video:'<rect x="5" y="6" width="14" height="12" rx="2"/><path d="m11 10 4 2-4 2z"/>',
  sheet:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9 11h7M9 14h7M9 17h7M12 11v6M15 11v6"/>',
  archive:'<path d="M7 3.5h10v17H7z"/><path d="M7 7h10M11 10h2v3h-2zM9 17h6"/>',
  generic:'<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M9 12h6M9 15h6"/>'
 };
 let type="generic";
 if(ext==="pdf")type="pdf";
 else if(["png","jpg","jpeg","gif","webp","heic","svg","bmp","tif","tiff"].includes(ext))type="image";
 else if(["mp3","wav","m4a","aac","flac","ogg"].includes(ext))type="audio";
 else if(["mp4","mov","avi","mkv","webm","m4v"].includes(ext))type="video";
 else if(["xls","xlsx","csv","ods"].includes(ext))type="sheet";
 else if(["zip","rar","7z","tar","gz"].includes(ext))type="archive";
 return '<svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[type]+'</svg>';
}
async function renderDocuments(){
 const root=$("#document-list");if(!root)return;
 try{
  const ready=await (window.monUniversReady||Promise.resolve(false));
  if(!ready||!window.monUnivers?.connected){root.innerHTML='<div class="notice-panel"><b>Connexion à Mon Univers requise</b><p>Ouvrez Mon Nuage depuis votre espace central pour consulter les dossiers privés.</p></div>';return;}
  const data=await window.monUnivers.listStorage(currentDocumentFolder);
  const [savedSymbols,savedCovers]=await Promise.all([window.monUnivers.getPreference("folder-symbols"),window.monUnivers.getPreference("folder-covers")]);
  folderSymbols=savedSymbols||{};folderCovers=savedCovers||{};
  const path=$("#document-path");if(path)path.textContent=currentDocumentFolder||"Racine de Mon Nuage";
  const folders=(data.folders||[]).map(folder=>{const selected=folderSymbols[folder.name]||"▱",coverId=folderCovers[folder.name]||"",cover=importedPhotos.find(photo=>photo.centralId===coverId&&photo.kind==="photo");const choices=folderSymbolChoices.map(symbol=>'<option value="'+symbol+'" '+(selected===symbol?"selected":"")+'>'+symbol+'</option>').join("");const coverChoices='<option value="">Aucune couverture</option>'+importedPhotos.filter(photo=>photo.kind==="photo"&&photo.centralId).map(photo=>'<option value="'+escapePhotoName(photo.centralId)+'" '+(photo.centralId===coverId?"selected":"")+'>'+escapePhotoName(photo.file.name)+'</option>').join("");return '<article class="feature-card folder-feature-card">'+(cover?'<img class="folder-cover-preview" src="'+escapePhotoName(cover.url)+'" alt="Couverture de '+escapePhotoName(folder.name)+'">':'')+'<button type="button" class="soft-action" data-open-folder="'+encodeURIComponent(folder.name)+'"><span class="feature-icon">'+escapePhotoName(selected)+'</span><span class="feature-card-body"><h3>'+escapePhotoName(folder.name)+'</h3><p>Ouvrir ce dossier</p></span></button><label>Symbole <select aria-label="Symbole du dossier" data-folder-symbol="'+encodeURIComponent(folder.name)+'">'+choices+'</select></label><label>Couverture <select aria-label="Image de couverture du dossier" data-folder-cover="'+encodeURIComponent(folder.name)+'">'+coverChoices+'</select></label></article>';}).join("");
  const moveTargets=[{path:"",label:"Racine"} ,...(data.folders||[]).map(folder=>({path:[currentDocumentFolder,folder.name].filter(Boolean).join("/"),label:folder.name}))];const files=(data.files||[]).map(file=>'<article class="feature-card"><span class="feature-icon file-type-icon" aria-hidden="true">'+documentFileIcon(file.name)+'</span><div class="feature-card-body"><h3>'+escapePhotoName(file.name)+'</h3><p>'+(file.metadata?.size?photoSize(Number(file.metadata.size)):"Fichier")+'</p><label>Déplacer vers <select data-move-file="'+encodeURIComponent(file.path)+'">'+moveTargets.filter(target=>target.path!==currentDocumentFolder).map(target=>'<option value="'+encodeURIComponent(target.path)+'">'+escapePhotoName(target.label)+'</option>').join("")+'</select></label></div>'+(file.fileId?'<button type="button" class="soft-action" data-favorite-document="'+encodeURIComponent(file.fileId)+'" data-favorite-value="'+(file.is_favorite?"true":"false")+'">'+(file.is_favorite?"★ Favori":"☆ Ajouter aux favoris")+'</button>':'')+'<button type="button" class="soft-action" data-preview-path="'+encodeURIComponent(file.path)+'">Aperçu</button><button type="button" class="soft-action" data-rename-file="'+encodeURIComponent(file.path)+'">Renommer</button><button type="button" class="soft-action" data-download-path="'+encodeURIComponent(file.path)+'">Télécharger</button></article>').join("");
  root.innerHTML=folders+files||'<div class="collection-empty"><span>▤</span><b>Ce dossier est vide</b><p>Importez un fichier ou créez un sous-dossier pour commencer.</p></div>';
 }catch(error){root.innerHTML='<div class="notice-panel"><b>Impossible de charger ce dossier</b><p>'+escapePhotoName(error.message||String(error))+'</p></div>';}
}

let selectedCentralContactId=null;
async function renderContacts(){
 const list=$("#contacts-list"),detail=$("#contact-detail"),form=$("#central-contact-create-form"),search=$("#contacts-search");
 if(!list||!detail)return;
 const ready=await(window.monUniversReady||Promise.resolve(false));
 if(!ready||!window.monUnivers?.connected){list.innerHTML='<div class="notice-panel"><b>Connexion à Mon Univers requise</b><p>Ouvrez Mon Nuage depuis Mon Univers pour retrouver votre carnet central.</p></div>';detail.hidden=true;return;}
 try{
  const contacts=(await window.monUnivers.listContacts(search?.value||"")).slice().sort((a,b)=>String(a.display_name||"").localeCompare(String(b.display_name||""),"fr",{sensitivity:"base"}));
  list.replaceChildren();
  if(!contacts.length){const empty=document.createElement("div");empty.className="collection-empty";empty.textContent="Aucun contact enregistré. Importez un carnet (.vcf) ou ajoutez votre premier contact.";list.append(empty);}
  for(const contact of contacts){
   const card=document.createElement("button");card.type="button";card.className="feature-card contact-list-card";card.dataset.openCentralContact=contact.id;
   const title=document.createElement("b");title.textContent=contact.display_name;
   const info=document.createElement("small");info.textContent=[contact.email,contact.phone,contact.company].filter(Boolean).join(" · ")||"Fiche contact";
   card.append(title,info);list.append(card);
  }
  if(selectedCentralContactId&&!contacts.some(contact=>contact.id===selectedCentralContactId))selectedCentralContactId=null;
  if(selectedCentralContactId){
   const contact=contacts.find(item=>item.id===selectedCentralContactId);
   if(contact)await renderCentralContactDetail(contact,detail);
  }else{detail.hidden=true;detail.replaceChildren();}
 }catch(error){list.innerHTML='<div class="notice-panel"><b>Carnet indisponible</b><p>'+escapePhotoName(error.message||String(error))+'</p></div>';}
 if(form&&!form.dataset.bound){form.dataset.bound="true";form.addEventListener("submit",async event=>{
  event.preventDefault();const data=new FormData(form),display_name=String(data.get("display_name")||"").trim();if(!display_name)return;
  const button=form.querySelector('button[type="submit"]');button.disabled=true;
  try{const created=await window.monUnivers.createContact({display_name,email:String(data.get("email")||"").trim()||null,phone:String(data.get("phone")||"").trim()||null,company:String(data.get("company")||"").trim()||null,notes:String(data.get("notes")||"").trim()||null,source_app:"mon-nuage"});form.reset();selectedCentralContactId=created.id;notify("Contact enregistré dans le carnet central.");await renderContacts();}
  catch(error){notify("Création impossible : "+(error.message||error));}
  finally{button.disabled=false;}
 });}
 if(search&&!search.dataset.bound){search.dataset.bound="true";search.addEventListener("input",()=>{clearTimeout(window.__monNuageCentralContactsSearch);window.__monNuageCentralContactsSearch=setTimeout(()=>renderContacts(),220);});}
 if(!list.dataset.bound){list.dataset.bound="true";list.addEventListener("click",event=>{const button=event.target.closest("[data-open-central-contact]");if(!button)return;selectedCentralContactId=button.dataset.openCentralContact;renderContacts();});}
 const importButton=$("#contacts-import-open"),importInput=$("#contacts-vcf-file");
 if(importButton&&importInput&&!importButton.dataset.bound){importButton.dataset.bound="true";importButton.addEventListener("click",()=>importInput.click());}
 if(importInput&&!importInput.dataset.bound){importInput.dataset.bound="true";importInput.addEventListener("change",async()=>{const file=importInput.files?.[0];if(!file)return;const button=importButton;if(button)button.disabled=true;try{const module=await import("./assets/vcard-import.js");const incoming=module.parseVCardText(await file.text());if(!incoming.length)throw Error("Aucun contact valide trouvé dans ce fichier.");const existing=await window.monUnivers.listContacts();const knownEmails=new Set(existing.map(c=>String(c.email||"").trim().toLowerCase()).filter(Boolean));const knownPhones=new Set(existing.map(c=>String(c.phone||"").replace(/\D/g,"")).filter(Boolean));let created=0,duplicates=0;for(const contact of incoming){const email=String(contact.email||"").trim().toLowerCase(),phone=String(contact.phone||"").replace(/\D/g,"");if((email&&knownEmails.has(email))||(phone&&knownPhones.has(phone))){duplicates++;continue;}await window.monUnivers.createContact({...contact,source_app:"mon-nuage"});if(email)knownEmails.add(email);if(phone)knownPhones.add(phone);created++;}selectedCentralContactId=null;await renderContacts();notify(created+" contact(s) importé(s)"+(duplicates?" · "+duplicates+" doublon(s) ignoré(s)":"")+".");}catch(error){notify("Importation impossible : "+(error.message||error));}finally{importInput.value="";if(button)button.disabled=false;}});}
}
async function renderCentralContactDetail(contact,root){
 root.hidden=false;root.replaceChildren();
 const heading=document.createElement("div");heading.className="contact-detail-heading";
 const title=document.createElement("h2");title.textContent=contact.display_name;
 const coordinates=document.createElement("p");coordinates.textContent=[contact.email,contact.phone,contact.company,contact.job_title].filter(Boolean).join(" · ")||"Aucune coordonnée complémentaire";
 heading.append(title,coordinates);
 const actions=document.createElement("div");actions.className="feature-toolbar contact-quick-actions";
 if(contact.phone){
  const number=String(contact.phone).replace(/[^+\d]/g,"");
  const call=document.createElement("a");call.className="soft-action";call.href="tel:"+number;call.dataset.phoneCall="";call.dataset.phoneNumber=number;call.dataset.contactId=contact.id;call.dataset.contactName=contact.display_name;call.textContent="☎ Appeler";actions.append(call);
  const sms=document.createElement("a");sms.className="soft-action";sms.href="sms:"+number;sms.dataset.phoneSms="";sms.dataset.phoneNumber=number;sms.dataset.contactId=contact.id;sms.dataset.contactName=contact.display_name;sms.textContent="SMS";actions.append(sms);
 }
 if(contact.email){
  const email=document.createElement("button");email.type="button";email.className="soft-action";email.dataset.contactCompose="email";email.dataset.contactId=contact.id;email.textContent="✉ Courriel";actions.append(email);
 }
 const conversation=document.createElement("button");conversation.type="button";conversation.className="soft-action";conversation.dataset.contactCompose="conversation";conversation.dataset.contactId=contact.id;conversation.textContent="Conversation";actions.append(conversation);
 heading.append(actions);
 const extras=[...(Array.isArray(contact.addresses)?contact.addresses.map(address=>address?.formatted).filter(Boolean):[]),...(Array.isArray(contact.tags)&&contact.tags.length?["Étiquettes : "+contact.tags.join(" · ")]:[]),...(contact.notes?["Notes : "+contact.notes]:[]),...(Array.isArray(contact.social_links)?contact.social_links.map(link=>(link.label||"Lien")+" : "+(link.url||"")).filter(Boolean):[])];
 if(extras.length){const details=document.createElement("details");const summary=document.createElement("summary");summary.textContent="Informations complémentaires";details.append(summary);for(const value of extras){const line=document.createElement("p");line.textContent=value;details.append(line);}heading.append(details);}
 root.append(heading);
 const groups=[
  ["sms","SMS",event=>event.channel==="sms"],
  ["instant_message","Conversations",event=>event.channel==="instant_message"||event.channel==="rcs"],
  ["email","Courriels",event=>event.channel==="email"],
  ["phone_call","Appels",event=>event.channel==="phone_call"||event.channel==="video_call"],
  ["recordings","Enregistrements des communications",event=>event.channel==="voicemail"||event.event_type==="voicemail"||event.event_type==="transcription"||!!event.transcript_text||!!event.recording_storage_path||!!event.metadata?.recording_path||!!event.metadata?.audio_storage_path]
 ];
 try{
  const events=await window.monUnivers.listContactTimeline(contact.id);
  for(const [key,label,predicate] of groups){
   const rows=events.filter(predicate);const section=document.createElement("section");section.className="contact-history-section";
   const h=document.createElement("h3");h.textContent=label+" ("+rows.length+")";section.append(h);
   if(!rows.length){const empty=document.createElement("p");empty.className="feature-footnote";empty.textContent="Aucun élément enregistré.";section.append(empty);}
   for(const event of rows){
    const item=document.createElement("article");item.className="feature-card communication-history-item";
    const subject=document.createElement("b");subject.textContent=event.subject||label;
    const date=document.createElement("small");date.textContent=[event.direction==="incoming"?"Reçu":event.direction==="outgoing"?"Envoyé":"Échange",event.occurred_at?new Date(event.occurred_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR"):"",event.status||""].filter(Boolean).join(" · ");
    item.append(subject,date);
    if(event.body_text||event.preview){const body=document.createElement("p");body.textContent=event.body_text||event.preview;item.append(body);}
    if(event.transcript_text){const transcript=document.createElement("details");const summary=document.createElement("summary");summary.textContent="Consulter la retranscription";const text=document.createElement("p");text.textContent=event.transcript_text;transcript.append(summary,text);item.append(transcript);}
    const recordingPath=event.recording_storage_path||event.metadata?.recording_path||event.metadata?.audio_storage_path;
    if(recordingPath&&event.recording_consent_status==="granted"){
     const audio=document.createElement("audio");audio.controls=true;audio.preload="none";audio.setAttribute("aria-label","Enregistrement audio de la communication");
     window.monUnivers.downloadFile(recordingPath).then(file=>{if(file?.signedUrl)audio.src=file.signedUrl;}).catch(error=>{const note=document.createElement("small");note.textContent="Enregistrement audio indisponible : "+(error.message||error);item.append(note);});
     item.append(audio);
    }
    section.append(item);
   }
   root.append(section);
  }
 }catch(error){const notice=document.createElement("p");notice.className="notice-panel";notice.textContent="Historique central indisponible : "+(error.message||error);root.append(notice);}
}
async function renderPhoneWorkspace(){
 const contactsRoot=$("#phone-contact-list"),historyRoot=$("#phone-call-history"),search=$("#phone-contact-search");
 if(!contactsRoot||!historyRoot)return;
 const ready=await(window.monUniversReady||Promise.resolve(false));
 if(!ready||!window.monUnivers?.connected){contactsRoot.innerHTML='<div class="collection-empty"><b>Votre espace Téléphone</b><p>Votre carnet et vos communications apparaîtront ici.</p></div>';historyRoot.innerHTML='<div class="collection-empty"><b>Historique des appels</b><p>Vos événements téléphoniques apparaîtront ici.</p></div>';return;}
 let contacts=[];
 const paintContacts=()=>{
  const q=String(search?.value||"").trim().toLocaleLowerCase("fr");
  const rows=contacts.filter(c=>[c.display_name,c.phone,c.email].some(v=>String(v||"").toLocaleLowerCase("fr").includes(q)));
  contactsRoot.innerHTML=rows.map(c=>{
   const phone=String(c.phone||"").trim(),number=phone.replace(/[^+\d]/g,"");
   return '<article class="feature-card"><div class="feature-card-body"><h3>'+escapePhotoName(c.display_name)+'</h3><p>'+escapePhotoName(phone||c.email||"Aucun numéro enregistré")+'</p></div>'+(number?'<a class="soft-action" data-phone-call data-contact-id="'+escapePhotoName(c.id)+'" data-contact-name="'+escapePhotoName(c.display_name)+'" data-phone-number="'+escapePhotoName(number)+'" href="tel:'+number+'">☎ Appeler</a><a class="soft-action" data-phone-sms data-contact-id="'+escapePhotoName(c.id)+'" data-contact-name="'+escapePhotoName(c.display_name)+'" href="sms:'+number+'">Message SMS</a>':'<span class="feature-tag">Numéro manquant</span>')+'</article>';
  }).join("")||'<div class="collection-empty"><b>Aucun contact correspondant</b><p>Ajoutez un numéro dans Personnes & animaux pour pouvoir appeler ou envoyer un SMS.</p></div>';
 };
 try{
  contacts=await window.monUnivers.listContacts();
  paintContacts();
  if(search&&!search.dataset.bound){search.dataset.bound="true";search.addEventListener("input",paintContacts);}
  const events=await window.monUnivers.listCommunications({channel:"phone_call",limit:100});
  historyRoot.innerHTML=events.map(e=>'<article class="feature-card"><div class="feature-card-body"><h3>'+escapePhotoName(e.subject||"Appel")+'</h3><p>'+escapePhotoName(e.preview||e.status||"Événement téléphonique")+' · '+escapePhotoName(new Date(e.occurred_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR"))+'</p></div><span class="feature-tag">'+escapePhotoName(e.status||"Enregistré")+'</span></article>').join("")||'<div class="collection-empty"><b>Aucun appel enregistré</b><p>Les événements fournis par un service autorisé apparaîtront ici.</p></div>';
 }catch(error){contactsRoot.innerHTML='<div class="notice-panel"><b>Chargement impossible</b><p>'+escapePhotoName(error.message||String(error))+'</p></div>';}
}
let activeMessageConversationId = null;
let activeMessageConversationOwnerId = null;
let activeMessageContactId = null;
let messageMailAccounts = [];
let messageSignatures = {};
let messageRealtimeUnsubscribe = null;
let messageInvitationAttempted = false;
let messageRenderPromise = null;
let messageRenderPending = false;
let messageVoiceRecorder = null, messageVoiceStream = null, messageVoiceChunks = [], messageVoiceBlob = null;
let messageVoiceObjectUrl = null, messageVoiceTranscript = "", messageVoiceDuration = 0, messageVoiceStartedAt = 0, messageVoiceDiscardOnStop = false;
function updateMessageVoiceTranscript(){
 const node=$("#message-voice-transcript");if(!node)return;
 node.hidden=false;
 node.textContent=messageVoiceTranscript?"Transcription automatique : "+messageVoiceTranscript:"La transcription automatique sera générée après l’envoi.";
}
function resetMessageVoice(){
 if(messageVoiceRecorder&&messageVoiceRecorder.state==="recording"){messageVoiceDiscardOnStop=true;try{messageVoiceRecorder.stop();}catch{}return;}
 messageVoiceDiscardOnStop=false;
 if(messageVoiceStream)messageVoiceStream.getTracks().forEach(track=>track.stop());
 messageVoiceRecorder=null;messageVoiceStream=null;messageVoiceChunks=[];messageVoiceBlob=null;messageVoiceTranscript="";messageVoiceDuration=0;messageVoiceStartedAt=0;
 if(messageVoiceObjectUrl){URL.revokeObjectURL(messageVoiceObjectUrl);messageVoiceObjectUrl=null;}
 const preview=$("#message-voice-preview");if(preview){preview.pause();preview.removeAttribute("src");preview.hidden=true;}
 const transcript=$("#message-voice-transcript");if(transcript){transcript.textContent="";transcript.hidden=true;}
 const status=$("#message-voice-status");if(status)status.textContent="Aucun enregistrement vocal.";
 const start=$("#message-voice-start"),stop=$("#message-voice-stop");if(start)start.disabled=false;if(stop)stop.disabled=true;
}
async function startMessageVoiceRecording(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error("L’enregistrement audio n’est pas pris en charge par ce navigateur.");
 if(!window.isSecureContext)throw Error("L’enregistrement vocal nécessite une connexion HTTPS sécurisée.");
 resetMessageVoice();
 const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
 messageVoiceStream=stream;messageVoiceStartedAt=Date.now();messageVoiceChunks=[];
 const mimeType=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].find(type=>MediaRecorder.isTypeSupported?.(type));
 const recorder=mimeType?new MediaRecorder(stream,{mimeType}):new MediaRecorder(stream);messageVoiceRecorder=recorder;
 recorder.ondataavailable=event=>{if(event.data?.size)messageVoiceChunks.push(event.data);};
 recorder.onerror=()=>{const status=$("#message-voice-status");if(status)status.textContent="Une erreur est survenue pendant l’enregistrement.";};
 recorder.onstop=()=>{
  if(messageVoiceDiscardOnStop){
   messageVoiceDiscardOnStop=false;
   if(messageVoiceStream)messageVoiceStream.getTracks().forEach(track=>track.stop());
   messageVoiceStream=null;messageVoiceRecorder=null;messageVoiceChunks=[];messageVoiceBlob=null;messageVoiceTranscript="";messageVoiceDuration=0;messageVoiceStartedAt=0;
   if(messageVoiceObjectUrl){URL.revokeObjectURL(messageVoiceObjectUrl);messageVoiceObjectUrl=null;}
   const preview=$("#message-voice-preview");if(preview){preview.pause();preview.removeAttribute("src");preview.hidden=true;}
   const transcript=$("#message-voice-transcript");if(transcript){transcript.textContent="";transcript.hidden=true;}
   const status=$("#message-voice-status");if(status)status.textContent="Enregistrement annulé.";
   const start=$("#message-voice-start"),stop=$("#message-voice-stop");if(start)start.disabled=false;if(stop)stop.disabled=true;
   return;
  }
  messageVoiceDuration=Math.max(1,Math.round((Date.now()-messageVoiceStartedAt)/1000));
  messageVoiceBlob=new Blob(messageVoiceChunks,{type:recorder.mimeType||"audio/webm"});
  if(messageVoiceStream)messageVoiceStream.getTracks().forEach(track=>track.stop());
  messageVoiceStream=null;messageVoiceRecorder=null;
  const preview=$("#message-voice-preview");
  if(messageVoiceBlob.size&&preview){if(messageVoiceObjectUrl)URL.revokeObjectURL(messageVoiceObjectUrl);messageVoiceObjectUrl=URL.createObjectURL(messageVoiceBlob);preview.src=messageVoiceObjectUrl;preview.hidden=false;}
  updateMessageVoiceTranscript();
  const status=$("#message-voice-status");if(status)status.textContent=messageVoiceBlob.size?"Message vocal prêt · "+messageVoiceDuration+" s.":"Aucun son n’a été enregistré.";
  const start=$("#message-voice-start"),stop=$("#message-voice-stop");if(start)start.disabled=false;if(stop)stop.disabled=true;
 };
 recorder.start(250);
 const status=$("#message-voice-status");if(status)status.textContent="Enregistrement vocal en cours… Parlez près du microphone.";
 const start=$("#message-voice-start"),stop=$("#message-voice-stop");if(start)start.disabled=true;if(stop)stop.disabled=false;
}
function stopMessageVoiceRecording(){
 if(messageVoiceRecorder&&messageVoiceRecorder.state==="recording")messageVoiceRecorder.stop();
}
function bindMessageComposerActions(){
 const compose=$("#message-compose-form");
 if(!compose)return;
 const voiceStart=$("#message-voice-start"),voiceStop=$("#message-voice-stop");
 if(voiceStart&&!voiceStart.dataset.bound){voiceStart.dataset.bound="true";voiceStart.addEventListener("click",async()=>{voiceStart.disabled=true;try{await startMessageVoiceRecording();}catch(error){voiceStart.disabled=false;notify(error.message||"Impossible de démarrer l’enregistrement vocal.");}});}
 if(voiceStop&&!voiceStop.dataset.bound){voiceStop.dataset.bound="true";voiceStop.addEventListener("click",stopMessageVoiceRecording);}
 const saveDraftButton=$("#message-save-draft");
 if(saveDraftButton&&!saveDraftButton.dataset.bound){
  saveDraftButton.dataset.bound="true";
  saveDraftButton.addEventListener("click",async()=>{
   const mode=compose.querySelector('input[name="message-mode"]:checked')?.value||"sms";
   const field=compose.elements.namedItem("body_text"),body=String(field.value||"").trim();
   if(!body){notify("Écrivez un message avant de l’enregistrer.");return;}
   const contactId=$("#unified-message-contact")?.value||activeMessageContactId||"";
   const contact=(window.__monNuageContactsCache||[]).find(item=>item.id===contactId)||null;
   saveDraftButton.disabled=true;
   try{
    if(mode==="conversation"){
     if(!window.monUnivers?.connected)throw Error("Connectez-vous à Mon Univers pour enregistrer un brouillon de conversation.");
     if(!activeMessageConversationId||activeMessageContactId!==contactId){
      if(!contactId)throw Error("Choisissez un contact pour enregistrer ce brouillon de conversation.");
      const conversation=await window.monUnivers.createMessageConversation({title:contact?.display_name||"",conversation_type:"direct",contact_ids:[contactId]});
      activeMessageConversationId=conversation.id;activeMessageContactId=contactId;
     }
     await window.monUnivers.saveMessageDraft(activeMessageConversationId,body);
     await renderMessageWorkspace();
    }else{
     const draft={mode,body,contactId,phone:$("#message-sms-to")?.value||"",to:$("#message-email-to")?.value||"",cc:$("#message-email-cc")?.value||"",subject:$("#message-email-subject")?.value||"",savedAt:new Date().toISOString()};
     localStorage.setItem("mon-nuage-message-draft-v1",JSON.stringify(draft));
    }
    notify("Brouillon enregistré.");
   }catch(error){notify(error.message||"Enregistrement impossible.");}
   finally{saveDraftButton.disabled=false;}
  });
 }
 const deleteDraftButton=$("#message-delete-draft");
 if(deleteDraftButton&&!deleteDraftButton.dataset.bound){
  deleteDraftButton.dataset.bound="true";
  deleteDraftButton.addEventListener("click",async()=>{
   const mode=compose.querySelector('input[name="message-mode"]:checked')?.value||"sms",field=compose.elements.namedItem("body_text"),body=String(field.value||"").trim();
   deleteDraftButton.disabled=true;
   try{
    if(mode==="conversation"&&activeMessageConversationId&&window.monUnivers?.connected){const messages=await window.monUnivers.listConversationMessages(activeMessageConversationId);const draft=messages.find(message=>message.status==="draft"&&message.sender_user_id===window.monUnivers.user?.id&&message.body_text===body);if(draft)await window.monUnivers.deleteMessageDraft(draft.id);}
    field.value="";
    ["#message-sms-to","#message-email-to","#message-email-cc","#message-email-subject"].forEach(selector=>{const input=$(selector);if(input)input.value="";});
    try{localStorage.removeItem("mon-nuage-message-draft-v1");}catch{}
    if(mode==="conversation"&&activeMessageConversationId)await renderMessageWorkspace();
    notify("Brouillon supprimé.");
   }catch(error){notify(error.message||"Suppression impossible.");}
   finally{deleteDraftButton.disabled=false;}
  });
 }
}
function bindMessageComposerMode(){
 const compose=$("#message-compose-form");
 if(!compose)return;
 const modeBoxes=[...compose.querySelectorAll('input[name="message-mode"]')];
 const sync=()=>{
  const selected=modeBoxes.find(box=>box.checked)?.value||"sms";
  $("#unified-sms-fields")?.toggleAttribute("hidden",selected!=="sms");
  $("#unified-email-fields")?.toggleAttribute("hidden",selected!=="email");
  if(selected==="email"&&window.monUnivers?.connected)loadUnifiedMailAccounts();
 };
 if(!compose.dataset.modeBound){
  compose.dataset.modeBound="true";
  modeBoxes.forEach(box=>box.addEventListener("change",()=>{
   if(box.checked)modeBoxes.forEach(other=>{if(other!==box)other.checked=false;});
   if(!modeBoxes.some(item=>item.checked)){const sms=modeBoxes.find(item=>item.value==="sms");if(sms)sms.checked=true;}
   sync();
  }));
 }
 if(!compose.dataset.draftRestored){
  compose.dataset.draftRestored="true";
  try{
   const draft=JSON.parse(localStorage.getItem("mon-nuage-message-draft-v1")||"null");
   if(draft){
    const mode=modeBoxes.find(box=>box.value===draft.mode);if(mode)mode.checked=true;
    const field=compose.elements.namedItem("body_text");if(field)field.value=String(draft.body||"");
    const contact=$("#unified-message-contact");if(contact&&draft.contactId)contact.value=draft.contactId;
    const values={"#message-sms-to":draft.phone,"#message-email-to":draft.to,"#message-email-cc":draft.cc,"#message-email-subject":draft.subject};
    Object.entries(values).forEach(([selector,value])=>{const node=$(selector);if(node)node.value=String(value||"");});
   }
  }catch(error){console.warn("Brouillon local illisible",error);}
 }
 sync();
 bindMessageComposerActions();
}
function renderMessageWorkspace(){
 if(messageRenderPromise){messageRenderPending=true;return messageRenderPromise;}
 messageRenderPromise=(async()=>{
  do{messageRenderPending=false;await renderMessageWorkspaceNow();}while(messageRenderPending);
 })().finally(()=>{messageRenderPromise=null;});
 return messageRenderPromise;
}
async function renderMessageInvitations(){
 const root=$("#message-invitations"),inviteForm=$("#message-invite-form");
 const ownerView=!!activeMessageConversationId&&activeMessageConversationOwnerId===window.monUnivers?.user?.id;
 if(inviteForm)inviteForm.hidden=!ownerView;
 if(root)root.hidden=!ownerView;
 if(!root||!ownerView||!window.monUnivers?.connected){if(root)root.replaceChildren();return;}
 try{
  const invitations=await window.monUnivers.listMessageInvitations(activeMessageConversationId);
  root.innerHTML=invitations.map(inv=>{
   const state=inv.accepted_at?"Acceptée":inv.revoked_at?"Révoquée":new Date(inv.expires_at).getTime()<Date.now()?"Expirée":"En attente";
   const canRevoke=!inv.accepted_at&&!inv.revoked_at&&new Date(inv.expires_at).getTime()>Date.now();
   return '<article class="feature-card"><b>'+escapePhotoName(inv.invited_email)+'</b><small>'+state+' · expiration '+escapePhotoName(new Date(inv.expires_at).toLocaleDateString(window.monNuageI18n?.locale||"fr-FR"))+'</small>'+(canRevoke?'<button type="button" class="soft-action" data-revoke-invitation="'+escapePhotoName(inv.id)+'">Révoquer le lien</button>':'')+'</article>';
  }).join("")||'<div class="collection-empty"><b>Aucune invitation</b><p>Les invitations de cette conversation apparaîtront ici.</p></div>';
 }catch(error){root.textContent="Impossible de charger les invitations : "+(error.message||error);}
}
let messageMailMessages=[];
async function renderMailMessageDetail(message){
 const thread=$("#message-thread");if(!thread)return;
 thread.replaceChildren();
 const card=document.createElement("article");card.className="feature-card mail-message-detail";
 const title=document.createElement("h2");title.textContent=message.subject||"(Sans objet)";
 const from=document.createElement("p");from.textContent="De : "+[message.from_name,message.from_email].filter(Boolean).join(" · ");
 const to=document.createElement("p");to.textContent="À : "+(Array.isArray(message.to_addresses)?message.to_addresses.map(x=>x.email||x.name||"").filter(Boolean).join(", "):"");
 const date=document.createElement("small");date.textContent=message.received_at?new Date(message.received_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR"):"";
 const body=document.createElement("p");body.style.whiteSpace="pre-wrap";body.textContent=message.body_text||message.preview||"Contenu du courriel indisponible.";
 card.append(title,from,to,date,body);
 const attachments=Array.isArray(message.mail_attachments)?message.mail_attachments:[];
 if(attachments.length){const heading=document.createElement("b");heading.textContent="Pièces jointes";card.append(heading);for(const file of attachments){const line=document.createElement("p");line.textContent="📎 "+file.file_name+" · "+Math.max(1,Math.round(Number(file.size_bytes||0)/1024))+" Ko";card.append(line);}}
 thread.append(card);
}
async function renderMailInbox(sync=false){
 const root=$("#message-mail-list");if(!root)return;
 const button=$("#message-mail-refresh");if(button)button.disabled=true;
 try{
  messageMailAccounts=await window.monUnivers.listMailAccounts();
  const accountSelect=$("#message-mail-account");
  if(accountSelect){
   const selectedAccount=accountSelect.value;
   accountSelect.replaceChildren(new Option("Choisir une adresse connectée",""));
   messageMailAccounts.filter(account=>account.connection_status==="connected").forEach(account=>accountSelect.add(new Option(account.account_email+" · "+(account.mailbox_type==="professional"?"Professionnel":"Personnel"),account.id)));
   accountSelect.value=messageMailAccounts.some(account=>account.id===selectedAccount&&account.connection_status==="connected")?selectedAccount:"";
   try{const preferences=await window.monUnivers.getMailPreferences();messageSignatures=preferences.signatures||{};}catch(error){console.warn("Signatures courriel indisponibles",error);}
  }
  const active=messageMailAccounts.filter(account=>account.connection_status==="connected"&&["gmail","microsoft","yahoo"].includes(account.provider));
  if(sync){for(const account of active){try{await window.monUnivers.syncMailAccount(account.id);}catch(error){console.warn("Synchronisation courriel impossible pour "+account.account_email,error);}}}
  messageMailMessages=await window.monUnivers.listMailMessages(100);
  root.replaceChildren();
  if(!messageMailAccounts.length){const empty=document.createElement("div");empty.className="collection-empty";empty.textContent="Aucune adresse courriel connectée. Les comptes existants peuvent être gérés depuis Mon Univers.";root.append(empty);return;}
  if(!messageMailMessages.length){const empty=document.createElement("div");empty.className="collection-empty";empty.textContent="Aucun courriel synchronisé pour le moment. Utilisez Synchroniser pour actualiser vos boîtes.";root.append(empty);return;}
  for(const message of messageMailMessages){
   const item=document.createElement("button");item.type="button";item.className="feature-card mail-message-choice";item.dataset.openMailMessage=message.id;
   const subject=document.createElement("b");subject.textContent=message.subject||"(Sans objet)";
   const sender=document.createElement("small");sender.textContent=[message.from_name,message.from_email].filter(Boolean).join(" · ")||"Expéditeur inconnu";
   const preview=document.createElement("p");preview.textContent=message.preview||"";
   const when=document.createElement("small");when.textContent=message.received_at?new Date(message.received_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR"):"";
   item.append(subject,sender,preview,when);root.append(item);
  }
  if(!root.dataset.bound){root.dataset.bound="true";root.addEventListener("click",event=>{const item=event.target.closest("[data-open-mail-message]");if(!item)return;const message=messageMailMessages.find(row=>row.id===item.dataset.openMailMessage);if(message)renderMailMessageDetail(message);});}
 }catch(error){root.innerHTML='<div class="notice-panel"><b>Boîte courriel indisponible</b><p>'+escapePhotoName(error.message||String(error))+'</p></div>';}
 finally{if(button)button.disabled=false;}
}
async function renderMessageWorkspaceNow(){
 const root=$("#message-thread");
 if(!root)return;
 if(!root.dataset.draftDeleteBound){root.dataset.draftDeleteBound="true";root.addEventListener("click",async event=>{const button=event.target.closest("[data-delete-message-draft]");if(!button)return;button.disabled=true;try{await window.monUnivers.deleteMessageDraft(button.dataset.deleteMessageDraft);await renderMessageWorkspace();notify("Brouillon supprimé.");}catch(error){notify(error.message||"Suppression impossible.");button.disabled=false;}});}
 const ready=await(window.monUniversReady||Promise.resolve(false));
 if(!ready||!window.monUnivers?.connected){
  const list=$("#message-conversation-list"),create=$("#message-conversation-form"),invite=$("#message-invite-form"),invitations=$("#message-invitations");
  if(list)list.innerHTML='<div class="collection-empty"><b>Vos conversations</b><p>Votre liste de conversations apparaîtra ici.</p></div>';
  if(root)root.innerHTML='<div class="collection-empty"><b>Le cadre des échanges</b><p>Vos messages apparaîtront ici.</p></div>';
  if(create)create.hidden=true;if(invite)invite.hidden=true;if(invitations){invitations.hidden=true;invitations.replaceChildren();}
  return;
 }
 if(!messageInvitationAttempted){
  messageInvitationAttempted=true;
  const invitationToken=new URLSearchParams(window.location.hash.slice(1)).get("invitation");
  if(invitationToken){
   try{
    const accepted=await window.monUnivers.acceptMessageInvitation(invitationToken);
    activeMessageConversationId=accepted?.conversation?.id||null;
    const cleanUrl=new URL(window.location.href);cleanUrl.hash="";window.history.replaceState({},document.title,cleanUrl.toString());
    notify("Invitation acceptée. La conversation est maintenant accessible.");
   }catch(error){notify(error.message||"Impossible d'accepter l'invitation.");}
  }
 }
 if(!messageRealtimeUnsubscribe&&typeof window.monUnivers.subscribeMessageChanges==="function"){
  messageRealtimeUnsubscribe=window.monUnivers.subscribeMessageChanges(()=>{renderMessageWorkspace();});
 }
 const list=$("#message-conversation-list"),thread=$("#message-thread"),createForm=$("#message-conversation-form"),compose=$("#message-compose-form");
 try{
  const conversations=await window.monUnivers.listMessageConversations();
  await renderMailInbox(false);
  if(!activeMessageConversationId||!conversations.some(c=>c.id===activeMessageConversationId))activeMessageConversationId=conversations[0]?.id||null;
  const activeConversation=conversations.find(c=>c.id===activeMessageConversationId);
  activeMessageConversationOwnerId=activeConversation?.owner_id||null;
  activeMessageContactId=activeConversation?.mon_nuage_conversation_participants?.find(participant=>participant.contact_id)?.contact_id||null;
  if(createForm)createForm.hidden=window.monUnivers.accessLevel==="viewer";
  if(list){
   list.innerHTML=conversations.map(c=>'<button type="button" class="feature-card message-conversation-choice'+(c.id===activeMessageConversationId?' active':'')+'" data-message-conversation="'+escapePhotoName(c.id)+'"><b>'+escapePhotoName(c.title||"Conversation")+'</b><small>'+escapePhotoName(c.conversation_type==="group"?"Groupe":c.conversation_type==="notes"?"Notes":"Conversation")+' · '+(c.last_message_at?escapePhotoName(new Date(c.last_message_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR")):"Nouvelle")+'</small>'+(Number(c.unread_count)>0?'<span class="feature-tag">'+Number(c.unread_count)+' non lu(s)</span>':'')+'</button>').join("")||'<div class="collection-empty"><b>Aucune conversation</b><p>Vos échanges apparaîtront ici.</p></div>';
  }
  if(thread){
   if(!activeMessageConversationId){thread.innerHTML='<div class="collection-empty"><b>Le cadre des échanges</b><p>Vos messages apparaîtront ici.</p></div>';}
   else{
    const messages=await window.monUnivers.listConversationMessages(activeMessageConversationId);
    thread.innerHTML=messages.map(m=>{
     const sender=(m.sender_user_id&&m.sender_user_id===window.monUnivers.user?.id)||(!m.sender_user_id&&m.sender_kind==="owner")?"Vous":"Participant";
     const status=m.status==="draft"?"Brouillon — non envoyé":m.status==="sent"?"Envoyé dans Mon Nuage":m.status;
     const readCount=Array.isArray(m.read_receipts)?m.read_receipts.filter(r=>r.user_id!==m.sender_user_id).length:0;
     const readLabel=m.sender_user_id===window.monUnivers.user?.id&&readCount>0?" · Lu par "+readCount+" participant(s)":"";
     const deleteDraft=m.status==="draft"&&m.sender_user_id===window.monUnivers.user?.id?'<button type="button" class="soft-action" data-delete-message-draft="'+escapePhotoName(m.id)+'">Supprimer le brouillon</button>':"";
     const audioUrl=typeof m.metadata?.audio_url==="string"?m.metadata.audio_url:"",transcript=typeof m.metadata?.audio_transcript==="string"?m.metadata.audio_transcript:"";
     const audio=audioUrl?'<audio controls preload="none" src="'+escapePhotoName(audioUrl)+'"></audio>':"";
     const transcriptBlock=transcript?'<details><summary>Transcription du message vocal</summary><p>'+escapePhotoName(transcript)+'</p></details>':"";
     return '<article class="feature-card message-bubble"><p>'+escapePhotoName(m.body_text)+'</p>'+audio+transcriptBlock+'<small>'+sender+' · '+escapePhotoName(new Date(m.created_at).toLocaleString(window.monNuageI18n?.locale||"fr-FR"))+' · '+escapePhotoName(status+readLabel)+'</small>'+deleteDraft+'</article>';
    }).join("")||'<div class="collection-empty"><b>Conversation créée</b><p>Écrivez votre premier message ci-dessous.</p></div>';
   }
   requestAnimationFrame(()=>{thread.scrollTop=thread.scrollHeight;});
  }
 }catch(error){
  const detail=escapePhotoName(error.message||String(error));
  root.innerHTML='<div class="notice-panel"><b>Messagerie indisponible</b><p>'+detail+'</p></div>';
  if(list)list.innerHTML='<div class="notice-panel"><b>Chargement impossible</b><p>'+detail+'</p></div>';
 }
 await renderMessageInvitations();
 const mailRefresh=$("#message-mail-refresh");
 if(mailRefresh&&!mailRefresh.dataset.bound){mailRefresh.dataset.bound="true";mailRefresh.addEventListener("click",async()=>{await renderMailInbox(true);notify("Boîtes courriel actualisées.");});}
 const contacts=await window.monUnivers.listContacts().catch(()=>[]);
 window.__monNuageContactsCache=contacts;
 const contactPicker=$("#message-contact-picker");
 if(contactPicker){
  const selectedContact=contactPicker.value;
  contactPicker.replaceChildren(new Option("Aucun contact (conversation personnelle)",""));
  contacts.forEach(c=>contactPicker.add(new Option(c.display_name,c.id)));
  contactPicker.value=contacts.some(c=>c.id===selectedContact)?selectedContact:"";
 }
 const unifiedContactPicker=$("#unified-message-contact");
 if(unifiedContactPicker){
  const selected=unifiedContactPicker.value;
  unifiedContactPicker.replaceChildren(new Option("Choisir un contact",""));
  contacts.forEach(contact=>unifiedContactPicker.add(new Option(contact.display_name,contact.id)));
  unifiedContactPicker.value=contacts.some(contact=>contact.id===selected)?selected:(contacts.some(contact=>contact.id===activeMessageContactId)?activeMessageContactId:"");
 }
 const composerContact=$("#unified-message-contact");
 if(composerContact&&!composerContact.dataset.bound){
  composerContact.dataset.bound="true";
  composerContact.addEventListener("change",()=>{
   const selected=contacts.find(contact=>contact.id===composerContact.value);
   if(selected){
    const phone=$("#message-sms-to"),email=$("#message-email-to");
    if(phone)phone.value=selected.phone||"";
    if(email)email.value=selected.email||"";
   }
  });
 }
 if(list&&!list.dataset.bound){
  list.dataset.bound="true";
  list.addEventListener("click",event=>{const button=event.target.closest("[data-message-conversation]");if(!button)return;activeMessageConversationId=button.dataset.messageConversation;renderMessageWorkspace();});
 }
 if(createForm&&!createForm.dataset.bound){
  createForm.dataset.bound="true";
  createForm.addEventListener("submit",async event=>{
   event.preventDefault();const title=String(createForm.elements.namedItem("title").value||"").trim();
   const contactId=String(createForm.elements.namedItem("contact_id").value||"");
   const button=createForm.querySelector('button[type="submit"]');if(button)button.disabled=true;
   try{const c=await window.monUnivers.createMessageConversation({title,conversation_type:"direct",contact_ids:contactId?[contactId]:[]});activeMessageConversationId=c.id;activeMessageContactId=contactId||null;createForm.reset();await renderMessageWorkspace();}
   catch(error){notify(error.message||"Création impossible.");}
   finally{if(button)button.disabled=false;}
  });
 }
 bindMessageComposerMode();
 if(compose&&!compose.dataset.bound){
  compose.dataset.bound="true";
  compose.addEventListener("submit",async event=>{
   event.preventDefault();
    if(messageVoiceBlob&&!messageVoiceBlob.size)messageVoiceBlob=null;
    const field=compose.elements.namedItem("body_text"),body=String(field.value||"").trim();if(!body&&!messageVoiceBlob)return;
   const mode=compose.querySelector('input[name="message-mode"]:checked')?.value||"sms";
   const contactId=$("#unified-message-contact")?.value||activeMessageContactId||"";
   const contact=(window.__monNuageContactsCache||[]).find(item=>item.id===contactId)||null;
   const button=compose.querySelector('button[type="submit"]');if(button)button.disabled=true;
   try{
    if(messageVoiceBlob&&mode!=="conversation")throw Error("Les messages vocaux sont disponibles dans les conversations Mon Nuage.");
    if(mode==="sms"){
     const phone=String($("#message-sms-to")?.value||contact?.phone||"").trim();
     const cleanPhone=phone.replace(/[^+\d]/g,"");
     if(!cleanPhone)throw Error("Choisissez un contact avec un numéro ou saisissez un numéro de téléphone.");
     await recordCommunicationIntent({channel:"sms",event_type:"message",direction:"outgoing",status:"queued",subject:"SMS préparé vers "+cleanPhone,preview:"Ouverture du composeur SMS natif ; envoi non confirmé.",body_text:body,source_provider:"native_sms_composer",metadata:{phone:cleanPhone,contact_id:contactId||null,initiated_from:"mon-nuage-unified-messages"}});
     await window.MonNuageNative?.composeSms({phone:cleanPhone,body});
     field.value="";notify("Le composeur SMS est ouvert. L’envoi sera confirmé par votre téléphone.");
    }else if(mode==="email"){
     const to=String($("#message-email-to")?.value||contact?.email||"").trim();
     const cc=String($("#message-email-cc")?.value||"").trim();
     const subject=String($("#message-email-subject")?.value||"").trim();
     const connectionId=String($("#message-mail-account")?.value||"");
     if(!connectionId)throw Error("Aucune adresse d’envoi sélectionnée. Connectez d’abord une adresse courriel.");
     if(!to||!subject)throw Error("Indiquez le destinataire et l’objet du courriel.");
     const account=messageMailAccounts.find(item=>item.id===connectionId);
     const profile=messageSignatures[account?.account_email?.toLowerCase()]||messageSignatures.all||{};
     const signature=[profile.name,profile.title,profile.phone,profile.website,profile.text].filter(Boolean).join("\n");
     const finalBody=signature?body+"\n\n"+signature:body;
     const sent=await window.monUnivers.sendMail({connection_id:connectionId,to,cc,subject,body:finalBody});
     field.value="";$("#message-email-subject").value="";$("#message-email-to").value="";$("#message-email-cc").value="";
     try{
      if(contactId&&sent.communication_event_id)await window.monUnivers.linkCommunicationContact(sent.communication_event_id,contactId,"recipient");
      if(sent.communication_index_warning)throw Error(sent.communication_index_warning);
      notify("Courriel envoyé et rattaché à l’historique central.");
     }catch(historyError){console.warn("Courriel envoyé, mais historique du contact non lié :",historyError);notify("Courriel envoyé. L’ajout à l’historique du contact reste à synchroniser.");}
    }else{
     if(!activeMessageConversationId||activeMessageContactId!==contactId){
      if(!contactId)throw Error("Choisissez un contact pour démarrer une conversation.");
      const conversation=await window.monUnivers.createMessageConversation({title:contact?.display_name||"",conversation_type:"direct",contact_ids:[contactId]});
      activeMessageConversationId=conversation.id;activeMessageContactId=contactId;
     }
      const wasVoiceMessage=!!messageVoiceBlob;
      let voiceUpload=null,voiceMetadata={};
      if(wasVoiceMessage){
       const mime=messageVoiceBlob.type||"audio/webm",extension=mime.includes("mp4")?"m4a":mime.includes("ogg")?"ogg":"webm";
       const voiceFile=new File([messageVoiceBlob],"message-vocal-"+Date.now()+"."+extension,{type:mime,lastModified:Date.now()});
       voiceUpload=await window.monUnivers.importFile(voiceFile);
       voiceMetadata={audio_storage_path:voiceUpload.path,audio_mime_type:mime,audio_duration_seconds:messageVoiceDuration,audio_transcript:messageVoiceTranscript};
       const voiceStatus=$("#message-voice-status");if(voiceStatus)voiceStatus.textContent="Transcription automatique en cours…";
       try{
        const language=await window.monUnivers.getCentralLanguage().catch(()=>"fr");
        const transcription=await window.monUnivers.transcribeCommunicationAudio(voiceUpload.path,mime,language);
        messageVoiceTranscript=String(transcription.transcript||"").trim();
        voiceMetadata.audio_transcript=messageVoiceTranscript;
        updateMessageVoiceTranscript();
        if(voiceStatus)voiceStatus.textContent="Message vocal transcrit automatiquement.";
       }catch(transcriptionError){
        console.warn("Transcription automatique indisponible :",transcriptionError);
        if(voiceStatus)voiceStatus.textContent="Audio conservé ; transcription automatique indisponible pour le moment.";
       }
      }
      const sentMessage=await window.monUnivers.sendMessage(activeMessageConversationId,body||"Message vocal",voiceMetadata);
      let historySaved=true;
      try{
       const created=await window.monUnivers.createCommunicationEvent(wasVoiceMessage?{channel:"voicemail",event_type:"voicemail",direction:"outgoing",status:"sent",subject:"Message vocal",preview:messageVoiceTranscript||"Message vocal",body_text:body||"Message vocal",transcript_text:messageVoiceTranscript,recording_storage_path:voiceUpload.path,recording_consent_status:"granted",duration_seconds:messageVoiceDuration,source_provider:"mon-nuage-voice-message",metadata:{conversation_id:activeMessageConversationId,contact_id:contactId||null,message_id:sentMessage?.id,audio_mime_type:messageVoiceBlob.type||"audio/webm"}}:{channel:"instant_message",event_type:"message",direction:"internal",status:"sent",body_text:body,preview:body.slice(0,300),source_provider:"mon-nuage-conversation",metadata:{conversation_id:activeMessageConversationId,contact_id:contactId||null}});
       if(contactId&&created?.id)await window.monUnivers.linkCommunicationContact(created.id,contactId,"participant");
      }catch(historyError){historySaved=false;console.warn("Message envoyé mais historique contact non lié :",historyError);}
      field.value="";if(wasVoiceMessage)resetMessageVoice();await renderMessageWorkspace();
      notify(wasVoiceMessage?(historySaved?"Message vocal envoyé et enregistré dans l’historique central.":"Message vocal envoyé ; son ajout à l’historique central reste à synchroniser."):"Message envoyé dans votre conversation.");
    }
   }catch(error){notify(error.message||"Envoi impossible.");}
   finally{if(button)button.disabled=false;}
  });
 }
 const inviteForm=$("#message-invite-form");
 if(inviteForm&&!inviteForm.dataset.bound){
  inviteForm.dataset.bound="true";
  inviteForm.addEventListener("submit",async event=>{
   event.preventDefault();if(!activeMessageConversationId){notify("Sélectionnez une conversation à partager.");return;}
   const field=inviteForm.elements.namedItem("email"),email=String(field.value||"").trim();
   const button=inviteForm.querySelector('button[type="submit"]');if(button)button.disabled=true;
   try{
    const invitation=await window.monUnivers.createMessageInvitation(activeMessageConversationId,email);
    inviteForm.reset();
    await renderMessageInvitations();
    const box=$("#message-invitations");
    if(box){const link=document.createElement("input");link.type="text";link.readOnly=true;link.value=invitation.link;link.setAttribute("aria-label","Lien d'invitation à copier");box.prepend(link);
     const copy=document.createElement("button");copy.type="button";copy.className="soft-action";copy.textContent="Copier le lien d'invitation";copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(invitation.link);notify("Lien d'invitation copié.");}catch{link.focus();link.select();notify("Sélectionnez le lien pour le copier.");}});box.prepend(copy);
    }
    notify("Lien créé. Il est valable 7 jours et réservé à ce compte Mon Univers.");
   }catch(error){notify(error.message||"Création de l'invitation impossible.");}
   finally{if(button)button.disabled=false;}
  });
 }
 const invitationsRoot=$("#message-invitations");
 if(invitationsRoot&&!invitationsRoot.dataset.bound){
  invitationsRoot.dataset.bound="true";
  invitationsRoot.addEventListener("click",async event=>{
   const button=event.target.closest("[data-revoke-invitation]");if(!button)return;
   button.disabled=true;try{await window.monUnivers.revokeMessageInvitation(button.dataset.revokeInvitation);await renderMessageInvitations();notify("Invitation révoquée.");}
   catch(error){notify(error.message||"Révocation impossible.");}finally{button.disabled=false;}
  });
 }
 const smsForm=$("#sms-compose-form"),smsPicker=$("#sms-contact-picker");
 if(smsForm&&smsPicker){
  const selectedContact=smsPicker.value;
  const phoneContacts=contacts.filter(c=>String(c.phone||"").trim());
  smsPicker.replaceChildren(new Option("Choisir un contact (facultatif)",""));
  phoneContacts.forEach(c=>smsPicker.add(new Option(c.display_name+" · "+c.phone,c.id)));
  smsPicker.value=phoneContacts.some(c=>c.id===selectedContact)?selectedContact:"";
  if(!smsPicker.dataset.contactBound){
   smsPicker.onchange=()=>{const contact=contacts.find(item=>item.id===smsPicker.value);if(!contact)return;smsForm.elements.namedItem("phone").value=contact.phone;smsForm.dataset.contactId=contact.id;};
   smsForm.elements.namedItem("phone").oninput=()=>{const contact=contacts.find(item=>item.id===smsForm.dataset.contactId);if(contact&&smsForm.elements.namedItem("phone").value!==contact.phone){smsForm.dataset.contactId="";smsPicker.value="";}};
   smsPicker.dataset.contactBound="true";
  }
 }
 if(smsForm&&!smsForm.dataset.bound){smsForm.dataset.bound="true";smsForm.addEventListener("submit",async event=>{event.preventDefault();const number=String(smsForm.elements.namedItem("phone").value||"").trim(),body=String(smsForm.elements.namedItem("body").value||"");if(!number){notify("Saisissez un numéro de téléphone.");return;}const cleanNumber=number.replace(/[^+\d]/g,"");if(!cleanNumber){notify("Le numéro de téléphone est invalide.");return;}const contactId=smsForm.dataset.contactId||"";const button=smsForm.querySelector('button[type="submit"]');if(button)button.disabled=true;const saved=await recordCommunicationIntent({channel:"sms",event_type:"message",direction:"outgoing",status:"queued",subject:"SMS préparé vers "+cleanNumber,preview:"SMS préparé dans l’application native ; envoi non confirmé.",body_text:body,source_provider:"native_sms_composer",metadata:{phone:cleanNumber,contact_id:contactId||null,initiated_from:"mon-nuage-pwa"}});if(!saved)notify("Le SMS va s’ouvrir, mais son inscription dans l’historique a échoué.");try{await window.MonNuageNative?.composeSms({phone:cleanNumber,body});}catch(error){notify(error.message||"Impossible d'ouvrir les SMS.");}finally{if(button)button.disabled=false;}});}
}

function renderPage(name){
 const p=pages[name],root=$("#generic-content");
 if(!p||!root){if(root)root.innerHTML='<div class="notice-panel"><b>Rubrique indisponible</b><p>Cette page ne possède pas de contenu valide.</p></div>';return}
 try{
  $("#generic-title").innerHTML=p.title+'<span>.</span>';
  $("#generic-subtitle").textContent=p.subtitle;
  root.innerHTML='<div class="feature-eyebrow">'+p.kicker+'</div>'+p.html();
  if(name==="collections")renderCollections();
  if(name==="contacts")renderContacts();
  if(name==="phone")renderPhoneWorkspace();
  if(name==="documents")renderDocuments();
  if(name==="documents"){
   const scan=$("#scan-file-duplicates"),output=$("#file-duplicate-results");
   scan?.addEventListener("click",async()=>{
    scan.disabled=true;output.textContent="Comparaison des empreintes SHA-256…";
    try{
     const groups=await window.monUnivers.findDuplicateFiles();
     output.replaceChildren();
     if(!groups.length){output.textContent="Aucun doublon exact détecté parmi les fichiers indexés.";return;}
     for(const group of groups){
      const box=document.createElement("article");box.className="feature-card";
      const title=document.createElement("h3");title.textContent=group.files.length+" copies strictement identiques";
      const detail=document.createElement("p");detail.textContent=group.files.map(file=>file.name+" · "+photoSize(file.size)).join(" / ");
      const note=document.createElement("small");note.textContent="Aucune copie n’a été supprimée. Vérifiez les collections et les associations avant toute suppression.";
      box.append(title,detail,note);output.append(box);
     }
    }catch(error){output.textContent="Analyse indisponible : "+(error.message||error);}
    finally{scan.disabled=false;}
   });
  }
  if(name==="people")renderPeopleCategories();
  if(name==="people"){
   import("./assets/contact-search.js").catch(error=>console.warn("Recherche de contacts indisponible",error));
   import("./assets/advanced-photo-tools.js").then(module=>module.mountAdvancedPhotoTools(root)).catch(error=>{
    const host=$("#face-analysis");if(host)host.textContent="Outils avancés indisponibles : "+(error.message||error);
   });
  }
  if(name==="people"){
   const archivedButton=$("#contacts-show-archived"),archivedRoot=$("#archived-contact-list");
   archivedButton?.addEventListener("click",async()=>{
    archivedButton.disabled=true;archivedRoot.textContent="Chargement des fiches archivées…";
    try{
     const rows=await window.monUnivers.listContacts("",true),archived=rows.filter(c=>c.archived_at);
     archivedRoot.replaceChildren();
     if(!archived.length){archivedRoot.textContent="Aucune fiche archivée.";return;}
     for(const contact of archived){
      const card=document.createElement("article");card.className="feature-card";
      const title=document.createElement("h3");title.textContent=contact.display_name;
      const info=document.createElement("p");info.textContent=[contact.email,contact.phone].filter(Boolean).join(" · ")||"Fiche archivée";
      const restore=document.createElement("button");restore.type="button";restore.className="soft-action";restore.textContent="Restaurer cette fiche";
      restore.addEventListener("click",async()=>{restore.disabled=true;try{await window.monUnivers.restoreContact(contact.id);notify("Contact restauré dans le carnet.");await renderPeopleCategories();archivedButton.click();}catch(error){notify("Restauration impossible : "+(error.message||error));restore.disabled=false;}});
      card.append(title,info,restore);archivedRoot.append(card);
     }
    }catch(error){archivedRoot.textContent="Archives indisponibles : "+(error.message||error);}
    finally{archivedButton.disabled=false;}
   });
  }
  $$("[data-not-ready]").forEach(b=>b.addEventListener("click",()=>notify(b.dataset.notReady)));
  $(".theme-choice").forEach(b=>b.addEventListener("click",async()=>{applyTheme(b.dataset.theme);try{await window.monUnivers.setPreference("appearance-theme",b.dataset.theme);notify("Ambiance enregistrée dans Mon Univers.")}catch(error){notify("Ambiance appliquée ici, mais non enregistrée : "+(error.message||error))}}));
  $("#theme-reset")?.addEventListener("click",async()=>{applyTheme("sky");try{await window.monUnivers.setPreference("appearance-theme","sky");notify("Ambiance bleu pastel enregistrée.")}catch(error){notify("Réinitialisation non enregistrée : "+(error.message||error))}});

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
 if(name==="messages"){bindMessageComposerMode();renderMessageWorkspace();}
 $("#crumb").textContent=names[name];
 window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",e=>{const target=e.target.closest("[data-view],[data-go]");if(!target)return;const name=target.dataset.view||target.dataset.go;if(name&&names[name]){e.preventDefault();show(name)}});
window.addEventListener("focus",()=>{const active=document.querySelector(".nav.active")?.dataset.view;if(active==="phone")renderPhoneWorkspace();else if(active==="messages")renderMessageWorkspace();});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState!=="visible")return;const active=document.querySelector(".nav.active")?.dataset.view;if(active==="phone")renderPhoneWorkspace();else if(active==="messages")renderMessageWorkspace();});
async function loadUnifiedMailAccounts(){
 const select=$("#message-mail-account");if(!select||select.dataset.loaded==="true")return;
 select.dataset.loaded="true";select.replaceChildren(new Option("Chargement des adresses…",""));
 try{
  messageMailAccounts=await window.monUnivers.listMailAccounts();
  select.replaceChildren(new Option("Choisir une adresse connectée",""));
  messageMailAccounts.filter(account=>account.connection_status==="connected").forEach(account=>select.add(new Option(account.account_email+" · "+(account.mailbox_type==="professional"?"Professionnel":"Personnel"),account.id)));
  const preferences=await window.monUnivers.getMailPreferences();messageSignatures=preferences.signatures||{};
  if(select.options.length===1){select.add(new Option("Aucune adresse connectée",""));notify("Aucune adresse courriel connectée pour le moment.");}
 }catch(error){select.replaceChildren(new Option("Comptes courriel indisponibles",""));notify("Chargement des comptes courriel impossible : "+(error.message||error));}
}
async function recordCommunicationIntent(eventData){
 try{
  const created=await window.monUnivers.createCommunicationEvent(eventData);
  const contactId=eventData?.metadata?.contact_id;
  if(created?.id&&contactId)await window.monUnivers.linkCommunicationContact(created.id,contactId,eventData.direction==="outgoing"?"recipient":"sender");
  if(created?.id)console.info("Intention de communication enregistrée ; envoi ou appel non confirmé.",created.id);
  return created||null;
 }catch(error){console.warn("Historique de communication non enregistré :",error);return null;}
}
document.addEventListener("click",async e=>{
 const link=e.target.closest("a[data-phone-call],a[data-phone-sms]");if(!link)return;
 e.preventDefault();
 const isCall=link.hasAttribute("data-phone-call"),phone=link.dataset.phoneNumber||"";
 await recordCommunicationIntent({channel:isCall?"phone_call":"sms",event_type:isCall?"call":"message",direction:"outgoing",status:"queued",subject:(isCall?"Appel":"SMS")+" préparé vers "+(link.dataset.contactName||phone),preview:isCall?"Ouverture du composeur téléphonique ; appel non confirmé.":"Ouverture du composeur SMS ; envoi non confirmé.",source_provider:isCall?"native_phone_dialer":"native_sms_composer",metadata:{phone,contact_id:link.dataset.contactId||null,initiated_from:"mon-nuage"}});
 try{
  if(isCall)await window.MonNuageNative?.openDialer(phone);
  else await window.MonNuageNative?.composeSms({phone,body:""});
 }catch(error){notify("Impossible d’ouvrir le composeur : "+(error.message||error));}
});
document.addEventListener("click",e=>{const b=e.target.closest("[data-connect]");if(b)notify("Le raccordement sécurisé à Mon Univers reste à configurer. Aucune donnée n'est enregistrée ici.")});
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-contact-compose]");if(!button)return;
 const contactId=button.dataset.contactId,mode=button.dataset.contactCompose;
 show("messages");
 const picker=$("#unified-message-contact");if(picker){picker.value=contactId;picker.dispatchEvent(new Event("change",{bubbles:true}));}
 const modeBox=document.querySelector('input[name="message-mode"][value="'+mode+'"]');
 if(modeBox){modeBox.checked=true;modeBox.dispatchEvent(new Event("change",{bubbles:true}));}
});
function findFifouHost(){
 const host=document.getElementById("mon-univers-ai-panel-host");
 const orb=host?.shadowRoot?.querySelector(".fifou-orb");
 return host&&orb?{host,root:host.shadowRoot,orb}:null;
}
function mountFifouLauncher(){
 const slot=document.querySelector("[data-fifou-trigger]");
 const found=findFifouHost();
 if(!slot||!found)return false;
 const {host,root}=found;
 if(host.parentElement!==slot){
  host.style.cssText="position:relative;display:block;flex:0 0 88px;width:88px;height:88px;min-height:88px;z-index:8;pointer-events:none;overflow:visible";
  slot.replaceChildren(host);
 }
 const widget=root.querySelector(".fifou-widget");
 const name=root.querySelector(".fifou-name");
 if(widget){
  widget.style.position="relative";widget.style.top="auto";widget.style.right="auto";
  widget.style.bottom="auto";widget.style.left="auto";widget.style.transform="none";
  widget.style.margin="0";widget.style.gap="0";widget.style.pointerEvents="none";
 }
 if(name)name.style.display="none";
 slot.classList.add("has-real-fifou");
 slot.setAttribute("aria-label","Parler à FIFOU");
 return true;
}
function decorateUniverseOrganizer(){
 const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
 const title=[...document.querySelectorAll("h1,h2,h3,h4,[role=heading],p,strong,b,span,small,em,div,section")]
  .find(el=>el.children.length===0&&normalize(el.textContent).includes("tout votre univers")&&/(organiser|organise) simplement/.test(normalize(el.textContent)));
 if(!title)return;
 let shell=title,matched=false;
 for(let i=0;i<12&&shell.parentElement;i++){
  shell=shell.parentElement;
  const content=normalize(shell.innerText||shell.textContent);
  if(content.includes("vos fichiers")&&(content.includes("dossiers flottants")||content.includes("dossier flottant"))){matched=true;break;}
 }
 if(!matched)return;
 shell.classList.add("nuage-organizer-shell");
 const shellRect=shell.getBoundingClientRect();
 for(const child of shell.querySelectorAll("*")){
  if(child.matches(".nuage-folder-item,[class*='folder-card'],[class*='file-card'],[class*='folder-item'],[class*='file-item'],[class*='document-card'],[class*='floating-folder']"))continue;
  const rect=child.getBoundingClientRect(),style=getComputedStyle(child);
  const bg=style.backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  const whiteBackground=bg&&Number(bg[1])>238&&Number(bg[2])>238&&Number(bg[3])>238;
  const border=style.borderTopColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  const whiteBorder=border&&Number(border[1])>238&&Number(border[2])>238&&Number(border[3])>238&&parseFloat(style.borderTopWidth)>0;
  if(rect.width>shellRect.width*.68&&rect.height>38&&rect.bottom>shellRect.bottom-180&&(whiteBackground||whiteBorder))child.classList.add("nuage-organizer-white-frame");
 }
 /* Repérage sémantique du dernier encadré « Mon espace ».
    On remonte du libellé exact vers le conteneur visuel du bas. */
 const spaceLabels=[...shell.querySelectorAll("*")].filter(el=>
  el.children.length===0 && /^mon espace$/.test(normalize(el.textContent))
 );
 for(const label of spaceLabels){
  let candidate=label;
  for(let level=0;level<5&&candidate.parentElement;level++){
   candidate=candidate.parentElement;
   const rect=candidate.getBoundingClientRect();
   if(rect.width>shellRect.width*.62 && rect.height>35 &&
      rect.bottom>shellRect.bottom-230){
    candidate.classList.add("nuage-organizer-white-frame");
    candidate.setAttribute("data-nuage-removed-space-frame","true");
    break;
   }
  }
 }
 for(const label of ["dossiers flottants","vos fichiers"]){
  const candidates=[...shell.querySelectorAll("article,button,[role=button],li,div,section")]
   .filter(el=>normalize(el.innerText||el.textContent).includes(label));
  candidates.sort((a,b)=>(a.innerText||a.textContent).length-(b.innerText||b.textContent).length);
  if(candidates[0])candidates[0].classList.add("nuage-folder-item");
 }
}
document.addEventListener("click",e=>{
 const trigger=e.target.closest("[data-fifou-trigger]");
 if(!trigger)return;
 if(e.composedPath().some(node=>node instanceof Element&&node.matches(".fifou-orb")))return;
 if(mountFifouLauncher())return;
 notify("La sphère animée officielle de FIFOU n’est pas encore chargée par Mon Univers.");
});

/* Retire le petit panneau flottant « Espace » qui reste ancré à l'écran.
   Le panneau peut être injecté après le chargement, y compris dans un shadow root ouvert. */
function removeFloatingEspacePanel(){
 const normalize=value=>String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\s+/g," ").trim();
 const roots=[document];
 for(let i=0;i<roots.length;i++){
  const root=roots[i];
  for(const el of root.querySelectorAll("*")){
   if(el.shadowRoot)roots.push(el.shadowRoot);
  }
 }
 for(const root of roots){
  const leaves=[...root.querySelectorAll("*")].filter(el=>
   el.children.length===0 && ["espace","mon espace"].includes(normalize(el.textContent))
  );
  for(const label of leaves){
   let node=label;
   for(let level=0;level<9&&node.parentElement;level++){
    node=node.parentElement;
    const rect=node.getBoundingClientRect();
    const style=getComputedStyle(node);
    const fixed=style.position==="fixed"||style.position==="sticky";
    const bottomPinned=rect.width>Math.min(180,window.innerWidth*.28)&&
      rect.height>=28&&rect.height<=320&&rect.bottom>=window.innerHeight-180&&
      rect.top>window.innerHeight*.55;
    if((fixed||bottomPinned)&&rect.width>Math.min(180,window.innerWidth*.28)){
     node.setAttribute("data-nuage-hide-floating-espace","true");
     node.style.setProperty("display","none","important");
     node.style.setProperty("visibility","hidden","important");
     node.style.setProperty("pointer-events","none","important");
     break;
    }
   }
  }
 }
}

const nuageEnhancementObserver=new MutationObserver(()=>{
 mountFifouLauncher();
 decorateUniverseOrganizer();
 removeFloatingEspacePanel();
});
nuageEnhancementObserver.observe(document.documentElement,{childList:true,subtree:true});
mountFifouLauncher();
decorateUniverseOrganizer();
removeFloatingEspacePanel();


let libraryFilter="all",libraryView="grid",librarySort="recent";
$$("[data-library-filter]").forEach(b=>b.addEventListener("click",()=>{libraryFilter=b.dataset.libraryFilter;$$("[data-library-filter]").forEach(x=>x.classList.toggle("active",x===b));const labels={all:"Tous les médias",photos:"Vos photos",videos:"Vos vidéos",favorites:"Vos favoris"};renderImportedLibrary();notify("Filtre « "+b.textContent+" » appliqué.")}));
$$("[data-library-view]").forEach(b=>b.addEventListener("click",()=>{libraryView=b.dataset.libraryView;$$("[data-library-view]").forEach(x=>x.classList.toggle("active",x===b));$("#library-empty").classList.toggle("list-mode",libraryView==="list");renderImportedLibrary();notify(libraryView==="grid"?"Affichage en grille sélectionné.":"Affichage en liste sélectionné.")}));
$("#library-sort").addEventListener("change",e=>{librarySort=e.target.value;renderImportedLibrary();notify("Tri appliqué : "+e.target.options[e.target.selectedIndex].text)});

window.addEventListener("mon-univers-ready",hydrateCentralLibrary);
hydrateCentralLibrary();
/* Les liens d'invitation ouvrent directement l'espace Messages.
   Le jeton reste dans le fragment URL et n'est jamais envoyé au serveur web. */
const requestedView=new URLSearchParams(window.location.search).get("view");
if(requestedView&&names[requestedView])show(requestedView);
})();
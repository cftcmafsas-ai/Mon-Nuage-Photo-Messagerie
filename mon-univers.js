import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const db=createClient("https://lsvfgknxxbhpsgptfxwt.supabase.co","sb_publishable_EOu9Iteyr3zDCkWOMGzSUA_-6SM04ZM",{auth:{storage:sessionStorage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
const APP="mon-nuage",BUCKET="mon-univers";let user=null,accessLevel=null,modelPromise=null;
function announce(message,state="info"){window.dispatchEvent(new CustomEvent("mon-univers-status",{detail:{message,state}}))}
async function handoff(){const p=new URLSearchParams(location.hash.slice(1));if(p.get("token_hash")&&p.get("type")==="magiclink"){history.replaceState(null,"",location.pathname+location.search);const r=await db.auth.verifyOtp({token_hash:p.get("token_hash"),type:"magiclink"});if(r.error)throw r.error;}else if(p.get("mu_sso")==="1"){const a=p.get("mu_access_token"),r=p.get("mu_refresh_token");history.replaceState(null,"",location.pathname+location.search);if(!a||!r)throw Error("Transfert de session incomplet. Rouvre Mon Nuage depuis Mon Univers.");const x=await db.auth.setSession({access_token:a,refresh_token:r});if(x.error)throw x.error;}}
async function connect(){await handoff();const r=await db.auth.getUser();if(r.error||!r.data?.user){user=null;accessLevel=null;announce("Connexion requise : ouvre cette application depuis Mon Univers pour accéder à ton espace privé.","disconnected");return false;}const a=await db.from("app_access").select("access_level,managed_apps!inner(slug)").eq("user_id",r.data.user.id).eq("managed_apps.slug",APP).maybeSingle();if(a.error)throw a.error;if(!a.data||!["admin","user","viewer"].includes(a.data.access_level))throw Error("Ce compte ne possède pas les autorisations nécessaires pour Mon Nuage.");user=r.data.user;accessLevel=a.data.access_level;announce("Connecté à Mon Univers · espace Mon Nuage sécurisé.","connected");return true;}
window.addEventListener("message",async event=>{
 if(event.source!==window.parent||event.data?.type!=="MU_CENTRAL_SIGNOUT")return;
 let origin;try{origin=new URL(event.origin).hostname.replace(/^www\./,"")}catch{return}
 if(origin!=="mon-univers.rodolphetorrestirado.com")return;
 try{await db.auth.signOut({scope:"local"})}catch(error){console.warn("Déconnexion centrale Mon Nuage",error)}
 user=null;accessLevel=null;announce("Déconnecté de Mon Univers.","disconnected");
});
const safeName=n=>String(n||"fichier").normalize("NFKC").replace(/[^a-zA-Z0-9._-]/g,"_").slice(0,160)||"fichier";
const typeOf=f=>f.type.startsWith("image/")?"image":f.type.startsWith("video/")?"video":f.type.startsWith("audio/")?"audio":"document";
async function hash(b){const d=await crypto.subtle.digest("SHA-256",await b.arrayBuffer());return [...new Uint8Array(d)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const labels=[
["Chiens","a photo of one or more dogs"],["Chats","a photo of one or more cats"],["Oiseaux","a photo of birds"],["Chevaux et équidés","a photo of horses, ponies or donkeys"],["Lapins","a photo of rabbits or hares"],["Petits mammifères","a photo of hamsters, guinea pigs or squirrels"],["Animaux sauvages","a photo of wild mammals such as deer or foxes"],["Poissons et animaux aquatiques","a photo of fish or aquatic animals"],["Reptiles","a photo of reptiles such as turtles, lizards or snakes"],["Insectes et papillons","a photo of insects or butterflies"],["Paysages","a photo of a natural landscape"],["Documents","a photo or scan of a document containing text"],["Cuisine","a photo of food or a meal"],["Bâtiments","a photo of a building or architecture"],["Véhicules","a photo of a vehicle"]
];
async function classify(file){
 if(!file.type.startsWith("image/")||file.size>30*1048576)return[];
 const objectUrl=URL.createObjectURL(file);
 try{
  const image=new Image();image.src=objectUrl;await image.decode();
  if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>32000000)return[];
  const width=image.naturalWidth,height=image.naturalHeight;
  const regions=[[0,0,width,height],...(width>=height?[[0,0,width/2,height],[width/2,0,width/2,height]]:[[0,0,width,height/2],[0,height/2,width,height/2]])];
  const views=regions.map(([x,y,w,h])=>{
   const scale=Math.min(1,512/Math.max(w,h)),canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
   const context=canvas.getContext("2d");context.fillStyle="#fff";context.fillRect(0,0,canvas.width,canvas.height);
   context.drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
   const data=canvas.toDataURL("image/jpeg",.84);canvas.width=canvas.height=1;return data;
  });
  if(!modelPromise)modelPromise=import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2").then(({pipeline})=>pipeline("zero-shot-image-classification","Xenova/clip-vit-base-patch32",{device:"wasm"}));
  const model=await modelPromise,found=new Map();
  const animalLabels=labels.slice(0,10),sceneLabels=labels.slice(10);
  for(const view of views){
   const animalScores=await model(view,animalLabels.map(x=>x[1]));
   const animalBest=animalScores[0],animal=labels.find(x=>x[1]===animalBest?.label);
   if(animal&&animalBest.score>=.72){
    const prior=found.get(animal[0]);if(!prior||animalBest.score>prior.confidence)found.set(animal[0],{name:animal[0],kind:"animals",confidence:animalBest.score});
   }
   const sceneScores=await model(view,sceneLabels.map(x=>x[1]));
   const sceneBest=sceneScores[0],scene=labels.find(x=>x[1]===sceneBest?.label);
   if(scene&&sceneBest.score>=.42){
    const kind=scene[0]==="Paysages"?"landscapes":"custom",prior=found.get(scene[0]);
    if(!prior||sceneBest.score>prior.confidence)found.set(scene[0],{name:scene[0],kind,confidence:sceneBest.score});
   }
  }
  return [...found.values()];
 }finally{URL.revokeObjectURL(objectUrl);}
}
async function scopedCollectionIds(moduleKey){
 if(!user)return[];
 const q=await db.from("app_records").select("record_key").eq("owner_id",user.id).eq("app_slug",APP).eq("module_key",moduleKey).limit(5000);
 if(q.error)throw q.error;return(q.data||[]).map(row=>String(row.record_key));
}
async function markScopedCollection(id,moduleKey,payload={}){
 const q=await db.from("app_records").upsert({owner_id:user.id,app_slug:APP,module_key:moduleKey,record_key:String(id),payload},{onConflict:"owner_id,app_slug,module_key,record_key"});
 if(q.error)throw q.error;return true;
}
async function requireScopedCollection(id,moduleKey){
 const q=await db.from("app_records").select("record_key").eq("owner_id",user.id).eq("app_slug",APP).eq("module_key",moduleKey).eq("record_key",String(id)).maybeSingle();
 if(q.error)throw q.error;if(q.data)return true;
 if(moduleKey==="face-group-scope"){
  const legacy=await db.from("photo_collections").select("id").eq("id",String(id)).eq("user_id",user.id).eq("kind","person").maybeSingle();
  if(legacy.error)throw legacy.error;if(legacy.data)return true;
 }
 throw Error("Collection non rattachée à cette application.");
}
async function saveCategories(fileId,cats){const saved=[];for(const c of cats){const ids=await scopedCollectionIds("photo-classification-scope");let albumId=null;if(ids.length){const q=await db.from("photo_collections").select("id").eq("user_id",user.id).eq("kind",c.kind).eq("name",c.name).in("id",ids).limit(1).maybeSingle();if(q.error)throw q.error;albumId=q.data?.id||null;}if(!albumId){const q=await db.from("photo_collections").insert({user_id:user.id,kind:c.kind,name:c.name}).select("id").single();if(q.error)throw q.error;albumId=q.data.id;try{await markScopedCollection(albumId,"photo-classification-scope",{kind:c.kind,name:c.name});}catch(error){await db.from("photo_collections").delete().eq("id",albumId).eq("user_id",user.id);throw error;}}const q=await db.from("photo_collection_items").upsert({collection_id:albumId,file_id:fileId,user_id:user.id,source:"automatic",confidence:c.confidence},{onConflict:"collection_id,file_id",ignoreDuplicates:true});if(q.error)throw q.error;saved.push(c.name);}return saved;}
async function analyzeStoredFile(file){
 if(!user||!file?.id||!file.url)throw Error("Fichier central introuvable.");
 const response=await fetch(file.url);
 if(!response.ok)throw Error("Lecture de la photo impossible ("+response.status+").");
 const blob=await response.blob();
 const source=new File([blob],file.name||"photo", {type:blob.type||"image/jpeg",lastModified:file.lastModified||Date.now()});
 const categories=await classify(source);
 const saved=categories.length?await saveCategories(file.id,categories):[];
 return{categories:saved,classified:categories.length>0};
}
async function readCaptureDate(file){
 if(!file?.type?.startsWith("image/"))return null;
 try{
  const exifr=await import("https://cdn.jsdelivr.net/npm/exifr@7.1.3/+esm");
  const data=await exifr.parse(file,{pick:["DateTimeOriginal","CreateDate"]});
  const value=data?.DateTimeOriginal||data?.CreateDate;
  if(!value)return null;
  const date=value instanceof Date?value:new Date(value);
  return Number.isNaN(date.getTime())?null:date.toISOString();
 }catch{return null;}
}
async function uploadCentralObject(path,file,onProgress=()=>{}){
 const storage=db.storage.from(BUCKET);
 if(file.size>6*1024*1024){
  const {Upload}=await import("https://cdn.jsdelivr.net/npm/tus-js-client@4.3.1/+esm");
  const sessionResult=await db.auth.getSession();
  if(sessionResult.error||!sessionResult.data?.session?.access_token)throw sessionResult.error||Error("Session Mon Univers expirée.");
  await new Promise((resolve,reject)=>{
   const upload=new Upload(file,{
    endpoint:"https://lsvfgknxxbhpsgptfxwt.storage.supabase.co/storage/v1/upload/resumable",
    retryDelays:[0,3000,5000,10000,20000],
    headers:{authorization:"Bearer "+sessionResult.data.session.access_token,apikey:"sb_publishable_EOu9Iteyr3zDCkWOMGzSUA_-6SM04ZM","x-upsert":"false"},
    metadata:{bucketName:BUCKET,objectName:path,contentType:file.type||"application/octet-stream",cacheControl:"3600"},
    chunkSize:6*1024*1024,uploadDataDuringCreation:true,removeFingerprintOnSuccess:true,
    fingerprint:async source=>"mon-univers:"+user.id+":"+path+":"+source.size+":"+(source.lastModified||0),
    onError:reject,onProgress,onSuccess:resolve
   });
   upload.findPreviousUploads().then(previous=>{if(previous.length)upload.resumeFromPreviousUpload(previous[0]);upload.start();}).catch(reject);
  });
 }else{
  const result=await storage.upload(path,file,{cacheControl:"3600",contentType:file.type||"application/octet-stream",upsert:false});
  if(result.error)throw result.error;onProgress(file.size,file.size);
 }
 const downloaded=await storage.download(path);
 if(downloaded.error||!downloaded.data||downloaded.data.size!==file.size)throw downloaded.error||Error("La taille du fichier central ne correspond pas à l'original.");
 if(await hash(downloaded.data)!==await hash(file))throw Error("La vérification SHA-256 du fichier central a échoué.");
 return true;
}
async function importFile(file,onProgress=()=>{}){
 if(!user)throw Error("Mon Univers n'est pas connecté : aucun fichier n'a été enregistré.");if(!file?.size)throw Error("Fichier vide.");const digest=await hash(file);const prior=await db.from("storage_file_index").select("canonical_path").eq("owner_id",user.id).eq("app_slug",APP).filter("metadata->>sha256","eq",digest).limit(1).maybeSingle();if(prior.error)throw prior.error;if(prior.data?.canonical_path){const existing=await db.from("files").select("id,name,type,size,storage_path,is_favorite,created_at").eq("user_id",user.id).eq("storage_path",prior.data.canonical_path).maybeSingle();if(existing.error)throw existing.error;if(existing.data){const signedExisting=await db.storage.from(BUCKET).createSignedUrl(existing.data.storage_path,3600);if(signedExisting.error)throw signedExisting.error;return{id:existing.data.id,path:existing.data.storage_path,name:existing.data.name,size:existing.data.size,type:typeOf(file),url:signedExisting.data.signedUrl,duplicate:true,analysisNote:"Ce fichier existe déjà dans votre bibliothèque : aucun nouvel original n’a été créé."};}}const relativeFolder=(file.webkitRelativePath||"").split("/").slice(0,-1).filter(Boolean).map(safeName).join("/");const id=crypto.randomUUID(),path=user.id+"/"+APP+(relativeFolder?"/"+relativeFolder:"")+"/"+id+"-"+safeName(file.name),captureDate=await readCaptureDate(file);let rowCreated=false,indexId=null;await uploadCentralObject(path,file,onProgress);try{const row=await db.from("files").insert({id,user_id:user.id,name:file.name,type:typeOf(file),size:file.size,mime_type:file.type||null,storage_path:path,folder:relativeFolder,tags:[],is_favorite:false});if(row.error)throw row.error;rowCreated=true;const cat=await db.from("storage_file_index").insert({owner_id:user.id,app_slug:APP,canonical_path:path,file_name:file.name,mime_type:file.type||null,size_bytes:file.size,modified_at:file.lastModified?new Date(file.lastModified).toISOString():null,metadata:{source:APP,mon_nuage_file_id:id,capture_date:captureDate,sha256:digest}}).select("id").single();if(cat.error)throw cat.error;indexId=cat.data.id;const rep=await db.from("storage_file_replicas").insert({owner_id:user.id,file_id:cat.data.id,target:"cloud",bucket_id:BUCKET,object_path:path,size_bytes:file.size,replica_status:"verified"});if(rep.error)throw rep.error;}catch(e){if(indexId)await db.from("storage_file_index").delete().eq("id",indexId).eq("owner_id",user.id);if(rowCreated)await db.from("files").delete().eq("id",id).eq("user_id",user.id);await db.storage.from(BUCKET).remove([path]);throw e;}
let categories=[],analysisNote="Enregistré dans Mon Univers.";if(typeOf(file)==="image"){try{announce("Analyse de "+file.name+"…","working");categories=await classify(file);const names=categories.length?await saveCategories(id,categories):[];analysisNote=names.length?"Classé automatiquement : "+names.join(", ")+".":"Photo enregistrée ; aucun thème suffisamment fiable n'a été détecté.";}catch(e){analysisNote="Photo enregistrée, mais analyse non terminée : "+e.message;}}
const signed=await db.storage.from(BUCKET).createSignedUrl(path,3600);if(signed.error)throw signed.error;return{id,path,name:file.name,size:file.size,type:typeOf(file),lastModified:file.lastModified||Date.now(),url:signed.data.signedUrl,captureDate,categories:categories.map(x=>x.name),analysisNote};}
async function getPreference(key){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("app_preferences").select("value").eq("owner_id",user.id).eq("app_slug",APP).eq("preference_key",String(key)).maybeSingle();
 if(q.error)throw q.error;return q.data?.value??null;
}
async function setPreference(key,value){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("app_preferences").upsert({owner_id:user.id,app_slug:APP,preference_key:String(key),value},{onConflict:"owner_id,app_slug,preference_key"});
 if(q.error)throw q.error;return true;
}
async function getCentralLanguage(){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("mon_univers_settings").select("preferences").eq("user_id",user.id).maybeSingle();
 if(q.error)throw q.error;
 const language=q.data?.preferences?.language;
 return ["fr","en","es","pt","de","it","nl","ar","zh","ja","ko","ru","hi","tr","pl","uk","vi","id","sw","fa"].includes(language)?language:"fr";
}
async function contactsAction(body){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.functions.invoke("central-contacts",{body});
 if(result.error)throw result.error;
 if(!result.data?.ok)throw Error(result.data?.error||"Carnet de contacts indisponible.");
 return result.data;
}
async function listContacts(search="",includeArchived=false){
 const all=[];for(let offset=0;offset<10000;offset+=100){const result=await contactsAction({action:"list",search,include_archived:!!includeArchived,limit:100,offset});const page=result.data||[];all.push(...page);if(page.length<100)break;}return all;
}
async function createContact(contact){
 const result=await contactsAction({action:"create",...contact});
 return result.data;
}
async function updateContact(contactId,patch){
 const result=await contactsAction({action:"update",contact_id:contactId,...patch});
 return result.data;
}
async function archiveContact(contactId){
 const result=await contactsAction({action:"archive",contact_id:contactId});
 return result.data;
}
async function restoreContact(contactId){const result=await contactsAction({action:"restore",contact_id:contactId});return result.data;}
async function mergeContacts(keepId,mergeId){
 const result=await contactsAction({action:"merge",keep_contact_id:keepId,merge_contact_id:mergeId});
 return result.data;
}
async function findDuplicateContacts(){
 const result=await contactsAction({action:"find-duplicates"});
 return result.data||{scanned_contacts:0,duplicates:[]};
}
async function communicationAction(body){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.functions.invoke("communication-hub",{body:{...body,app_slug:APP}});
 if(result.error)throw result.error;
 if(!result.data?.ok)throw Error(result.data?.error||"Service de communication indisponible.");
 return result.data;
}
async function listCommunications({channel,event_type,limit=100}={}){
 const all=[];let offset=0;
 while(offset<10000){
  const body={action:"list",limit:Math.min(100,Math.max(1,Number(limit)||100)),offset};
  if(channel)body.channel=channel;
  if(event_type)body.event_type=event_type;
  const result=await communicationAction(body),page=result.data||[];
  all.push(...page);if(page.length<body.limit)break;offset+=page.length;
 }
 return all;
}
async function createCommunicationEvent(event){
 const result=await communicationAction({action:"create",...event});
 return result.data;
}
async function listContactTimeline(contactId){
 if(!contactId)throw Error("Identifiant du contact requis.");
 const result=await communicationAction({action:"contact-timeline",contact_id:String(contactId)});
 return result.data||[];
}
async function linkCommunicationContact(eventId,contactId,participantRole="participant"){
 if(!eventId||!contactId)throw Error("Communication et contact requis.");
 const result=await communicationAction({action:"link-contact",event_id:String(eventId),contact_id:String(contactId),participant_role:participantRole});
 return result.data;
}
async function mailAction(body){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.functions.invoke("mail-hub",{body});
 if(result.error)throw result.error;
 if(result.data?.error)throw Error(result.data.error);
 return result.data||{};
}
async function listMailAccounts(){const result=await mailAction({action:"accounts"});return result.accounts||[];}
async function listMailMessages(limit=100){const result=await mailAction({action:"messages",limit});return result.messages||[];}
async function syncMailAccount(connectionId){if(!connectionId)throw Error("Compte courriel requis.");return mailAction({action:"sync",connection_id:String(connectionId)});}
async function sendMail(payload){return mailAction({action:"send",...payload});}
async function getMailPreferences(){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.from("messagerie_preferences").select("settings,signatures").eq("owner_id",user.id).maybeSingle();
 if(result.error)throw result.error;
 return{settings:result.data?.settings||{},signatures:result.data?.signatures||{}};
}

function subscribeMessageChanges(callback){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 // Les lignes sont filtrées par RLS : un participant doit aussi recevoir les changements
 // dont owner_id appartient au propriétaire initial de la conversation.
 const channel=db.channel("mon-nuage-messages-"+user.id)
  .on("postgres_changes",{event:"*",schema:"public",table:"mon_nuage_messages"},callback)
  .on("postgres_changes",{event:"*",schema:"public",table:"mon_nuage_conversations"},callback)
  .on("postgres_changes",{event:"*",schema:"public",table:"mon_nuage_message_receipts"},callback)
  .subscribe();
 return ()=>db.removeChannel(channel);
}
async function messagingAction(body){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.functions.invoke("mon-nuage-messaging-hub",{body});
 if(result.error)throw result.error;
 if(!result.data?.ok)throw Error(result.data?.error||"Messagerie indisponible.");
 return result.data;
}
async function listMessageConversations(){const result=await messagingAction({action:"list-conversations"});return result.data||[];}
async function createMessageConversation({title="",conversation_type="direct",contact_ids=[]}={}){const result=await messagingAction({action:"create-conversation",title,conversation_type,contact_ids});return result.data;}
async function listConversationMessages(conversationId){const result=await messagingAction({action:"list-messages",conversation_id:conversationId});return result.data||[];}
async function saveMessageDraft(conversationId,bodyText){const result=await messagingAction({action:"save-draft",conversation_id:conversationId,body_text:bodyText});return result.data;}
async function deleteMessageDraft(messageId){const result=await messagingAction({action:"delete-draft",message_id:messageId});return result.data;}
async function updateMessageStatus(messageId,status){const result=await messagingAction({action:"update-message-status",message_id:messageId,status});return result.data;}
async function sendMessage(conversationId,bodyText,metadata={}){const result=await messagingAction({action:"send-message",conversation_id:conversationId,body_text:bodyText,metadata});return result.data;}
async function transcribeCommunicationAudio(audioPath,mimeType,language="fr"){const result=await db.functions.invoke("transcribe-communication-audio",{body:{audio_storage_path:audioPath,audio_mime_type:mimeType,language}});if(result.error)throw result.error;if(!result.data?.ok||typeof result.data.transcript!=="string")throw Error(result.data?.error||"Transcription indisponible.");return result.data;}
async function createMessageInvitation(conversationId,email){const result=await messagingAction({action:"create-invitation",conversation_id:conversationId,email});return result.data;}
async function listMessageInvitations(conversationId){const result=await messagingAction({action:"list-invitations",conversation_id:conversationId});return result.data||[];}
async function revokeMessageInvitation(invitationId){const result=await messagingAction({action:"revoke-invitation",invitation_id:invitationId});return result.data;}
async function acceptMessageInvitation(token){const result=await messagingAction({action:"accept-invitation",token});return result.data;}
async function listPhotoContactLinks(){
 if(!user)return[];
 const q=await db.from("app_records").select("record_key,payload").eq("owner_id",user.id).eq("app_slug",APP).eq("module_key","photo-contact-links").limit(5000);
 if(q.error)throw q.error;
 return(q.data||[]).filter(row=>row.payload?.active!==false).map(row=>({record_key:row.record_key,file_id:row.payload?.file_id,contact_id:row.payload?.contact_id}));
}
async function setPhotoContactLink(fileId,contactId,include=true){
 if(!user||!fileId||!contactId)throw Error("Photo et contact requis.");
 const record_key=String(fileId)+":"+String(contactId);
 const query=db.from("app_records");
 const result=include
  ?await query.upsert({owner_id:user.id,app_slug:APP,module_key:"photo-contact-links",record_key,payload:{file_id:String(fileId),contact_id:String(contactId),active:true}},{onConflict:"owner_id,app_slug,module_key,record_key"})
  :await query.update({payload:{file_id:String(fileId),contact_id:String(contactId),active:false}}).eq("owner_id",user.id).eq("app_slug",APP).eq("module_key","photo-contact-links").eq("record_key",record_key);
 if(result.error)throw result.error;
 return true;
}
async function storageAction(body){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const result=await db.functions.invoke("app-storage",{body:{...body,app_slug:APP}});
 if(result.error)throw result.error;
 if(!result.data?.ok)throw Error(result.data?.error||"Service de fichiers indisponible.");
 return result.data.data;
}
async function listStorage(folder=""){
 const folders=[],objects=[],fileInfo=new Map();let prefix=user.id+"/"+APP;
 for(let offset=0;offset<10000;offset+=100){
  const page=await storageAction({action:"list",folder,limit:100,offset});prefix=page.folder||prefix;
  folders.push(...(page.folders||[]));const batch=page.objects||[];objects.push(...batch);
  const paths=batch.map(item=>prefix+"/"+item.name);
  if(paths.length){const rows=await db.from("files").select("id,storage_path,is_favorite").eq("user_id",user.id).in("storage_path",paths);if(rows.error)throw rows.error;(rows.data||[]).forEach(row=>fileInfo.set(row.storage_path,row));}
  if((page.files||[]).length<100)break;
 }
 return{folders:folders.map(x=>({...x,path:prefix+"/"+x.name})),files:objects.map(x=>{const path=prefix+"/"+x.name,info=fileInfo.get(path);return{...x,path,fileId:info?.id||null,is_favorite:!!info?.is_favorite};}),folder};
}
async function createFolder(name,parent=""){
 return storageAction({action:"create-folder",folder_name:String(name).trim(),parent_folder:parent});
}
async function downloadFile(path){
 return storageAction({action:"download",file_path:path});
}
async function moveFile(path,destinationFolder,newName){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const source=String(path||""),root=user.id+"/"+APP+"/";
 if(!source.startsWith(root))throw Error("Le fichier est hors de votre espace Mon Nuage.");
 const folder=String(destinationFolder||"").replace(/^\\/+|\\/+$/g,"");
 if(folder.split("/").some(part=>!part||part==="."||part===".."))throw Error("Dossier de destination invalide.");
 const name=String(newName||source.split("/").pop()).trim();
 if(!name||name.length>240||/[\\/\\\\\\u0000-\\u001f]/.test(name)||name==="."||name==="..")throw Error("Nom de fichier invalide.");
 const result=await storageAction({action:"move",file_path:source,destination_folder:folder,new_file_name:name});
 const destination=result.destination||[user.id,APP,folder,name].filter(Boolean).join("/");
 if(destination===source)return result;
 const oldRelative=source.slice(root.length),oldFolder=oldRelative.includes("/")?oldRelative.slice(0,oldRelative.lastIndexOf("/")):"";
 const newRelative=destination.slice(root.length),newFolder=newRelative.includes("/")?newRelative.slice(0,newRelative.lastIndexOf("/")):"";
 let fileRow=null,indexRow=null;
 try{
  const file=await db.from("files").select("id").eq("user_id",user.id).eq("storage_path",source).maybeSingle();
  if(file.error)throw file.error;fileRow=file.data;
  if(fileRow){const update=await db.from("files").update({storage_path:destination,folder:newFolder,name}).eq("id",fileRow.id).eq("user_id",user.id);if(update.error)throw update.error;}
  const index=await db.from("storage_file_index").select("id,metadata").eq("owner_id",user.id).eq("app_slug",APP).eq("canonical_path",source).maybeSingle();
  if(index.error)throw index.error;indexRow=index.data;
  if(indexRow){
   const update=await db.from("storage_file_index").update({canonical_path:destination,file_name:name}).eq("id",indexRow.id).eq("owner_id",user.id).eq("app_slug",APP);
   if(update.error)throw update.error;
   const replicas=await db.from("storage_file_replicas").update({object_path:destination}).eq("file_id",indexRow.id).eq("owner_id",user.id);
   if(replicas.error)throw replicas.error;
  }
  return {...result,destination};
 }catch(error){
  try{
   if(indexRow)await db.from("storage_file_index").update({canonical_path:source,file_name:source.split("/").pop()}).eq("id",indexRow.id).eq("owner_id",user.id).eq("app_slug",APP);
   if(fileRow)await db.from("files").update({storage_path:source,folder:oldFolder,name:source.split("/").pop()}).eq("id",fileRow.id).eq("user_id",user.id);
   await storageAction({action:"move",file_path:destination,destination_folder:oldFolder,new_file_name:source.split("/").pop()});
  }catch(rollbackError){announce("Déplacement effectué mais synchronisation incomplète. Actualise la bibliothèque avant toute nouvelle opération.","error");}
  throw error;
 }
}
async function renameFile(path,newName){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const source=String(path||""),root=user.id+"/"+APP+"/";
 if(!source.startsWith(root))throw Error("Le fichier est hors de votre espace Mon Nuage.");
 const relative=source.slice(root.length),folder=relative.includes("/")?relative.slice(0,relative.lastIndexOf("/")):"";
 return moveFile(source,folder,newName);
}

async function findDuplicateFiles(){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("storage_file_index").select("canonical_path,file_name,size_bytes,metadata").eq("owner_id",user.id).eq("app_slug",APP).limit(5000);
 if(q.error)throw q.error;
 const groups=new Map();
 for(const row of q.data||[]){
  const digest=row.metadata?.sha256;if(typeof digest!=="string"||!/^[a-f0-9]{64}$/i.test(digest))continue;
  const list=groups.get(digest)||[];list.push({path:row.canonical_path,name:row.file_name,size:Number(row.size_bytes)||0});groups.set(digest,list);
 }
 return [...groups.entries()].filter(([,files])=>files.length>1).map(([sha256,files])=>({sha256,files}));
}

async function listFiles(limit=10000,offset=0){
 if(!user)return[];
 const safeLimit=Math.max(1,Math.min(10000,Number(limit)||10000)),safeOffset=Math.max(0,Number(offset)||0);
 const sourceRows=[];
 for(let start=safeOffset;start<safeOffset+safeLimit;start+=100){
  const page=await db.from("files").select("id,name,type,size,mime_type,storage_path,folder,is_favorite,created_at").eq("user_id",user.id).like("storage_path",user.id+"/"+APP+"/%").order("created_at",{ascending:false}).range(start,Math.min(start+99,safeOffset+safeLimit-1));
  if(page.error)throw page.error;sourceRows.push(...(page.data||[]));if((page.data||[]).length<100)break;
 }
 if(!sourceRows.length)return[];
 const metadataRows=[];for(let start=0;start<100000;start+=1000){
  const page=await db.from("storage_file_index").select("canonical_path,modified_at,metadata").eq("owner_id",user.id).eq("app_slug",APP).range(start,start+999);
  if(page.error)throw page.error;metadataRows.push(...(page.data||[]));if((page.data||[]).length<1000)break;
 }
 const metadataByPath=new Map(metadataRows.map(x=>[x.canonical_path,x]));
 const signedByPath=new Map();
 for(let start=0;start<sourceRows.length;start+=100){
  const batch=sourceRows.slice(start,start+100);
  const signed=await db.storage.from(BUCKET).createSignedUrls(batch.map(file=>file.storage_path),3600);
  if(signed.error)throw signed.error;
  for(const item of signed.data||[])if(item.signedUrl)signedByPath.set(item.path,item.signedUrl);
 }
 return sourceRows.map(file=>{const meta=metadataByPath.get(file.storage_path),url=signedByPath.get(file.storage_path);return url?{...file,modified_at:meta?.modified_at||null,capture_date:meta?.metadata?.capture_date||null,url}:null;}).filter(Boolean);
}
async function listCollections(){
 if(!user)return[];
 const q=await db.from("photo_collections").select("id,name,kind").eq("user_id",user.id).neq("kind","person").order("name");
 if(q.error)throw q.error;
 const validIds=(q.data||[]).map(x=>x.id);if(!validIds.length)return[];
 const links=await db.from("photo_collection_items").select("collection_id,file_id").eq("user_id",user.id).in("collection_id",validIds);
 if(links.error)throw links.error;
 const byId=new Map((q.data||[]).map(x=>[x.id,{id:x.id,name:x.name,fileIds:[]}]));
 (links.data||[]).forEach(x=>byId.get(x.collection_id)?.fileIds.push(x.file_id));
 return [...byId.values()];
}
async function listClassifications(){
 if(!user)return[];
 const ids=await scopedCollectionIds("photo-classification-scope");if(!ids.length)return[];
 const q=await db.from("photo_collections").select("id,name,kind").eq("user_id",user.id).in("id",ids).order("name");
 if(q.error)throw q.error;
 const validIds=(q.data||[]).map(x=>x.id);if(!validIds.length)return[];
 const links=await db.from("photo_collection_items").select("collection_id,file_id").eq("user_id",user.id).in("collection_id",validIds);
 if(links.error)throw links.error;
 const byId=new Map((q.data||[]).map(x=>[x.id,{id:x.id,name:x.name,kind:x.kind,fileIds:[]}]));
 (links.data||[]).forEach(x=>byId.get(x.collection_id)?.fileIds.push(x.file_id));
 return [...byId.values()];
}
async function listFaceGroups(){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 // Les groupes photo historiques sont conservés ; la propriété du compte suffit
 // à les relire. Les nouveaux groupes continuent d'utiliser le marqueur central.
 const q=await db.from("photo_collections").select("id,name,contact_id").eq("user_id",user.id).eq("kind","person").order("name");
 if(q.error)throw q.error;const validIds=(q.data||[]).map(x=>x.id);if(!validIds.length)return[];
 const [links,associations]=await Promise.all([
  db.from("photo_collection_items").select("collection_id,file_id,source").eq("user_id",user.id).in("collection_id",validIds),
  db.from("app_records").select("record_key,payload").eq("owner_id",user.id).eq("app_slug",APP).eq("module_key","face-group-contact").in("record_key",validIds)
 ]);
 if(links.error)throw links.error;if(associations.error)throw associations.error;
 const contactByGroup=new Map((associations.data||[]).map(x=>[x.record_key,x.payload?.contact_id]));
 return(q.data||[]).map(g=>{const rows=(links.data||[]).filter(x=>x.collection_id===g.id);return{...g,contact_id:contactByGroup.get(g.id)||g.contact_id||null,fileIds:rows.map(x=>x.file_id),automaticFileIds:rows.filter(x=>x.source==="automatic").map(x=>x.file_id)};});
}
async function createFaceGroup(name){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("photo_collections").insert({user_id:user.id,kind:"person",name:String(name||"Visage à vérifier").slice(0,100)}).select("id,name").single();
 if(q.error)throw q.error;try{await markScopedCollection(q.data.id,"face-group-scope",{kind:"person"});}catch(error){await db.from("photo_collections").delete().eq("id",q.data.id).eq("user_id",user.id);throw error;}return q.data;
}
async function addFacePhoto(groupId,fileId){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 await requireScopedCollection(groupId,"face-group-scope");
 const q=await db.from("photo_collection_items").upsert({user_id:user.id,collection_id:groupId,file_id:fileId,source:"automatic"},{onConflict:"collection_id,file_id",ignoreDuplicates:true});
 if(q.error)throw q.error;return true;
}
async function removeFaceSuggestions(groupId,fileIds){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 await requireScopedCollection(groupId,"face-group-scope");
 if(!Array.isArray(fileIds)||!fileIds.length)return true;
 const group=await db.from("photo_collections").select("id").eq("id",groupId).eq("user_id",user.id).eq("kind","person").maybeSingle();
 if(group.error)throw group.error;if(!group.data)throw Error("Groupe de visages introuvable.");
 const q=await db.rpc("review_collection_members",{p_collection:groupId,p_add:[],p_remove:fileIds,p_confirm:[]});
 if(q.error)throw q.error;return q.data;
}
async function linkFaceGroupContact(groupId,contactId,name){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 await requireScopedCollection(groupId,"face-group-scope");
 const group=await db.from("photo_collections").select("id").eq("id",groupId).eq("user_id",user.id).eq("kind","person").maybeSingle();
 if(group.error)throw group.error;if(!group.data)throw Error("Groupe de visages introuvable.");
 const q=await db.from("app_records").upsert({owner_id:user.id,app_slug:APP,module_key:"face-group-contact",record_key:String(groupId),payload:{contact_id:String(contactId),display_name:String(name||"").slice(0,180),confirmed_by_user:true}},{onConflict:"owner_id,app_slug,module_key,record_key"});
 if(q.error)throw q.error;return true;
}
async function createCollection(name){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const cleanName=String(name||"").trim();if(!cleanName||cleanName.length>60)throw Error("Nom de collection invalide.");
 const q=await db.from("photo_collections").insert({user_id:user.id,name:cleanName,kind:"custom"}).select("id,name,kind").single();
 if(q.error)throw q.error;try{await markScopedCollection(q.data.id,"photo-collection-scope",{kind:"album"});}catch(error){await db.from("photo_collections").delete().eq("id",q.data.id).eq("user_id",user.id);throw error;}
 return{id:q.data.id,name:q.data.name,kind:"album",fileIds:[]};
}
async function setCollectionItem(collectionId,fileId,include=true){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 await requireScopedCollection(collectionId,"photo-collection-scope");
 if(include){
  const q=await db.from("photo_collection_items").upsert({collection_id:collectionId,file_id:fileId,user_id:user.id,source:"manual",confidence:null},{onConflict:"collection_id,file_id"});
  if(q.error)throw q.error;
 }else{
  const q=await db.from("photo_collection_items").delete().eq("collection_id",collectionId).eq("file_id",fileId).eq("user_id",user.id).eq("source","manual");
  if(q.error)throw q.error;
 }
}
async function setFavorite(fileId,value){
 if(!user)throw Error("Connexion à Mon Univers requise.");
 const q=await db.from("files").update({is_favorite:!!value}).eq("id",fileId).eq("user_id",user.id);
 if(q.error)throw q.error;
}
const api={db,connect,importFile,listFiles,listCollections,listClassifications,listStorage,createFolder,downloadFile,moveFile,renameFile,listContacts,createContact,updateContact,archiveContact,restoreContact,mergeContacts,findDuplicateContacts,findDuplicateFiles,listCommunications,createCommunicationEvent,listContactTimeline,linkCommunicationContact,listMailAccounts,listMailMessages,syncMailAccount,sendMail,getMailPreferences,subscribeMessageChanges,listMessageConversations,createMessageConversation,listConversationMessages,saveMessageDraft,deleteMessageDraft,updateMessageStatus,sendMessage,transcribeCommunicationAudio,createMessageInvitation,listMessageInvitations,revokeMessageInvitation,acceptMessageInvitation,getPreference,setPreference,getCentralLanguage,listFaceGroups,createFaceGroup,addFacePhoto,removeFaceSuggestions,linkFaceGroupContact,listPhotoContactLinks,setPhotoContactLink,analyzeStoredFile,createCollection,setCollectionItem,setFavorite,get connected(){return!!user},get user(){return user},get accessLevel(){return accessLevel}};window.monUnivers=api;window.monUniversReady=connect().then(connected=>{window.dispatchEvent(new CustomEvent("mon-univers-ready",{detail:{connected}}));return connected;}).catch(e=>{announce(e.message||"Connexion à Mon Univers impossible.","error");window.dispatchEvent(new CustomEvent("mon-univers-ready",{detail:{connected:false}}));return false;});window.addEventListener("mon-univers-status",e=>{const el=document.querySelector("#central-status");if(el){el.textContent=e.detail.message;el.dataset.state=e.detail.state;}});

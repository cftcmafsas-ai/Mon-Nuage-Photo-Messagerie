import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
type Obj = Record<string, unknown>;
const APP = "mon-nuage";
const ORIGINS = new Set(["https://mon-univers.rodolphetorrestirado.com","https://mon-nuage.rodolphetorrestirado.com"]);
function isObject(v: unknown): v is Obj { return v !== null && typeof v === "object" && !Array.isArray(v); }
function response(req: Request,status: number,body: Obj) {
 const origin=req.headers.get("Origin") ?? "";
 const headers:Record<string,string>={"Content-Type":"application/json; charset=utf-8","Vary":"Origin","Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"};
 if(ORIGINS.has(origin)||(/^https:\/\/[a-z0-9-]+\.rodolphetorrestirado\.com$/i.test(origin)))headers["Access-Control-Allow-Origin"]=origin;
 return new Response(JSON.stringify(body),{status,headers});
}
function validText(v:unknown,max:number):v is string{return typeof v==="string"&&v.trim().length>0&&v.trim().length<=max;}
function validIds(v:unknown):v is string[]{return Array.isArray(v)&&v.length<=50&&v.every(x=>typeof x==="string"&&/^[0-9a-f-]{36}$/i.test(x));}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get("Origin")??"";
 const allowed=!origin||ORIGINS.has(origin)||/^https:\/\/[a-z0-9-]+\.rodolphetorrestirado\.com$/i.test(origin);
 if(req.method==="OPTIONS")return allowed?new Response("ok",{headers:{"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"authorization, apikey, content-type, x-client-info","Access-Control-Allow-Methods":"POST, OPTIONS"}}):response(req,403,{ok:false,error:"Origine refusée."});
 if(!allowed)return response(req,403,{ok:false,error:"Origine refusée."});
 if(req.method!=="POST")return response(req,405,{ok:false,error:"Méthode non autorisée."});
 const authorization=req.headers.get("Authorization")??"";
 const token=authorization.match(/^Bearer\s+(.+)$/i)?.[1];
 if(!token)return response(req,401,{ok:false,error:"Connexion à Mon Univers requise."});
 const url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!secret)return response(req,500,{ok:false,error:"Configuration serveur indisponible."});
 const userClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:authorization}}});
 const {data:userData,error:userError}=await userClient.auth.getUser(token);
 if(userError||!userData.user)return response(req,401,{ok:false,error:"Session invalide ou expirée."});
 const user=userData.user;
 const service=createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 try{
  const {data:access,error:accessError}=await service.from("app_access").select("access_level,managed_apps!inner(slug)").eq("user_id",user.id).eq("managed_apps.slug",APP).maybeSingle();
  if(accessError)throw accessError;
  if(!access||!["admin","user","viewer"].includes(access.access_level))return response(req,403,{ok:false,error:"Aucun accès à Mon Nuage."});
  let body:Obj;try{const p:unknown=await req.json();if(!isObject(p))return response(req,400,{ok:false,error:"Corps JSON invalide."});body=p;}catch{return response(req,400,{ok:false,error:"Corps JSON invalide."});}
  const action=body.action;
  const reads=new Set(["list-conversations","list-messages"]),writes=new Set(["create-conversation","save-draft","update-message-status"]);
  const scope=reads.has(String(action))?"communications.read":writes.has(String(action))?"communications.write":null;
  if(!scope)return response(req,400,{ok:false,error:"Action inconnue."});
  const {data:permission,error:permissionError}=await service.from("app_service_permissions").select("id").eq("owner_id",user.id).eq("app_slug",APP).eq("service_scope",scope).is("revoked_at",null).maybeSingle();
  if(permissionError)throw permissionError;if(!permission)return response(req,403,{ok:false,error:"Service de messagerie non autorisé."});
  if(action==="list-conversations"){
   const {data,error}=await service.from("mon_nuage_conversations").select("id,title,conversation_type,created_at,updated_at,last_message_at,mon_nuage_conversation_participants(id,contact_id,participant_role,central_contacts(id,display_name,email,phone))").eq("owner_id",user.id).eq("source_app",APP).order("last_message_at",{ascending:false,nullsFirst:false}).limit(100);
   if(error)throw error;return response(req,200,{ok:true,data:data??[]});
  }
  if(action==="create-conversation"){
   if(!["admin","user"].includes(access.access_level))return response(req,403,{ok:false,error:"Création interdite."});
   const title=typeof body.title==="string"?body.title.trim():"";if(title.length>200)return response(req,400,{ok:false,error:"Titre trop long."});
   const type=body.conversation_type===undefined?"direct":body.conversation_type;if(typeof type!=="string"||!["direct","group","notes"].includes(type))return response(req,400,{ok:false,error:"Type invalide."});
   const ids=body.contact_ids===undefined?[]:body.contact_ids;if(!validIds(ids)||(type==="direct"&&ids.length>1))return response(req,400,{ok:false,error:"Liste de contacts invalide."});
   if(ids.length){const {data:contacts,error}=await service.from("central_contacts").select("id").eq("owner_id",user.id).is("archived_at",null).in("id",ids);if(error)throw error;if((contacts??[]).length!==new Set(ids).size)return response(req,404,{ok:false,error:"Contact introuvable."});}
   const {data:conversation,error}=await service.from("mon_nuage_conversations").insert({owner_id:user.id,source_app:APP,title,conversation_type:type}).select("id,title,conversation_type,created_at,updated_at,last_message_at").single();if(error)throw error;
   if(ids.length){const {error:pe}=await service.from("mon_nuage_conversation_participants").insert(ids.map(contact_id=>({owner_id:user.id,conversation_id:conversation.id,contact_id})));if(pe){await service.from("mon_nuage_conversations").delete().eq("id",conversation.id).eq("owner_id",user.id);throw pe;}}
   return response(req,201,{ok:true,data:conversation});
  }
  if(action==="list-messages"){
   if(!validText(body.conversation_id,36))return response(req,400,{ok:false,error:"Conversation obligatoire."});
   const {data:c,error:ce}=await service.from("mon_nuage_conversations").select("id").eq("id",body.conversation_id).eq("owner_id",user.id).eq("source_app",APP).maybeSingle();if(ce)throw ce;if(!c)return response(req,404,{ok:false,error:"Conversation introuvable."});
   const {data,error}=await service.from("mon_nuage_messages").select("id,conversation_id,sender_kind,sender_contact_id,body_text,status,created_at,sent_at,delivered_at,read_at").eq("owner_id",user.id).eq("source_app",APP).eq("conversation_id",c.id).is("deleted_at",null).order("created_at",{ascending:true}).limit(500);if(error)throw error;return response(req,200,{ok:true,data:data??[]});
  }
  if(action==="save-draft"){
   if(!["admin","user"].includes(access.access_level))return response(req,403,{ok:false,error:"Écriture interdite."});
   if(!validText(body.conversation_id,36)||typeof body.body_text!=="string"||!body.body_text.trim()||body.body_text.length>20000)return response(req,400,{ok:false,error:"Message vide ou trop long."});
   const {data:c,error:ce}=await service.from("mon_nuage_conversations").select("id").eq("id",body.conversation_id).eq("owner_id",user.id).eq("source_app",APP).maybeSingle();if(ce)throw ce;if(!c)return response(req,404,{ok:false,error:"Conversation introuvable."});
   const {data,error}=await service.from("mon_nuage_messages").insert({owner_id:user.id,source_app:APP,conversation_id:c.id,sender_kind:"owner",body_text:body.body_text.trim(),status:"draft",metadata:{origin:APP}}).select("id,conversation_id,sender_kind,body_text,status,created_at").single();if(error)throw error;
   await service.from("mon_nuage_conversations").update({updated_at:new Date().toISOString(),last_message_at:data.created_at}).eq("id",c.id).eq("owner_id",user.id).eq("source_app",APP);
   return response(req,201,{ok:true,data,delivery:"not_sent"});
  }
  if(action==="update-message-status"){
   if(!["admin","user"].includes(access.access_level))return response(req,403,{ok:false,error:"Modification interdite."});
   if(!validText(body.message_id,36)||!["draft","queued","failed"].includes(String(body.status)))return response(req,400,{ok:false,error:"État invalide."});
   const {data,error}=await service.from("mon_nuage_messages").update({status:body.status}).eq("id",body.message_id).eq("owner_id",user.id).eq("source_app",APP).select("id,status").maybeSingle();if(error)throw error;if(!data)return response(req,404,{ok:false,error:"Message introuvable."});return response(req,200,{ok:true,data});
  }
  return response(req,400,{ok:false,error:"Action inconnue."});
 }catch(error){console.error("mon-nuage-messaging-hub",error);return response(req,500,{ok:false,error:"Opération de messagerie impossible."});}
});
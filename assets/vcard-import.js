const unescapeValue=value=>String(value||"").replace(/\\[nN]/g,"\n").replace(/\\([,;\\])/g,"$1").trim();
function unfold(text){return String(text||"").replace(/\r\n/g,"\n").replace(/\r/g,"\n").split("\n").reduce((lines,line)=>{if(/^[ \t]/.test(line)&&lines.length)lines[lines.length-1]+=line.slice(1);else lines.push(line);return lines;},[]);}
function splitEscaped(value,separator){const result=[];let current="",escaped=false;for(const char of value){if(escaped){current+="\\"+char;escaped=false;}else if(char==="\\")escaped=true;else if(char===separator){result.push(current);current="";}else current+=char;}if(escaped)current+="\\";result.push(current);return result;}
function parseCard(lines){
 const props=new Map();for(const line of lines){if(!line||/^BEGIN:VCARD$/i.test(line)||/^END:VCARD$/i.test(line))continue;const match=line.match(/^([^:;]+)((?:;[^:]*)?):(.*)$/);if(!match)continue;const key=match[1].split(".").pop().toUpperCase();const params=match[2]||"";const value=match[3];const entry={params,value};const list=props.get(key)||[];list.push(entry);props.set(key,list);}
 const first=(key)=>props.get(key)?.[0]?.value||"";
 const fn=unescapeValue(first("FN"));const n=splitEscaped(first("N"),";").map(unescapeValue);const firstName=n[1]||"",lastName=n[0]||"";
 const displayName=fn||[firstName,lastName].filter(Boolean).join(" ")||unescapeValue(first("ORG"))||"";
 if(!displayName)return null;
 const values=key=>(props.get(key)||[]).map(x=>unescapeValue(x.value)).filter(Boolean);
 const emails=values("EMAIL"),phones=values("TEL"),org=unescapeValue(first("ORG")),title=unescapeValue(first("TITLE")),notes=values("NOTE").join("\n");
 const categories=values("CATEGORIES").flatMap(x=>splitEscaped(x,",").map(unescapeValue)).filter(Boolean);
 const addresses=values("ADR").map(x=>({label:"Adresse",formatted:splitEscaped(x,";").map(unescapeValue).filter(Boolean).join(", ")})).filter(x=>x.formatted);
 const links=values("URL").map(url=>({label:"Site",url})).filter(x=>/^https:\/\//i.test(x.url));
 return {display_name:displayName,first_name:firstName||null,last_name:lastName||null,email:emails[0]||null,phone:phones[0]||null,company:org||null,job_title:title||null,notes:notes||null,tags:[...new Set(categories)].slice(0,50),addresses:addresses.slice(0,20),social_links:links.slice(0,30),_extra:{emails:emails.length,phones:phones.length,links:links.length,hasPhoto:props.has("PHOTO")}};
}
export function parseVCardText(text){
 const lines=unfold(text),cards=[];let current=null;for(const line of lines){if(/^BEGIN:VCARD$/i.test(line)){current=[];continue;}if(/^END:VCARD$/i.test(line)){if(current)cards.push(current);current=null;continue;}if(current)current.push(line);}
 return cards.map(parseCard).filter(Boolean).slice(0,1000);
}
export function findVCardDuplicates(incoming,existing){
 const emails=new Set(),phones=new Set();for(const contact of existing||[]){if(contact.email)emails.add(String(contact.email).trim().toLowerCase());if(contact.phone){const p=String(contact.phone).replace(/\D/g,"");if(p)phones.add(p);}}
 return incoming.map(contact=>{const email=String(contact.email||"").trim().toLowerCase(),phone=String(contact.phone||"").replace(/\D/g,"");const duplicate=!!((email&&emails.has(email))||(phone&&phones.has(phone)));if(email)emails.add(email);if(phone)phones.add(phone);return {...contact,_duplicate:duplicate};});
}

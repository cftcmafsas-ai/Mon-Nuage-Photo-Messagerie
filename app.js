(() => {
const names={photos:"Mes photos",messages:"Messagerie",collections:"Collections",people:"Personnes & animaux",shared:"Partagés avec moi",documents:"Documents & dossiers",search:"Recherche intuitive",creative:"Atelier créatif",imports:"Importer",settings:"Apparence & réglages"};
const descriptions={
collections:"Albums thématiques, moments de vie, lieux et collections automatiques seront chargés depuis Mon Univers. Les couvertures et présentations seront personnalisables.",
people:"Les regroupements de personnes et d'animaux seront proposés avec confirmation humaine avant toute attribution. Les profils pourront réunir photos, coordonnées et liens autorisés.",
shared:"Les albums, photos et documents partagés apparaîtront selon les autorisations accordées. Vous pourrez retrouver les éléments échangés avec chaque contact.",
documents:"Une bibliothèque visuelle moderne : dossiers illustrés, couvertures, aperçus PDF et fichiers, filtres, étiquettes, tri et recherche. Les originaux et métadonnées resteront gérés par Mon Univers.",
search:"La recherche utilisera les métadonnées et index centraux disponibles, avec des critères naturels : personnes, animaux, lieux, dates, événements et contenus.",
creative:"Un atelier visuel pour recadrer, ajuster la lumière, les couleurs et la netteté, appliquer des effets, comparer avant/après et créer des compositions.",
imports:"Préparer les imports officiels et les archives Google Photos, iCloud, WhatsApp, Messenger et Messages, selon les possibilités de chaque service. Les originaux seront préservés et les imports suivis.",
settings:"Personnaliser les palettes, les transparences, les reliefs lumineux, les animations, les contrastes et la présentation des dossiers."
};
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);let timer;
function notify(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>t.classList.remove("show"),2800)}
function show(name){
 if(!names[name])return;
 $$(".view").forEach(v=>v.classList.remove("active"));
 $$(".nav").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
 $$(".mobile-dock button").forEach(b=>b.classList.toggle("dock-active",b.dataset.view===name));
 if(name==="photos"||name==="messages")$("#"+name).classList.add("active");
 else{
  $("#generic-title").innerHTML=names[name]+'<span>.</span>';
  $("#generic-heading").textContent=names[name];
  $("#generic-copy").textContent=descriptions[name]||"Cette fonction sera reliée aux services centraux après validation des accès.";
  $("#generic-subtitle").textContent=name==="documents"?"Une bibliothèque élégante pour vos fichiers, dossiers et archives.":"Un espace pensé pour retrouver et organiser vos contenus.";
  $("#generic").classList.add("active");
 }
 $("#crumb").textContent=names[name];
 window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-view]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.go)));
$$("[data-connect]").forEach(b=>b.addEventListener("click",()=>notify("Le raccordement sécurisé à Mon Univers reste à configurer. Aucune donnée n'est enregistrée ici.")));
$("#search-open").addEventListener("click",()=>{show("search");$("#query")?.focus()});
$("#search-go").addEventListener("click",()=>notify($("#query").value.trim()?"La recherche sera disponible après le raccordement à Mon Univers.":"Saisissez quelques mots pour préparer votre recherche."));
$("#query").addEventListener("keydown",e=>{if(e.key==="Enter")$("#search-go").click()});
})();
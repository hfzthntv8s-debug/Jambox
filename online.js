(()=>{
let me=null,D0=null,busy=false;try{me=JSON.parse(localStorage.getItem("mp_me"))}catch(e){}
const api=async(act,a={})=>{const r=await fetch(CLOUD_URL+"/rest/v1/rpc/mp",{method:"POST",headers:{apikey:CLOUD_KEY,"Content-Type":"application/json"},body:JSON.stringify({u:me.u,p:me.p,act,a})});const j=await r.json();if(!r.ok)throw new Error(j.message);return j};
const bag=r=>r=="x"?S.x:S.e, nm=k=>{const[r,i]=k.split(":");return (r=="x"?"Exclusive ":"Epic ")+(A[i]?A[i][0]+" – "+A[i][4]:"?")};
const local=()=>["e","x"].flatMap(r=>Object.keys(bag(r)).filter(i=>bag(r)[i]).map(i=>r+":"+i));
const drop=k=>{const[r,i]=k.split(":");delete bag(r)[i];if(r=="e")delete S.n[i]};

async function sync(){if(!me||busy||!CLOUD_URL)return;busy=true;try{
 let d=await api("state");const known=new Set(S.on||[]);let changed=false;
 const srv=()=>new Map(d.cards.map(c=>[c.rar+":"+c.song,c]));
 for(const k of known){const[r,i]=k.split(":");
  if(!srv().has(k)){drop(k);changed=true}
  else if(!bag(r)[i]){d=await api("release",{rar:r,song:+i});changed=true}}
 for(const k of local())if(!known.has(k)&&!srv().has(k)){const[r,i]=k.split(":");const res=await api("claim",{rar:r,song:+i});changed=true;
  if(res.taken){drop(k);S.coins+=RP[r];toast(nm(k)+" already belongs to someone, you get coins")}else d=res}
 for(const[k,c]of srv()){const[r,i]=k.split(":");if(!bag(r)[i]){bag(r)[i]=1;changed=true}if(r=="e"&&S.n[i]!=c.n){S.n[i]=c.n;changed=true}}
 const pay=(await api("collect")).pay;if(pay){S.coins+=pay;changed=true;toast("Sold: +"+pay)}
 S.on=[...srv().keys()];const nw=JSON.stringify(d)!=JSON.stringify(D0);D0=d;if(changed)save();if(changed||(nw&&(tab=="m"||tab=="p")))render();loadPlayers()
}catch(e){toast(e.message)}busy=false}

const esc2=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const local0=mkPage, add0=mkAdd;
const row=(title,sub,btn)=>`<div class="qrow"><div style="flex:1;min-width:0"><b>${title}</b><div style="font-size:13px">${sub}</div></div>${btn}</div>`;
const qb=(attr,t)=>`<button class="qrr" style="padding:8px 12px" ${attr}>${t}</button>`;
mkPage=function(){
 if(!CLOUD_URL)return local0();
 const head=`<h2 style="margin:4px 0 12px;text-align:center">Trade</h2>`;
 if(!me)return head;
 const d=D0;if(!d)return head+"<p>Loading...</p>";
 return head+`<div class="chips"><button class="chip ${mkTab=="all"?"on":""}" onclick="mkTab='all';render()">Marketplace</button><button class="chip ${mkTab=="me"?"on":""}" onclick="mkTab='me';render()">My offers</button></div>
 <div style="display:flex;gap:8px;margin-top:10px"><input id="mq" placeholder="Search..." autocomplete="off" value="${esc2(mq)}" style="flex:1;min-width:0;margin:0"><select id="mf2" aria-label="Filter" style="background:var(--card);color:#fff;border:0;border-radius:14px;padding:0 10px;font-size:15px">${[["song","Songs"],["artist","Artist"],["user","User"]].map(([v,t])=>`<option value="${v}" ${mf==v?"selected":""}>${t}</option>`).join("")}</select></div>
 <button class="btn" onclick="mkAdd()">List a song</button><div id="mres" style="margin-top:12px">${results()}</div>`;
};
let mq="",mf="song",players=null,perr="",plast=0,pdata="";
const empty=t=>`<p style="color:var(--mu)">${t}</p>`;
function results(){
 const q=mq.trim().toLowerCase();
 if(mf=="user"){
  if(perr)return empty(esc2(perr));
  if(!players)return empty("Loading players...");
  return players.filter(x=>(x.name+" "+(x.data.name||"")).toLowerCase().includes(q)).slice(0,50).map(x=>`<div class="qrow" data-pl="${esc2(x.name)}"><div style="flex:1;min-width:0"><b>${esc2(x.name)}</b><div style="font-size:13px">Level ${+x.data.lvl||1}</div></div></div>`).join("")||empty("No players found.")}
 return D0.offers.filter(o=>(mkTab=="all"||o.by==me.u)&&(!q||String((A[o.song]||[])[mf=="song"?0:4]||"").toLowerCase().includes(q))).map(o=>row(esc2(nm(o.rar+":"+o.song))+(o.rar=="e"?" #"+o.n:""),
  `from ${esc2(o.by)}${o.dest?" to "+esc2(o.dest):""} · ${o.price?"🪙 "+o.price:""}${o.want?" wants "+esc2(nm(o.want)):""}${!o.price&&!o.want?"Gift":""}`,
  qb(`data-o="${o.id}"`,o.by==me.u?"Remove":o.want?"Trade":"Buy"))).join("")||empty(q?"No offers found.":"No offers yet.");
}
const paint=()=>{const el=document.getElementById("mres");if(el)el.innerHTML=results()};
/* eigenes Profil veröffentlichen und alle Spieler laden (siehe market.sql) */
async function loadPlayers(force){
 if(!me||!CLOUD_URL)return;const P=S.prof;
 const data={name:P.name,ac:P.ac,bn:P.bn,bio:P.bio,lvl:lvl(),show:(P.show||[]).filter(v=>v!=null).map(v=>{const x=typeof v=="string",a=A[x?+v.slice(1):v];return a?{t:a[0],a:a[4],r:x?"Exclusive":"Epic"}:null}).filter(Boolean)};
 const j=JSON.stringify(data);if(!force&&j==pdata&&Date.now()-plast<60000)return;pdata=j;plast=Date.now();
 try{players=await rpc("jb_players",{p_u:me.u,p_p:me.p,p_data:data});perr=""}catch(e){perr="Player search is not available yet."}
 if(mf=="user")paint();
}
function profile(n){
 const x=(players||[]).find(x=>x.name==n);if(!x)return;const d=x.data,ac=/^#[0-9a-f]{3,8}$/i.test(d.ac)?d.ac:"#1ed760";
 const friend=D0.friends.includes(n),req=D0.requests.includes(n);
 sheet(`<div class="banner" style="background:${BN[+d.bn]||BN[0]}"></div><div class="av" style="background:${ac}">${esc2(n.charAt(0).toUpperCase())}</div><h2 style="margin:8px 4px 0">${esc2(d.name||n)}</h2><p style="color:var(--mu);margin:2px 4px">@${esc2(n)} · Level ${+d.lvl||1}</p><p>${esc2(d.bio||"")}</p><h3>Showcase</h3>${(d.show||[]).map(c=>row(esc2(c.t),esc2(c.a)+" · "+esc2(c.r),"")).join("")||empty("Nothing here yet.")}${friend?'<button class="btn" disabled>Friends</button>':`<button class="btn" data-f="${esc2(n)}">${req?"Accept request":"Add friend"}</button>`}`);
}
document.addEventListener("input",ev=>{if(ev.target.id=="mq"){mq=ev.target.value;paint()}});
document.addEventListener("change",ev=>{if(ev.target.id=="mf2"){mf=ev.target.value;paint();if(mf=="user")loadPlayers(true)}});
document.addEventListener("click",ev=>{const r=ev.target.closest("[data-pl]");if(r)profile(r.dataset.pl)});
/* Suchfeld behält den Fokus, wenn die Seite neu gezeichnet wird */
const r0=render;render=function(...a){const e=document.activeElement,had=e&&e.id=="mq",pos=had?e.selectionStart:0;const out=r0.apply(this,a);if(had){const n=document.getElementById("mq");if(n){n.focus();n.setSelectionRange(pos,pos)}}return out};
/* Freunde und Logout im Profil */
const pt0=ptab;ptab=function(){const h=pt0(),d=D0;if(!me)return h;
 return h+`<h3>Friends</h3>${d?d.friends.map(n=>row(esc2(n),"Friend","")).join("")+d.requests.map(n=>row(esc2(n),"Wants to be your friend",qb(`data-f="${esc2(n)}"`,"Accept"))).join(""):""}<button class="btn s" id="mnew">Add friend</button><button class="btn s" id="mout">Log out</button>`};
mkAdd=function(){
 if(!CLOUD_URL)return add0();
 const mine=local().filter(k=>(S.on||[]).includes(k));
 if(!mine.length)return toast("You need an Epic or Exclusive","n");
 const all=A.flatMap((_,i)=>["e:"+i,"x:"+i]).map(k=>`<option value="${k}">${esc2(nm(k))}</option>`).join("");
 sheet(`<div class="qttl">List a song</div><select id="mc">${mine.map(k=>`<option value="${k}">${esc2(nm(k))}</option>`).join("")}</select>
 <select id="mt"><option value="">Everyone (marketplace)</option>${D0.friends.map(n=>`<option>${esc2(n)}</option>`).join("")}</select>
 <input id="mpr" type="number" min="0" placeholder="Price in coins"><select id="mw"><option value="">No song in return</option>${all}</select><button class="btn" id="mof">List</button>`);
};
const val=id=>document.getElementById(id).value.trim();
const run=async(f)=>{try{await f();await sync();document.querySelector(".sheet")?.remove();render()}catch(e){toast(e.message)}};
document.addEventListener("click",ev=>{const t=ev.target;
 if(t.id=="mout"){clPush().finally(()=>{CL=null;localStorage.removeItem("jb_cloud");localStorage.removeItem("mp_me");location.reload()})}
 else if(t.id=="mnew")sheet(`<div class="qttl">Add friend</div><input id="mf" placeholder="Friend's name"><button class="btn" id="madd">Send request</button>`);
 else if(t.id=="madd"||t.dataset.f)run(()=>api("friend",{name:t.dataset.f||val("mf").toLowerCase()}));
 else if(t.id=="mof"){const[r,i]=val("mc").split(":");run(()=>api("offer",{rar:r,song:+i,to:val("mt"),price:+val("mpr")||0,want:val("mw")}))}
 else if(t.dataset.o){const o=D0.offers.find(o=>o.id==t.dataset.o),mine=o.by==me.u;
  if(!mine&&S.coins<o.price)return toast("Not enough coins");
  run(async()=>{await sync();await api("accept",{id:o.id});if(!mine){S.coins-=o.price;save()}})}
});
const gate=document.getElementById("gate");
/* Spielstand pro Account: beim Start den neueren Stand aus der Cloud holen */
async function pull(){
 if(!me||!CLOUD_URL||clBusy)return;
 const r=await rpc("jb_load",{p_u:me.u,p_p:me.p}), same=CL&&CL.u==me.u;
 if(r.found&&(!same||CL.conflict||r.v>CL.v)){
  S=Object.assign(D(),JSON.parse(r.data));save();
  CL={u:me.u,p:me.p,v:r.v,last:JSON.stringify(S)};clKeep();location.reload()}
 else if(!same){CL={u:me.u,p:me.p,v:0,last:""};clKeep();await clPush()}
}
async function login(){
 const err=document.getElementById("ge"),u=val("gu").toLowerCase(),p=document.getElementById("gp").value;
 if(!CLOUD_URL){err.textContent="Online mode is not set up yet";return}
 me={u,p};
 try{await api("state")}catch(e){me=null;err.textContent=e.message;return}
 const last=localStorage.getItem("mp_last");
 if(last&&last!=u){ // jeder Account hat auf diesem Geraet seinen eigenen Spielstand
  const cur=localStorage.getItem("sc2");if(cur)localStorage.setItem("sc2_"+last,cur);
  const own=localStorage.getItem("sc2_"+u);own?localStorage.setItem("sc2",own):localStorage.removeItem("sc2");
  localStorage.removeItem("jb_cloud")}
 CL=null; // nie den Stand des vorherigen Spielers hochladen
 localStorage.setItem("mp_last",u);localStorage.setItem("jb_user",u);localStorage.setItem("mp_me",JSON.stringify(me));location.reload()
}
if(me)gate?.remove();
else if(gate){document.getElementById("gb").onclick=login;document.getElementById("gp").onkeydown=e=>{if(e.key=="Enter")login()}}
pull().catch(e=>toast(e.message)).finally(()=>{sync();setInterval(sync,5000)});
setInterval(()=>{if(!CL||CL.conflict)pull().catch(()=>{})},10000);
})();

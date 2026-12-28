(()=>{
let me=null,D0=null,busy=false;try{me=JSON.parse(localStorage.getItem("mp_me"))}catch(e){}
/* Ohne Internet kein Spielen: Sperrbildschirm, solange der Server nicht erreichbar ist */
let net=false;
function setNet(ok){
 net=ok;let el=document.getElementById("offl");
 if(ok||!localStorage.getItem("mp_me"))return el?.remove(); // beim Einloggen zeigt das Login-Feld den Fehler
 if(!el){el=document.createElement("div");el.id="offl";el.setAttribute("role","alertdialog");el.style.cssText="position:fixed;inset:0;z-index:99999;background:#150c26;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;touch-action:none";document.body.appendChild(el);document.activeElement?.blur()}
 el.innerHTML='<h2 style="margin:0 0 8px">'+(navigator.onLine?"Connecting...":"No connection")+'</h2><p style="color:#9a9a9a">Jambox needs an internet connection.</p>';
}
/* Feste Song-ID aus Kuenstler + Titel: die Listenposition ist auf jedem Handy anders */
const NEW=1000000, sidC=[];let idx=new Map(),idxN=0;
const sid=i=>{if(sidC[i])return sidC[i];const t=xnorm(A[i][4])+"|"+xnorm(A[i][0]);let h=2166136261;for(let k=0;k<t.length;k++)h=Math.imul(h^t.charCodeAt(k),16777619)>>>0;return sidC[i]=NEW+h%2146000000};
const toIdx=(id,r)=>{for(;idxN<A.length;idxN++){const k=sid(idxN);idx.has(k)?idx.get(k).push(idxN):idx.set(k,[idxN])}const l=idx.get(+id);return l?l.find(i=>S[r]&&S[r][i])??l[0]:null};
const out=a=>{const b={...a};if(b.raw){delete b.raw;return b}if(b.song!=null)b.song=sid(+b.song);if(b.want){const[r,i]=b.want.split(":");b.want=r+":"+sid(+i)}return b};
async function learn(list){const miss=[...new Set(list.filter(n=>n>=NEW&&toIdx(n,"e")==null))];if(!miss.length)return;
 try{const rows=await rpc("jb_songs",{p_u:me.u,p_p:me.p,p_add:[],p_ids:miss});let ad=false;for(const x of rows)if(xpush(x.a,x.t,x.g)){XT.list.push([x.a,x.t,x.g]);ad=true}
  if(ad)xreq("readwrite",st=>st.put(XT.list,"list")).catch(()=>{})}catch(e){}}
async function inn(j){if(!j||!j.cards)return j;
 const wants=j.offers.flatMap(o=>o.bids.map(b=>b.want&&+b.want.split(":")[1]).filter(Boolean));
 await learn([...j.cards.map(c=>c.song),...j.offers.map(o=>o.song),...wants]);
 j.cards=j.cards.map(c=>c.song<NEW?{...c,old:c.song}:{...c,song:toIdx(c.song,c.rar)}).filter(c=>c.song!=null&&A[c.song]);
 j.offers=j.offers.filter(o=>o.song>=NEW&&toIdx(o.song,o.rar)!=null).map(o=>({...o,song:toIdx(o.song,o.rar),bids:o.bids.map(b=>{if(!b.want)return b;const[r,n]=b.want.split(":"),i=toIdx(n,r);return{...b,want:i==null?null:r+":"+i}})}));
 if(j.owned){const x=j.owned.x.map(n=>toIdx(n,"x")).filter(i=>i!=null),e={};for(const n in j.owned.e){const i=toIdx(n,"e");if(i!=null)e[i]=j.owned.e[n]}j.owned={x,e}}
 return j}
const sent=new Set();
async function tellSongs(cards){const add=cards.filter(c=>!sent.has(c.song)).map(c=>({id:sid(c.song),a:A[c.song][4],t:A[c.song][0],g:A[c.song][1],i:c.song}));if(!add.length)return;
 try{await rpc("jb_songs",{p_u:me.u,p_p:me.p,p_add:add,p_ids:[]});add.forEach(x=>sent.add(x.i))}catch(e){}}
const api=async(act,a={})=>{
 const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);let r,j;
 try{r=await fetch(CLOUD_URL+"/rest/v1/rpc/mp",{method:"POST",signal:c.signal,headers:{apikey:CLOUD_KEY,"Content-Type":"application/json"},body:JSON.stringify({u:me.u,p:me.p,act,a:out(a)})});j=await r.json()}
 catch(e){setNet(false);throw new Error("No connection")}
 finally{clearTimeout(t)}
 if(r.status>=500){setNet(false);throw new Error("No connection")}
 setNet(true);
 if(!r.ok){if(/was renamed/.test(j.message)&&localStorage.getItem("mp_me"))logout();throw new Error(j.message)}
 return inn(j)};
const logout=()=>{CL=null;localStorage.removeItem("jb_cloud");localStorage.removeItem("mp_me");location.reload()};
if(me&&CLOUD_URL){setNet(false);addEventListener("offline",()=>setNet(false));addEventListener("online",()=>sync())}
const bag=r=>r=="x"?S.x:S.e, nm=k=>{const[r,i]=k.split(":");return (r=="x"?"Exclusive ":"Epic ")+(A[i]?A[i][0]+" – "+A[i][4]:"?")};
const local=()=>["e","x"].flatMap(r=>Object.keys(bag(r)).filter(i=>bag(r)[i]&&A[i]).map(i=>r+":"+i));
const drop=k=>{const[r,i]=k.split(":");delete bag(r)[i];const v=r=="x"?"x"+i:i;if(VS[v]){vidDel(v).catch(()=>{});delete VS[v]}if(r=="e")delete S.n[i]};

/* Was anderen gehoert: Exclusives fallen nicht mehr, Epics bekommen die naechste freie Nummer */
let TK=null;try{TK=JSON.parse(localStorage.getItem("jb_taken"))}catch(e){}
function setTaken(t){if(!t)return;TK=t;window.jbTaken=new Set(t.x);try{localStorage.setItem("jb_taken",JSON.stringify(t))}catch(e){}}
if(me)setTaken(TK);
/* Reservieren BEVOR die Karte angezeigt wird: der Server vergibt Nummer und Exclusive, nicht das Handy */
function reserve(rar,i){try{const x=new XMLHttpRequest();x.open("POST",CLOUD_URL+"/rest/v1/rpc/mp",false);x.setRequestHeader("apikey",CLOUD_KEY);x.setRequestHeader("Content-Type","application/json");x.send(JSON.stringify({u:me.u,p:me.p,act:"claim",a:{rar,song:sid(i)}}));return x.status<300?JSON.parse(x.responseText):null}catch(e){return null}}
const next0=nextN;nextN=function(i){if(!me||!CLOUD_URL)return next0(i);const c=(reserve("e",i)?.cards||[]).find(c=>c.rar=="e"&&c.song==sid(i));return c?c.n:0}; // 0 = ohne Nummer, bis der Server antwortet
window.jbReserveX=i=>{if(!me||!CLOUD_URL)return true;const d=reserve("x",i);if(!d)return false;if(d.taken){(window.jbTaken||(window.jbTaken=new Set)).add(i);return false}return true};
/* noch nicht eingesammelte Box-Karten: reserviert, aber noch nicht in der Collection */
const pending=()=>new Set((S.pend||[]).map(([i,r])=>(r===true?"e":r)+":"+i).filter(k=>k[0]=="e"||k[0]=="x"));
const give0=give;give=function(i,r){const ok=give0(i,r);if(ok&&me&&(r===true||r=="e"||r=="x"))setTimeout(sync,50);return ok}; // sofort beim Server anmelden
async function sync(){if(!me||busy||!CLOUD_URL)return;busy=true;try{
 await window.xReady;
 let d=await api("state");
 /* alte Eintraege (Listenposition) einmalig auf die feste ID umziehen */
 const olds=d.cards.filter(c=>c.old!=null);
 for(const c of olds){const k=c.rar+":"+c.song;
  if(!d.cards.some(x=>x.old==null&&x.rar==c.rar&&x.song==c.song)){const res=await api("claim",{rar:c.rar,song:c.song});if(res.taken){drop(k);S.coins+=RP[c.rar];toast(nm(k)+" already belongs to someone, you get coins")}else bag(c.rar)[c.song]=1}
  await api("release",{rar:c.rar,song:c.old,raw:true});}
 if(olds.length){save();d=await api("state")}
 const known=new Set(S.on||[]);let changed=false;
 const srv=()=>new Map(d.cards.map(c=>[c.rar+":"+c.song,c]));
 for(const k of known){const[r,i]=k.split(":");
  if(!srv().has(k)){drop(k);changed=true}
  else if(!bag(r)[i]&&!pending().has(k)){d=await api("release",{rar:r,song:+i});changed=true}}
 for(const k of local())if(!known.has(k)&&!srv().has(k)){const[r,i]=k.split(":");const res=await api("claim",{rar:r,song:+i});changed=true;
  if(res.taken){d=await api("state");if(srv().has(k))continue;drop(k);S.coins+=RP[r];toast(nm(k)+" already belongs to someone, you get coins")}else d=res}
 for(const k of pending())if(!srv().has(k)){const[r,i]=k.split(":");const res=await api("claim",{rar:r,song:+i});
  if(!res.taken)d=res;else{d=await api("state");if(!srv().has(k)){const e=S.pend.find(([j,q])=>j==i&&q=="x");if(e)e[1]="b";changed=true}}}
 for(const[k,c]of srv()){const[r,i]=k.split(":");if(!bag(r)[i]&&!pending().has(k)){bag(r)[i]=1;changed=true}if(r=="e"&&S.n[i]!=c.n){S.n[i]=c.n;changed=true}}
 await tellSongs(d.cards);
 try{const set=d.cards.map(c=>({song:sid(c.song),rar:c.rar,b:(S.bd&&S.bd[c.rar+":"+c.song])||null})).filter(c=>c.b);
  const got=await rpc("jb_badges",{p_u:me.u,p_p:me.p,p_set:set});S.bd=S.bd||{};
  for(const c of d.cards){const k=c.rar+":"+c.song,h=got.find(g=>g.rar==c.rar&&g.song==sid(c.song));const b=h?h.badge:null;
   if((S.bd[k]||null)!=b){b?S.bd[k]=b:delete S.bd[k];changed=true}}}catch(e){}
 const pay=(await api("collect")).pay;if(pay){S.coins+=pay;changed=true;toast("+"+pay+" coins")}
 S.on=[...srv().keys()];setTaken(d.owned);const nw=JSON.stringify(d)!=JSON.stringify(D0);D0=d;if(changed)save();if(changed||(nw&&(tab=="m"||tab=="p")))render();if(nw)paintBox();loadPlayers()
}catch(e){if(net)toast(e.message)}busy=false}

const esc2=t=>String(t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const local0=mkPage, add0=mkAdd;
const row=(title,sub,btn)=>`<div class="qrow"><div style="flex:1;min-width:0"><b>${title}</b><div style="font-size:13px">${sub}</div></div>${btn}</div>`;
const qb=(attr,t)=>`<button class="qrr" style="padding:8px 12px" ${attr}>${t}</button>`;
mkPage=function(){
 if(!CLOUD_URL)return local0();
 const head=`<h2 style="margin:4px 0 12px;text-align:center">Trade</h2>`;
 if(!me)return head;
 const d=D0;if(!d)return head+"<p>Loading...</p>";
 const inN=reqs.filter(toMe).length+d.offers.reduce((s,o)=>s+(o.by==me.u?o.bids.length:0),0);
 const chip=(v,t)=>`<button class="chip ${mkTab==v?"on":""}" onclick="mkTab='${v}';render()">${t}</button>`;
 const tabs=`<div class="chips">${chip("all","Marketplace")}${chip("tr","Trades"+(inN?" "+inN:""))}${chip("me","My offers")}</div>`;
 if(mkTab=="tr"){const mine=d.offers.filter(o=>o.by==me.u);
  return head+tabs+`<div style="margin-top:12px">${reqRows(true)}${listRows(mine)}${!mine.length&&!reqs.some(toMe)?empty("No trade requests yet."):""}</div>`}
 if(mkTab=="me"){const bids=d.offers.filter(o=>o.by!=me.u&&o.bids[0]);
  return head+tabs+`<div style="margin-top:12px">${reqRows(false)}${bidRows(bids)}${!bids.length&&!reqs.some(r=>!toMe(r))?empty("You haven't offered on anything yet."):""}</div>`}
 return head+tabs+`
 <div style="display:flex;gap:8px;margin-top:10px"><input id="mq" placeholder="Search..." autocomplete="off" value="${esc2(mq)}" style="flex:1;min-width:0;margin:0"><select id="mf2" aria-label="Filter" style="background:var(--card);color:#fff;border:0;border-radius:14px;padding:0 10px;font-size:15px">${[["song","Songs"],["artist","Artist"],["user","User"]].map(([v,t])=>`<option value="${v}" ${mf==v?"selected":""}>${t}</option>`).join("")}</select></div><div id="mres" style="margin-top:12px">${results()}</div>`;
};
let mq="",mf="song",players=null,perr="",plast=0,pdata="";
const disp=u=>esc2((players||[]).find(x=>x.name==u)?.data.name||u);
const empty=t=>`<p style="color:var(--mu)">${t}</p>`;
function results(){
 const q=mq.trim().toLowerCase();
 if(mf=="user"){
  if(perr)return empty(esc2(perr));
  if(!players)return empty("Loading players...");
  return players.filter(x=>(x.name+" "+(x.data.name||"")).toLowerCase().includes(q)).slice(0,50).map(x=>`<div class="qrow" data-pl="${esc2(x.name)}"><div style="flex:1;min-width:0"><b>${disp(x.name)}</b><div style="font-size:13px">@${esc2(x.name)} · Level ${+x.data.lvl||1}</div></div></div>`).join("")||empty("No players found.")}
 const list=D0.offers.filter(o=>(mkTab=="all"||o.by==me.u)&&(!q||String((A[o.song]||[])[mf=="song"?0:4]||"").toLowerCase().includes(q)));
 if(mkTab=="me")return list.map(o=>`<div style="margin-bottom:18px">${row(title(o),o.dest?"Only for "+disp(o.dest):"On the market",qb(`data-unlist="${o.id}"`,"Remove"))}${bidList(o)}</div>`).join("")||empty(q?"No songs found.":"No songs listed yet. Open a card in your collection to list it.");
 if(!list.length)return empty(q?"No songs found.":"Nothing on the market yet.");
 /* Karten wie in der eigenen Collection, darueber der Anbieter */
 return `<div class="grid">${list.map(o=>`<div style="min-width:0;text-align:center"><div style="font-size:13px;font-weight:800;margin-bottom:6px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${pl(o.by)}</div><div data-mk="${o.id}" style="text-align:left;cursor:pointer">${mCard(o)}</div></div>`).join("")}</div>`;
}
const mCard=o=>tCard(o.song,o.rar,o.n).replace('<div class="card','<div data-v="1" class="card');
/* Karte vom Markt: gleiche Ansicht wie in einer fremden Collection */
function marketView(id){
 const o=D0&&D0.offers.find(o=>o.id==id);if(!o)return toast("This song is no longer listed.");
 const mine=o.by==me.u,b=!mine&&o.bids[0];
 const el=tPage("cardpage",`<div style="text-align:center;font-weight:800;font-size:17px;margin:4px 0">${pl(o.by)}</div>${big(mCard(o))}${mine?`<button class="btn" data-unlist="${o.id}">Remove from market</button>`:b?`<p style="text-align:center">Your offer: ${bidText(b)}</p><button class="btn" data-unbid="${b.id}">Withdraw offer</button>`:'<button class="btn" id="treq">Request for trade</button>'}`);
 el.querySelectorAll(".card").forEach(x=>x.classList.remove("mini"));
 el.addEventListener("click",ev=>{
  if(ev.target.closest("[data-pl]"))el.remove(); // sonst liegt das Profil darunter
  else if(ev.target.closest("[data-unlist],[data-unbid]"))setTimeout(()=>el.remove()); // erst nach dem globalen Handler schliessen
 });
 const t=el.querySelector("#treq");
 if(t)t.onclick=()=>offerPage({i:o.song,r:o.rar},o.by,(players||[]).find(x=>x.name==o.by)?.data.name||o.by,el.querySelector(".tbig").innerHTML,
  async(coins,sel)=>{if(sel)await tellSongs([{song:sel.i}]);await api("bid",{id:o.id,coins,want:sel?sel.r+":"+sel.i:""});sync()},
  m=>(S.on||[]).includes(m.r+":"+m.i));
}
document.addEventListener("click",ev=>{const c=ev.target.closest("[data-mk]");if(c)marketView(c.dataset.mk)});
const title=o=>esc2(nm(o.rar+":"+o.song))+(o.rar=="e"?" #"+o.n:"");
const bidText=b=>[b.coins?coinTag(b.coins):"",b.want?esc2(nm(b.want)):""].filter(Boolean).join(" + ");
const bidList=o=>o.bids.map(b=>row(pl(b.by),bidText(b),qb(`data-take="${b.id}"`,"Accept")+qb(`data-decline="${b.id}"`,"Decline"))).join("")||empty("No offers on this song yet.");
/* Karte in der Collection: auf den Markt stellen, Angebote sehen */
function marketBtn(i,r){
 const o=D0&&D0.offers.find(o=>o.by==me.u&&o.rar==r&&o.song==i);
 return o?`<button class="btn s vbtn" data-offers="${o.id}">My offers${o.bids.length?" ("+o.bids.length+")":""}</button>`:`<button class="btn s vbtn" data-list="${r}:${i}">List on market</button>`;
}
function offersHtml(id){
 const o=D0.offers.find(o=>o.id==id);
 if(!o)return empty("This song is no longer listed.");
 return `<p>${title(o)}</p>${bidList(o)}<button class="btn s" data-unlist="${o.id}">Remove from market</button>`;
}
const det0=detail;detail=function(i,r){
 if(!r)r=S.x[i]?"x":S.e[i]?"e":S.v&&S.v[i]?"v":S.t[i]?"t":"b";
 det0(i,r);
 if(!me||!CLOUD_URL||(r!="e"&&r!="x")||!bag(r)[i])return;
 const row=document.getElementById("vrow");if(!row)return;
 row.insertAdjacentHTML("beforeend",`<span id="mbtn" data-k="${r}:${i}" style="display:contents">${marketBtn(i,r)}</span>`);
 row.querySelectorAll(".vbtn").forEach(b=>{b.style.padding="9px 10px";b.style.fontSize="13px"});
};
/* offene Ansicht aktuell halten, wenn neue Angebote kommen */
function paintBox(){
 const b=document.getElementById("mbtn");
 if(b){const[r,i]=b.dataset.k.split(":");b.innerHTML=marketBtn(+i,r);b.querySelectorAll(".vbtn").forEach(x=>{x.style.padding="9px 10px";x.style.fontSize="13px"})}
 const l=document.getElementById("olist");if(l)l.innerHTML=offersHtml(l.dataset.id);
}
const paint=()=>{const el=document.getElementById("mres");if(el)el.innerHTML=results()};
/* eigenes Profil veröffentlichen und alle Spieler laden (siehe market.sql) */
async function loadPlayers(force){
 if(!me||!CLOUD_URL)return;const P=S.prof;
 const data={name:P.name,ac:P.ac,bn:P.bn,bio:P.bio,lvl:lvl(),show:(P.show||[]).filter(v=>v!=null).map(v=>{const x=typeof v=="string",a=A[x?+v.slice(1):v];const i=x?+v.slice(1):+v;return a?{t:a[0],a:a[4],r:x?"Exclusive":"Epic",i,n:x?0:S.n[i]||0,bg:(S.bd&&S.bd[(x?"x":"e")+":"+i])||""}:null}).filter(Boolean)};
 syncMedia();syncColl();takeGifts();loadReqs();
 const th=P.theme;if(th)data.th={id:th.id,t:th.t,a:th.a,img:th.img,r:th.r,vinyl:th.vinyl};
 const img=await thumb();if(img&&JSON.stringify(data).length+img.length<4500)data.img=img;
 const j=JSON.stringify(data);if(!force&&j==pdata&&Date.now()-plast<60000)return;pdata=j;plast=Date.now();
 const names=()=>JSON.stringify((players||[]).map(x=>[x.name,x.data.name])),before=names();
 try{players=await rpc("jb_players",{p_u:me.u,p_p:me.p,p_data:data});perr=""}catch(e){perr="Player search is not available yet."}
 if(mf=="user")paint();
 if(names()!=before){if(tab=="m"||tab=="p")render();paintBox()} // neue Namen sofort zeigen
}
/* ganze Profilseite eines anderen Spielers */
const media=new Map(), pl=n=>`<span data-pl="${esc2(n)}" style="text-decoration:underline;cursor:pointer">${disp(n)}</span>`;
async function getMedia(n,k,sig){const id=n+"|"+k+"|"+sig;if(!media.has(id)){const bits=[];let i=0,p,type="";do{p=await rpc("jb_media_get",{p_u:me.u,p_p:me.p,p_name:n,p_key:k,p_part:i});if(!p)throw 0;let t=p.data;if(!i){const c=t.indexOf(",");type=t.slice(5,t.indexOf(";"));t=t.slice(c+1)}bits.push(Uint8Array.from(atob(t),x=>x.charCodeAt(0)));i++}while(i<p.parts);media.set(id,new Blob(bits,{type}))}return media.get(id)}
/* Collection fuer andere sichtbar: eigene Karten hochladen (nur wenn geaendert) */
let collSent="",collT=0,collBusy=false;
async function syncColl(){if(collBusy||Date.now()-collT<60000)return;collBusy=true;collT=Date.now();
 try{await window.xReady;const data={},songs=new Map();
  for(const r of ["x","e","t","b","v"]){const m=RM(r),l=Object.keys(m).filter(i=>m[i]&&A[i]).map(Number);l.forEach(i=>songs.set(i,{song:i}));data[r]=l.map(i=>r=="e"?[sid(i),S.n[i]||0]:sid(i))}
  const j=JSON.stringify(data);
  if(j!=collSent){const all=[...songs.values()];for(let i=0;i<all.length;i+=300)await tellSongs(all.slice(i,i+300));await rpc("jb_coll_set",{p_u:me.u,p_p:me.p,p_data:data});collSent=j}
 }catch(e){}collBusy=false}
async function collPage(n,name){
 document.getElementById("colpage")?.remove();
 const el=document.createElement("div");el.id="colpage";el.style.cssText="position:fixed;inset:0;z-index:4;overflow-y:auto;background:#150c26;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
 el.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:8px 16px 32px"><button class="qback" id="colx" aria-label="Back">‹</button><h2 style="margin:6px 0 12px;text-align:center">${esc2(name)}'s collection</h2><input id="colq" placeholder="Search song or artist..." style="width:100%;box-sizing:border-box"><div id="colf"></div><p id="coln" style="color:var(--mu)">Loading...</p><div class="sc" id="colg"></div><button class="btn s" id="colm" hidden>Show more</button></div>`;
 el.querySelector("#colx").onclick=()=>el.remove();document.body.appendChild(el);
 const $$=q=>el.querySelector(q);let cards=[],shown=60;
 try{const d=await rpc("jb_coll_get",{p_u:me.u,p_p:me.p,p_name:n});
  if(!d){$$("#coln").textContent="Not available yet. This player has to open the new version first.";return}
  const ids=["x","e","t","b","v"].flatMap(r=>(d[r]||[]).map(v=>+(r=="e"?v[0]:v)));
  for(let i=0;i<ids.length;i+=500)await learn(ids.slice(i,i+500));
  for(const r of ["x","e","t","b","v"])for(const v of d[r]||[]){const i=toIdx(r=="e"?v[0]:v,r);if(i!=null&&(r!="v"||VM[i]))cards.push({i,r,n:r=="e"?+v[1]||0:0})}
 }catch(e){$$("#coln").textContent="Couldn't load, try again.";return}
 const html=c=>cardHtml(c.i,c.r,true).replace(/<span class="jbb[^>]*>.*?<\/span>/,"").replace(/<div class="num">#\d+<\/div>/,"").replace('<div class="cov"',(c.n?`<div class="num">#${c.n}</div>`:"")+'<div class="cov"');
 let fil="";const draw=()=>{const q=$$("#colq").value.trim().toLowerCase(),l=cards.filter(c=>(!fil||c.r==fil)&&(!q||(A[c.i][0]+" "+A[c.i][4]).toLowerCase().includes(q)));
  chips($$("#colf"),[["","All"],["x","Exclusive"],["e","Epic"],["t","Shiny"],["b","Base"],["v","Vinyl"]],fil,v=>{fil=v;shown=60;draw()});
  $$("#coln").textContent=l.length+(l.length==1?" card":" cards");$$("#colg").innerHTML=l.slice(0,shown).map(c=>`<div>${html(c)}</div>`).join("");
  [...$$("#colg").children].forEach((w,k)=>w.onclick=()=>cardView(l[k],n,name,html));
  $$("#colg").querySelectorAll(".card").forEach(c=>c.dataset.v="1");$$("#colm").hidden=l.length<=shown};
 $$("#colq").oninput=()=>{shown=60;draw()};$$("#colm").onclick=()=>{shown+=60;draw()};draw();
}
/* Admin: Karten an Freunde spawnen (leer = an mich) */
const adm0=adm;adm=function(){adm0();const a=document.getElementById("adr"),h=a&&a.previousElementSibling&&a.previousElementSibling.previousElementSibling;if(!h)return;
 const i=document.createElement("input");i.id="admto";i.placeholder="Give to username (empty = me)";i.autocapitalize="none";i.autocomplete="off";i.value=AD.to||"";i.oninput=()=>AD.to=i.value;h.before(i)};
const tog0=admTog;admTog=async function(i,r){const to=(AD.to||"").trim().toLowerCase().replace(/^@/,"");
 if(!to||!me||to==me.u.toLowerCase())return tog0(i,r);
 try{await tellSongs([{song:+i}]);await rpc("jb_gift",{p_u:me.u,p_p:me.p,p_to:to,p_song:sid(+i),p_rar:r});toast("Sent to "+to)}catch(e){toast(e.message||"Couldn't send")}};
let giftT=0;
async function takeGifts(){if(Date.now()-giftT<30000)return;giftT=Date.now();
 try{await window.xReady;const l=await rpc("jb_gifts_take",{p_u:me.u,p_p:me.p});if(!l.length)return;await learn(l.map(g=>g.song));let n=0;
  for(const g of l){const i=toIdx(g.song,g.rar);if(i!=null){RM(g.rar)[i]=1;n++}}
  if(n){save();render();toast("You received "+n+(n==1?" card":" cards"))}}catch(e){}}
/* Trade-Anfragen: Karte aus fremder Collection anfragen */
document.head.insertAdjacentHTML("beforeend","<style>.toast{z-index:99999!important}#cardpage .tbig{width:100%!important;max-width:340px}#cardpage .tbig .card{width:100%;height:min(64vh,540px);aspect-ratio:auto;--r:34px;border-radius:34px}#cardpage .tbig .card h2{font-size:24px}</style>");
const chips=(box,list,cur,pick)=>{box.style.cssText="display:flex;gap:8px;overflow-x:auto;padding:10px 0";box.innerHTML="";for(const[v,t]of list){const b=document.createElement("button");b.textContent=t;b.style.cssText="flex:none;border:0;border-radius:99px;padding:8px 14px;font-weight:700;"+(v==cur?"background:#fff;color:#000":"background:#ffffff14;color:#fff");b.onclick=()=>pick(v);box.appendChild(b)}};
function tPage(id,inner){document.getElementById(id)?.remove();const el=document.createElement("div");el.id=id;el.style.cssText="position:fixed;inset:0;z-index:30;overflow-y:auto;background:#150c26;color:#fff;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
 el.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:8px 16px 32px"><button class="qback" aria-label="Back">‹</button>${inner}</div>`;el.querySelector(".qback").onclick=()=>el.remove();document.body.appendChild(el);return el}
const big=h=>`<div class="tbig" style="width:210px;margin:8px auto 24px">${h}</div>`;
function cardView(c,n,name,html){const can=c.r=="e"||c.r=="x";
 const el=tPage("cardpage",big(html(c))+(can?'<button class="btn" id="treq">Request for trade</button>':'<p style="text-align:center;color:var(--mu)">Only Epic and Exclusive cards can be traded.</p>'));
 el.querySelectorAll(".card").forEach(x=>{x.classList.remove("mini");x.dataset.v="1"});
 if(can)el.querySelector("#treq").onclick=()=>offerPage(c,n,name,el.querySelector(".tbig").innerHTML)}
function offerPage(c,n,name,cardH,send,only){
 const mine=["x","e"].flatMap(r=>Object.keys(RM(r)).filter(i=>RM(r)[i]&&A[i]).map(i=>({i:+i,r}))).filter(m=>!only||only(m));
 const el=tPage("offerpage",`<h2 style="text-align:center;margin:4px 0 8px">Request from ${esc2(name)}</h2>${big(cardH)}<h3>Coins</h3><input id="tco" type="number" inputmode="numeric" min="0" placeholder="0" style="width:100%;box-sizing:border-box;font-size:22px;text-align:center"><p style="color:var(--mu);text-align:center">You have ${fmtN(S.coins)} coins</p><h3>Swap a card (optional)</h3><div id="tf"></div><div class="sc" id="tg"></div><div style="position:sticky;bottom:12px;z-index:20;pointer-events:none"><button class="btn" id="tsend" style="width:100%;pointer-events:auto;box-shadow:0 8px 24px #000a">Send request</button></div>`);
 let fil="",sel=null,shown=30;const g=el.querySelector("#tg");
 const draw=()=>{chips(el.querySelector("#tf"),[["","All"],["x","Exclusive"],["e","Epic"]],fil,v=>{fil=v;shown=30;draw()});const l=mine.filter(m=>!fil||m.r==fil);
  g.innerHTML=l.slice(0,shown).map(m=>`<div style="border-radius:24px;outline:${sel&&sel.i==m.i&&sel.r==m.r?"4px solid #7dffa6":"none"}">${cardHtml(m.i,m.r,true)}</div>`).join("")||empty("No Epic or Exclusive cards.");
  if(l.length>shown){const b=document.createElement("button");b.className="btn s";b.textContent="Show more";b.onclick=()=>{shown+=30;draw()};g.appendChild(b)}
  l.slice(0,shown).forEach((m,k)=>g.children[k].onclick=()=>{sel=sel&&sel.i==m.i&&sel.r==m.r?null:m;draw()})};
 draw();
 el.querySelector("#tsend").onclick=async e=>{const coins=Math.floor(+el.querySelector("#tco").value||0),btn=e.target;
  if(coins<0||coins>S.coins)return toast("Not enough coins");if(!coins&&!sel)return toast("Offer coins or a card");
  btn.disabled=true;
  try{if(send)await send(coins,sel);else{if(sel)await tellSongs([{song:sel.i}]);await rpc("jb_trade",{p_u:me.u,p_p:me.p,p_act:"send",p_a:{to:n,song:sid(c.i),rar:c.r,coins,swap_song:sel?sid(sel.i):null,swap_rar:sel?sel.r:null}})}
   S.coins-=coins;save();render();el.remove();document.getElementById("cardpage")?.remove();toast("Request sent")}
  catch(err){btn.disabled=false;toast(err.message||"Couldn't send")}}}
/* Anfragen: eingehende unter "Trades", eigene unter "My offers" */
let reqs=[],reqT=0;
const toMe=r=>r.to.toLowerCase()==me.u.toLowerCase();
const coinTag=c=>`<span style="white-space:nowrap">${tc(T_)} ${fmtN(c)}</span>`;
const tCard=(i,r,n)=>i==null||!A[i]?`<p style="color:var(--mu)">Unknown song</p>`:cardHtml(i,r,true).replace(/<span class="jbb[^>]*>.*?<\/span>/,"").replace(/<div class="num">#\d+<\/div>/,"").replace('<div class="cov"',(r=="e"&&n?`<div class="num">#${n}</div>`:"")+'<div class="cov"');
const tSide=(label,card,coins)=>`<div style="min-width:0;text-align:center"><div style="font-size:11px;font-weight:800;letter-spacing:1px;color:var(--mu);margin-bottom:8px">${label}</div>${card||""}${coins?`<div style="display:inline-block;margin-top:${card?10:36}px;padding:8px 14px;border-radius:99px;background:#ffffff18;font-weight:800;font-size:16px">${coinTag(coins)}</div>`:""}</div>`;
const tBtn=(attr,t,main)=>`<button ${attr} style="flex:1;border:0;border-radius:99px;padding:12px;font-weight:800;font-size:15px;${main?"background:#7dffa6;color:#08210f":"background:#ffffff18;color:#fff"}">${t}</button>`;
const tBox=(head,left,right,buttons)=>`<div style="background:linear-gradient(160deg,#2c1a52,#1d1036);border:1px solid #ffffff1f;border-radius:24px;padding:14px;margin-bottom:14px"><div style="font-weight:800;margin-bottom:12px">${head}</div><div style="display:grid;grid-template-columns:minmax(0,1fr) 36px minmax(0,1fr);align-items:start;gap:6px">${left}<div style="align-self:center;width:36px;height:36px;border-radius:50%;background:#ffffff18;display:flex;align-items:center;justify-content:center;font-size:18px">⇄</div>${right}</div>${buttons?`<div style="display:flex;gap:8px;margin-top:14px">${buttons}</div>`:""}</div>`;
const reqRows=inc=>reqs.filter(r=>toMe(r)==inc).map(r=>{
 const want=tCard(toIdx(r.song,r.rar),r.rar,r.n),give=r.swap_song?tCard(toIdx(r.swap_song,r.swap_rar),r.swap_rar,r.swap_n):"";
 return inc?tBox(disp(r.from)+" wants to trade",tSide("YOU GIVE",want),tSide("YOU GET",give,r.coins),tBtn(`data-req="decline" data-rid="${r.id}"`,"Decline")+tBtn(`data-req="accept" data-rid="${r.id}"`,"Accept",true))
  :tBox("Request to "+disp(r.to),tSide("YOU GIVE",give,r.coins),tSide("YOU GET",want),tBtn(`data-req="cancel" data-rid="${r.id}"`,"Cancel request"))}).join("");
/* Market: Gebote auf eigene Angebote und eigene Gebote im gleichen Look */
const wantCard=w=>{if(!w)return "";const[r,i]=w.split(":");return tCard(+i,r,0)};
const listRows=list=>list.map(o=>{const card=tCard(o.song,o.rar,o.n),rm=`<button class="btn s" data-unlist="${o.id}" style="margin-top:0">Remove listing</button>`;
 return `<div style="margin-bottom:18px">${o.bids.map(b=>tBox(pl(b.by)+" made an offer",tSide("YOU GIVE",card),tSide("YOU GET",wantCard(b.want),b.coins),tBtn(`data-decline="${b.id}"`,"Decline")+tBtn(`data-take="${b.id}"`,"Accept",true))).join("")||`<div style="max-width:130px;margin:0 auto 6px">${card}</div>`+empty("No offers on this card yet.")}${rm}</div>`}).join("");
const bidRows=list=>list.map(o=>{const b=o.bids[0];return tBox("Your offer to "+pl(o.by),tSide("YOU GIVE",wantCard(b.want),b.coins),tSide("YOU GET",tCard(o.song,o.rar,o.n)),tBtn(`data-unbid="${b.id}"`,"Withdraw offer"))}).join("");
async function loadReqs(force){if(!force&&Date.now()-reqT<15000)return;reqT=Date.now();
 try{await window.xReady;const l=await rpc("jb_trade",{p_u:me.u,p_p:me.p,p_act:"list",p_a:{}});await learn(l.flatMap(r=>[r.song,r.swap_song]).filter(Boolean));
  if(l.some(r=>toMe(r)&&!reqs.some(q=>q.id==r.id)))toast("New trade request");const changed=JSON.stringify(l)!=JSON.stringify(reqs);reqs=l;if(changed&&tab=="m")render()}catch(e){}}
document.addEventListener("click",async e=>{const b=e.target.closest&&e.target.closest("[data-req]");if(!b)return;b.disabled=true;
 try{await rpc("jb_trade",{p_u:me.u,p_p:me.p,p_act:b.dataset.req,p_a:{id:+b.dataset.rid}});toast(b.dataset.req=="accept"?"Trade done":"Removed");await loadReqs(true);await sync();render()}catch(err){b.disabled=false;toast(err.message||"Didn't work")}});
async function profile(n){
 if(n==me.u)return;
 if(!(players||[]).some(x=>x.name==n))await loadPlayers(true);
 const x=(players||[]).find(x=>x.name==n);if(!x)return toast(perr||"No profile yet");
 const d=x.data,ac=/^#[0-9a-f]{3,8}$/i.test(d.ac)?d.ac:"#1ed760";
 document.querySelector(".sheet")?.remove();document.getElementById("pfpage")?.remove();
 const el=document.createElement("div");el.id="pfpage";el.style.cssText="position:fixed;inset:0;z-index:4;overflow-y:auto;background:#150c26;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
 const friend=D0&&D0.friends.includes(n),req=D0&&D0.requests.includes(n);
 /* Karten im Showcase: Song ueber Titel und Artist finden, falls die Nummer abweicht */
 const cards=(d.show||[]).map(c=>{const r=c.r=="Exclusive"?"x":"e",same=i=>A[i]&&A[i][0]==c.t&&A[i][4]==c.a;const i=same(c.i)?c.i:A.findIndex((_,k)=>same(k));return i<0?null:{i,r,n:+c.n||0,bg:c.bg,key:(r=="x"?"x":"")+c.i}}).filter(Boolean);
 const card=(c,mini)=>cardHtml(c.i,c.r,mini).replace(/<span class="jbb[^>]*>.*?<\/span>/,"").replace(/^(\s*<div[^>]*>)/,"$1"+badgeHtml(c.bg,c.i)).replace(/<div class="num">#\d+<\/div>/,"").replace('<div class="cov"',(c.r=="e"&&c.n?`<div class="num">#${c.n}</div>`:"")+'<div class="cov"');
 const th=d.th;
 el.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:8px 16px 32px"><button class="qback" id="pfx" aria-label="Back">‹</button><div class="banner" id="pfb" style="margin-top:8px;background:${BN[+d.bn]||BN[0]}"></div><div class="av" id="pfa" style="background:${ac}">${esc2((d.name||n).charAt(0).toUpperCase())}</div>${th?`<div style="height:0;position:relative;z-index:2"><div style="position:absolute;top:-34px;right:0;display:flex;align-items:center;gap:8px;box-sizing:border-box;width:190px;min-height:52px;padding:7px 10px 7px 12px;border-radius:20px;background:#ffffff14;font-size:12px;font-weight:700;color:#fff">${/^https:\/\//.test(th.img)?`<img src="${esc2(th.img)}" alt="" style="width:26px;height:26px;border-radius:13px;flex:none">`:""}<div style="flex:1;min-width:0"><div style="overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc2(th.t)}</div>${({b:"Base",t:"Shiny",e:"Epic",x:"Exclusive",v:"Vinyl"})[th.r]?`<span style="display:inline-block;margin-top:2px;padding:1px 8px;border-radius:99px;background:#d9b3ff;color:#150c26;font-size:11px">${({b:"Base",t:"Shiny",e:"Epic",x:"Exclusive",v:"Vinyl"})[th.r]}</span>`:""}</div><button class="qadd on" id="pfplay" aria-label="Play preview" style="width:26px;height:26px;min-width:26px;padding:0;font-size:11px;flex:none">▶</button></div></div>`:""}<h2 style="margin:8px 4px 0">${esc2(d.name||n)}</h2><p style="color:var(--mu);margin:2px 4px">@${esc2(n)} · Lv. ${+d.lvl||1}</p><p style="margin:8px 4px">${esc2(d.bio||"")}</p><h3>Showcase</h3>${cards.length?`<div class="sc">${cards.map((c,k)=>`<div data-pc="${k}">${card(c,true)}</div>`).join("")}</div>`:empty("Nothing here yet.")}${friend?'<button class="btn" disabled>Friends</button>':`<button class="btn" data-f="${esc2(n)}">${req?"Accept request":"Add friend"}</button>`}<button class="btn s" id="pfcoll">Collection</button></div>`;
 /* eigene Videos nicht auf fremde Karten legen */
 const mine=root=>root.querySelectorAll(".card").forEach(c=>c.dataset.v="1");
 document.body.appendChild(el);mine(el);
 el.querySelector("#pfcoll").onclick=()=>collPage(n,d.name||n);
 let au=null;el.querySelector("#pfx").onclick=()=>{au?.pause();el.remove()};
 const pb=el.querySelector("#pfplay");if(pb)pb.onclick=async()=>{if(au){au.pause();au=null;pb.textContent="▶";return}try{const t=await dzCall("https://api.deezer.com/track/"+(+th.id));au=new Audio(t.preview);au.onended=()=>{au=null;pb.textContent="▶"};await au.play();pb.textContent="❚❚"}catch(e){au=null;toast("Preview not available, tap again")}};
 let list=[];try{list=await rpc("jb_media_list",{p_u:me.u,p_p:me.p,p_name:n})}catch(e){}
 const sig=k=>list.find(m=>m.key==k)?.sig;
 const video=async(root,c)=>{if(!sig(c.key))return;try{const b=await getMedia(n,c.key,sig(c.key)),e=root.querySelector(".card");if(e&&e.isConnected)canvasVideo(e,e.querySelector(".cov"),b)}catch(e){}};
 el.querySelectorAll("[data-pc]").forEach(w=>{const c=cards[+w.dataset.pc];w.onclick=()=>{sheet(card(c,false),false,true);const s=document.querySelector(".sheet");mine(s);video(s,c)}});
 for(const[k,id]of[["pfp","#pfa"],["bnr","#pfb"]])if(sig(k))getMedia(n,k,sig(k)).then(b=>{const t=el.querySelector(id);t.style.background=`url(${URL.createObjectURL(b)}) center/cover`;if(k=="pfp")t.textContent=""}).catch(()=>{});
 el.querySelectorAll("[data-pc]").forEach(w=>video(w,cards[+w.dataset.pc]));
}
/* eigenes Profilbild, Banner und Showcase-Videos fuer andere hochladen */
let remote=null,remoteUser="",upBusy=false,upLast=0;
async function syncMedia(){
 if(upBusy||Date.now()-upLast<15000)return;upBusy=true;upLast=Date.now();
 try{await vidReady;
  if(!remote||remoteUser!=me.u){remote=await rpc("jb_media_list",{p_u:me.u,p_p:me.p,p_name:me.u});remoteUser=me.u}
  const keys=["pfp","bnr",...(S.prof.show||[]).filter(v=>v!=null).map(String)].filter(k=>VS[k]);
  for(const m of[...remote])if(!keys.includes(m.key)){await rpc("jb_media_set",{p_u:me.u,p_p:me.p,p_key:m.key,p_sig:"",p_part:0,p_parts:0,p_data:null});remote.splice(remote.indexOf(m),1)}
  for(const k of keys){const b=await vidGet(k);if(!b)continue;const sig=b.size+"-"+b.type;if(remote.some(m=>m.key==k&&m.sig==sig))continue;
   const L=1050000,parts=Math.ceil(b.size/L); // durch 3 teilbar, damit die Base64-Teile zusammenpassen
   for(let i=0;i<parts;i++){const url=await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(b.slice(i*L,(i+1)*L))});
    const data=(i?"":"data:"+b.type+";base64,")+url.slice(url.indexOf(",")+1);
    await rpc("jb_media_set",{p_u:me.u,p_p:me.p,p_key:k,p_sig:sig,p_part:i,p_parts:parts,p_data:data})}
   remote=remote.filter(m=>m.key!=k);remote.push({key:k,sig})}
 }catch(e){if(/storage is full/.test(e.message))toast(e.message)}
 upBusy=false}
document.addEventListener("input",ev=>{if(ev.target.id=="mq"){mq=ev.target.value;paint()}});
document.addEventListener("change",ev=>{if(ev.target.id=="mf2"){mf=ev.target.value;paint();if(mf=="user")loadPlayers(true)}});
document.addEventListener("click",ev=>{const r=ev.target.closest("[data-pl]");if(r&&!ev.target.closest("button"))profile(r.dataset.pl)});
/* Suchfeld behält den Fokus, wenn die Seite neu gezeichnet wird */
const r0=render;render=function(...a){const e=document.activeElement,had=e&&e.id=="mq",pos=had?e.selectionStart:0;const out=r0.apply(this,a);if(had){const n=document.getElementById("mq");if(n){n.focus();n.setSelectionRange(pos,pos)}}return out};
/* Freunde und Logout im Profil */
const ed0=edPage;edPage=function(){const h=ed0();if(!me)return h;
 return h+`<button class="btn s" id="mren">Change username</button><button class="btn s" id="mout">Log out</button>`};
mkAdd=function(){if(!CLOUD_URL)return add0()};
/* Artist-Seite aus der Artist-Shiny-Box: Top 5 + welche Epics/Exclusives schon gezogen sind */
const AP_CLICK=`onclick="event.stopPropagation();artistPage(this.closest('[data-n]').dataset.n)"`;
const rows0=asRows;asRows=()=>rows0().replace(/<div class="qav"/g,`<div ${AP_CLICK} class="qav"`);
const nums=a=>{a.sort((x,y)=>x-y);return a.length>2&&a.every((v,i)=>v==a[0]+i)?"#"+a[0]+"–#"+a[a.length-1]:a.map(v=>"#"+v).join(", ")};
window.artistPage=async function(ar){
 if(!me)return toast("Log in first");
 document.getElementById("artpage")?.remove();
 const el=document.createElement("div");el.id="artpage";el.style.cssText="position:fixed;inset:0;z-index:40;overflow-y:auto;background:#150c26;color:#fff;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
 el.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:8px 16px 32px"><button class="qback" id="apx" aria-label="Back">‹</button><div style="text-align:center"><div class="qav" data-ar="${esc(ar)}" style="width:110px;height:110px;margin:0 auto 10px;font-size:40px">${esc2(ar.charAt(0))}</div><h2 style="margin:0">${esc2(ar)}</h2></div><div id="apb">${empty("Loading...")}</div></div>`;
 el.querySelector("#apx").onclick=()=>el.remove();document.body.appendChild(el);
 const ids=aSongs(ar),box="background:#ffffff12;border-radius:12px;padding:10px 12px;margin-bottom:8px",line="display:flex;justify-content:space-between;gap:8px;padding-top:5px;margin-top:5px;border-top:1px solid #ffffff14";
 let r;try{await flushBoxes();r=await rpc("jb_artist",{p_u:me.u,p_p:me.p,p_artist:ar,p_songs:ids.map(sid)})}catch(e){el.querySelector("#apb").innerHTML=empty("Couldn't load, try again.");return}
 const yes=t=>`<span style="color:#7dffa6">✓ ${t}</span>`,no='<span style="color:#8d7fae">Not pulled</span>';
 el.querySelector("#apb").innerHTML=`<h3>Top 5 – boxes opened</h3>${r.top.map((t,k)=>`<div style="${box};display:flex;justify-content:space-between"><span>${k+1}. ${disp(t.name)}</span><span>${+t.n} ${t.n==1?"box":"boxes"}</span></div>`).join("")||empty("No boxes opened yet.")}<h3>All songs</h3>`+ids.map(i=>{const id=sid(i),c=r.cards.filter(c=>c.song==id),e=c.filter(c=>c.rar=="e").map(c=>+c.n),x=c.some(c=>c.rar=="x");return `<div style="${box}"><b>${esc2(A[i][0])}</b><div style="${line}"><span style="color:#c77dff">Epic</span>${e.length?yes(nums(e)):no}</div><div style="${line}"><span style="color:#ffd23f">Exclusive</span>${x?yes("1/1"):no}</div></div>`}).join("");
};
/* geoeffnete Boxen zaehlen; ohne Netz spaeter nachholen */
let boxBusy=false;
async function flushBoxes(){if(boxBusy||!me)return;boxBusy=true;
 try{let q=JSON.parse(localStorage.getItem("jb_boxq")||"[]");while(q.length){await rpc("jb_box",{p_u:me.u,p_p:me.p,p_artist:q[0]});q=JSON.parse(localStorage.getItem("jb_boxq")||"[]").slice(1);localStorage.setItem("jb_boxq",JSON.stringify(q))}}catch(e){}
 boxBusy=false}
const go0=asGo;asGo=function(){const n=AS.sel,before=S.st;go0();if(n&&S.st<before){const q=JSON.parse(localStorage.getItem("jb_boxq")||"[]");q.push(n);localStorage.setItem("jb_boxq",JSON.stringify(q));flushBoxes()}};
/* Friends-Knopf oben rechts im Profil (statt Coins, Sterne, Level) */
document.head.insertAdjacentHTML("beforeend","<style>#frb{display:none;align-items:center;gap:6px;cursor:pointer;border:0;color:#fff;font:700 14px system-ui}.prof #frb{display:flex}.prof #stars,.prof #coins,.prof #lvl{display:none}.prof .top{padding-top:8px;padding-bottom:6px}</style>");
const frb=document.createElement("button");frb.className="pill";frb.id="frb";
if(me)document.getElementById("lvl").after(frb);
function frPaint(){const n=D0?D0.requests.length:0;frb.innerHTML=`<svg viewBox="0 0 24 24" width="1.3em" height="1.3em" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>Friends${n?" ("+n+")":""}`}
/* eigene Friends-Seite: Profilbild | Name | Lv */
const frAv=(n,x)=>{const c="width:48px;height:48px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;font-weight:800;color:#000;";
 if(/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x.img))return `<i style="${c}background:url(${x.img}) center/cover"></i>`;
 return `<i style="${c}font-style:normal;background:${/^#[0-9a-f]{3,8}$/i.test(x.ac)?x.ac:"#1ed760"}">${esc2((x.name||n).charAt(0).toUpperCase())}</i>`};
const frRow=(n,btn)=>{const x=((players||[]).find(p=>p.name==n)||{}).data||{};return `<div class="qrow" data-pl="${esc2(n)}" style="display:flex;align-items:center;gap:12px">${frAv(n,x)}<b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${disp(n)}</b>${btn||`<b>${x.lvl?"Lv"+(+x.lvl||1):""}</b>`}</div>`};
function frDraw(){const el=document.getElementById("frp");if(!el)return;const d=D0,top=el.scrollTop;
 el.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:8px 16px 24px"><div style="display:grid;grid-template-columns:44px 1fr 44px;align-items:center;margin-bottom:14px"><button class="qback" id="frx" aria-label="Back">‹</button><div class="qttl" style="margin:0;text-align:center">Friends</div></div>${d?d.requests.map(n=>frRow(n,qb(`data-f="${esc2(n)}"`,"Accept"))).join("")+(d.friends.map(n=>frRow(n)).join("")||empty("No friends yet.")):empty("Loading...")}<button class="btn s" id="mnew">Add friend</button></div>`;
 el.scrollTop=top;el.querySelector("#frx").onclick=()=>el.remove()}
frb.onclick=()=>{if(document.getElementById("frp"))return;const el=document.createElement("div");el.id="frp";el.style.cssText="position:fixed;inset:0;z-index:4;overflow-y:auto;background:#150c26;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";document.body.appendChild(el);frDraw();loadPlayers(true).then(frDraw)};
/* kleines Profilbild fuer die Freundesliste der anderen */
let thumbSrc="",thumbVal="";
async function thumb(){const src=(PIMG.pfp&&VS.pfp)?PIMG.pfp:"";if(src==thumbSrc)return thumbVal;
 let v="";if(src)try{const img=new Image();img.src=src;await img.decode();const c=document.createElement("canvas");c.width=c.height=56;const s=Math.min(img.width,img.height);c.getContext("2d").drawImage(img,(img.width-s)/2,(img.height-s)/2,s,s,0,0,56,56);for(const q of[.7,.5,.3]){v=c.toDataURL("image/jpeg",q);if(v.length<=3000)break}if(v.length>3000)v=""}catch(e){return ""}
 thumbSrc=src;return thumbVal=v}
const rp0=render;render=function(...a){document.documentElement.classList.toggle("prof",tab=="p");frPaint();const out=rp0.apply(this,a);frDraw();return out};
frPaint();
function listForm(k){
 sheet(`<div class="qttl">List on market</div><p>${esc2(nm(k))}</p><select id="mt"><option value="">Everyone (marketplace)</option>${(D0?D0.friends:[]).map(n=>`<option value="${esc2(n)}">${disp(n)}</option>`).join("")}</select><button class="btn" id="mof" data-k="${k}">List</button>`);
}
function bidForm(id){
 const o=D0.offers.find(o=>o.id==id);if(!o)return;
 const mine=local().filter(k=>(S.on||[]).includes(k));
 sheet(`<div class="qttl">Make an offer</div><p>${title(o)} from ${pl(o.by)}</p><input id="bc" type="number" inputmode="numeric" min="0" placeholder="Coins"><select id="bw"><option value="">No song</option>${mine.map(k=>`<option value="${k}">${esc2(nm(k))}</option>`).join("")}</select><button class="btn" id="mbid" data-id="${o.id}">Send offer</button>`);
}
async function rename(nn){
 if(acting)return;acting=true;
 try{
  await clPush(); // letzter Spielstand unter dem alten Namen
  while(busy||clBusy)await new Promise(r=>setTimeout(r,100));
  busy=clBusy=true; // waehrend der Umbenennung nichts mehr senden
  const res=await api("rename",{name:nn});
  if(!res.renamed)throw new Error("Not available yet");
  if(S.prof.name==me.u)S.prof.name=res.renamed;
  S.prof.uname=res.renamed;save();
  if(CL&&CL.u==me.u){CL.u=res.renamed;clKeep()}
  me.u=res.renamed;
  for(const k of["mp_last","jb_user"])localStorage.setItem(k,me.u);
  localStorage.setItem("mp_me",JSON.stringify(me));location.reload();
 }catch(e){busy=clBusy=false;acting=false;toast(e.message)}
}
const val=id=>document.getElementById(id).value.trim();
const fresh=async()=>{while(busy)await new Promise(r=>setTimeout(r,100));await sync()};
let acting=false; // Doppeltipp verhindern
const run=async(f)=>{if(acting)return;acting=true;try{await f();await fresh();document.querySelector(".sheet")?.remove();render()}catch(e){toast(e.message);fresh()}acting=false};
document.addEventListener("click",ev=>{const t=ev.target;
 if(t.id=="mout"){clPush().finally(logout)}
 else if(t.id=="mren")sheet(`<div class="qttl">Change username</div><p style="color:var(--mu)">You log in with this name. Your password stays the same.</p><input id="nu" maxlength="20" autocapitalize="none" autocorrect="off" placeholder="New username" value="${esc2(me.u)}"><button class="btn" id="mrok">Save</button>`);
 else if(t.id=="mrok")rename(val("nu").toLowerCase());
 else if(t.id=="mnew")sheet(`<div class="qttl">Add friend</div><input id="mf" placeholder="Friend's name"><button class="btn" id="madd">Send request</button>`);
 else if(t.id=="madd"||t.dataset.f)run(()=>api("friend",{name:t.dataset.f||val("mf").toLowerCase()}));
 else if(t.dataset.list)listForm(t.dataset.list);
 else if(t.id=="mof"){const[r,i]=t.dataset.k.split(":");run(async()=>{await fresh();await api("offer",{rar:r,song:+i,to:val("mt")});toast("Listed")})}
 else if(t.dataset.offers)sheet(`<div class="qttl">My offers</div><div id="olist" data-id="${t.dataset.offers}">${offersHtml(t.dataset.offers)}</div>`);
 else if(t.dataset.unlist)run(()=>api("unlist",{id:t.dataset.unlist}));
 else if(t.dataset.bid)bidForm(t.dataset.bid);
 else if(t.id=="mbid"){const coins=Math.max(0,Math.floor(+val("bc")||0)),want=val("bw"),id=t.dataset.id;
  if(!coins&&!want)return toast("Offer coins or a song");
  if(coins>S.coins)return toast("Not enough coins");
  run(async()=>{await api("bid",{id,coins,want});S.coins-=coins;save();toast("Offer sent")})} // Coins sind reserviert, bei Ablehnung kommen sie zurueck
 else if(t.dataset.unbid)run(()=>api("unbid",{id:t.dataset.unbid}));
 else if(t.dataset.take)run(()=>api("take",{id:t.dataset.take}));
 else if(t.dataset.decline)run(()=>api("decline",{id:t.dataset.decline}));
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
pull().catch(e=>{if(net)toast(e.message)}).finally(()=>{sync();setInterval(sync,5000)});
setInterval(()=>{if(!CL||CL.conflict)pull().catch(()=>{})},10000);
})();

let properties=[];
const grid=document.querySelector("#grid"), type=document.querySelector("#type"), deal=document.querySelector("#deal"), q=document.querySelector("#q");
async function load(){properties=await (await fetch("/api/properties")).json(); render();}
function render(){
 const a=properties.filter(p=>(!type.value||p.type===type.value)&&(!deal.value||p.deal===deal.value)&&(!q.value||(`${p.title} ${p.location||""}`).includes(q.value)));
 grid.innerHTML=a.length?a.map(p=>`<article class="property glass" onclick="show(${p.id})"><div class="photo">${p.image?`<img src="${esc(p.image)}">`:"⌂"}</div><div class="body"><span>${esc(p.deal)} · ${esc(p.type)}</span><h3>${esc(p.title)}</h3><p>${esc(p.location||"ساری، مازندران")}</p><strong>${esc(p.price||"تماس بگیرید")}</strong></div></article>`).join(""):"<div class='empty glass'>هنوز ملکی ثبت نشده است.</div>";
}
function esc(s){return String(s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));}
function show(id){const p=properties.find(x=>x.id===id);document.querySelector("#modalBody").innerHTML=`<span class="eyebrow">${esc(p.deal)} · ${esc(p.type)}</span><h2>${esc(p.title)}</h2><p>${esc(p.description||"برای دریافت اطلاعات کامل ملک با ZM تماس بگیرید.")}</p><p><b>${esc(p.area||"—")}</b> · ${esc(p.rooms||"—")} · ${esc(p.location||"ساری")}</p><a class="primary" href="tel:09119505728">تماس برای بازدید</a><button class="visit" onclick="requestVisit(${p.id})">درخواست بازدید آنلاین</button>`;document.querySelector("#modal").classList.add("show")}
async function requestVisit(id){const name=prompt("نام شما:");if(!name)return;const phone=prompt("شماره تماس:");if(!phone)return;const r=await fetch("/api/visits",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({propertyId:id,name,phone})});alert(r.ok?"درخواست شما ثبت شد.":"خطا در ثبت درخواست.");}
function closeModal(){document.querySelector("#modal").classList.remove("show")}
[type,deal,q].forEach(x=>x.addEventListener("input",render));load();
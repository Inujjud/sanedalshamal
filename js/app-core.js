/* ساند الشمال — بوابة الفواتير والسداد: الوظائف المشتركة */
(function(){
'use strict';
const CFG={
  url:'https://ltdqsomcvkhhrnviikdh.supabase.co',
  key:'sb_publishable_1GAE0rOI8RGCBha_JsuQmQ_6KhLoY9n'
};
const sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});

const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const n2=v=>Math.round((Number(v)||0)*100)/100;
const money=v=>`<span class="num">${n2(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}</span>`;
const sar=v=>`${money(v)} <span class="cur">ر.س</span>`;
const fdate=v=>v?`<span class="num">${String(v).slice(0,10)}</span>`:'—';
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10);
const addDays=(d,n)=>{const x=new Date(d+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};

const KIND={tax:'فاتورة ضريبية',simplified:'فاتورة ضريبية مبسطة',progress:'مستخلص أعمال',advance:'فاتورة دفعة مقدمة',proforma:'فاتورة مبدئية'};
const STATUS={draft:'مسودة',issued:'صادرة',partially_paid:'مسددة جزئياً',paid:'مسددة',cancelled:'ملغاة'};
const CTYPE={individual:'فرد',company:'شركة / مؤسسة',government:'جهة حكومية'};
const METHOD={applepay:'Apple Pay',card:'بطاقة',stcpay:'STC Pay',bank_transfer:'تحويل بنكي',cash:'نقداً',cheque:'شيك',other:'أخرى'};
const remaining=i=>Math.max(0,n2(i.total-i.paid_amount));
const isOverdue=i=>['issued','partially_paid'].includes(i.status)&&i.due_date&&i.due_date<today();
const badge=i=>isOverdue(i)?`<span class="bdg overdue">متأخرة</span>`:`<span class="bdg ${i.status}">${STATUS[i.status]}</span>`;

const P={
 home:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',doc:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
 users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5.5a3 3 0 010 5.6M18 14.5c1.8.8 3 2.7 3 5"/>',
 card:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>',cog:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',print:'<path d="M7 8V3h10v5M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>',link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.700l1-1"/>',
 clip:'<path d="M20 11.5l-8 8a5 5 0 01-7-7l8.500-8.500a3.500 3.500 0 015 5L10 17.500a2 2 0 01-3-3l7.500-7.500"/>',dl:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 check:'<path d="M5 12.500l4.500 4.500L19 7"/>',wa:'<path d="M4 20l1.300-4.200A8 8 0 1112 20a8 8 0 01-3.800-1z"/><path d="M9 9.500c0 3 2.500 5.500 5.500 5.500l1-1.500-2-1-.800.800a3.500 3.500 0 01-2-2l.800-.800-1-2z"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',copy:'<rect x="8" y="8" width="12" height="12"/><path d="M16 8V4H4v12h4"/>'
};
const ic=k=>`<svg class="i" viewBox="0 0 24 24">${P[k]||''}</svg>`;

function toast(msg,err){const t=document.createElement('div');t.className='toast'+(err?' err':'');t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),err?5200:2800)}
function fail(e){console.error(e);toast((e&&e.message)||'تعذّر تنفيذ العملية',true)}
async function q(p){const {data,error}=await p;if(error)throw error;return data}

function modal(html,wide){
  const ov=document.createElement('div');ov.className='ov';
  ov.innerHTML=`<div class="md${wide?' wide':''}" role="dialog" aria-modal="true"><button class="x" aria-label="إغلاق">×</button>${html}</div>`;
  const close=()=>ov.remove();
  ov.addEventListener('mousedown',e=>{if(e.target===ov)close()});
  $('.x',ov).onclick=close;document.body.appendChild(ov);
  return {el:$('.md',ov),close};
}
function formData(form){const o={};$$('[name]',form).forEach(el=>{o[el.name]=el.type==='checkbox'?el.checked:el.type==='number'?(el.value===''?null:Number(el.value)):el.value.trim()});return o}

/* ---------- ZATCA QR (TLV / Base64) ---------- */
function zatcaTLV(name,vat,ts,total,vatAmt){
  const enc=new TextEncoder();let bytes=[];
  [name,vat,ts,total,vatAmt].forEach((v,i)=>{const b=enc.encode(String(v));bytes.push(i+1,b.length,...b)});
  return btoa(String.fromCharCode(...bytes));
}
function qrSvg(text){
  if(!window.qrcode)return '';
  const qr=window.qrcode(0,'M');qr.addData(text);qr.make();
  return qr.createSvgTag({cellSize:3,margin:0,scalable:true});
}

/* ---------- invoice document ---------- */
function invoiceDoc(inv,items,cust,seller,payments){
  const isTax=['tax','simplified','progress','advance'].includes(inv.kind);
  const rem=remaining(inv);
  let qr='';
  if(isTax&&seller.vat_number&&inv.status!=='draft'){
    const ts=new Date(inv.issued_at||inv.issue_date).toISOString().replace(/\.\d+Z$/,'Z');
    qr=qrSvg(zatcaTLV(seller.legal_name,seller.vat_number,ts,n2(inv.total).toFixed(2),n2(inv.vat_amount).toFixed(2)));
  }
  const rows=items.map((it,i)=>`<tr><td><span class="num">${i+1}</span></td><td>${h(it.description)}</td><td>${h(it.unit)||'—'}</td><td class="e">${money(it.qty).replace(/\.00</,'<')}</td><td class="e">${money(it.unit_price)}</td><td class="e">${money(it.line_total??it.qty*it.unit_price)}</td></tr>`).join('');
  const stamp=inv.status==='paid'?'<div class="stamp">مسددة</div>':inv.status==='cancelled'?'<div class="stamp cancelled">ملغاة</div>':'';
  return `<article class="doc" id="doc">${stamp}
  <header class="dh"><div><span class="k">${inv.status==='draft'?'مسودة · ':''}${KIND[inv.kind]}${inv.kind==='proforma'?' (غير ضريبية)':''}</span><h1>${h(seller.trade_name)}</h1><div class="mut" style="font-size:.88rem">${h(seller.legal_name)}</div></div><img src="img/logo.png" alt=""></header>
  <section class="parties">
    <div class="party"><small>البائع</small><b>${h(seller.legal_name)}</b><br>${h(seller.address)}${seller.vat_number?`<br>الرقم الضريبي: <span class="num">${h(seller.vat_number)}</span>`:''}${seller.cr_number?`<br>السجل التجاري: <span class="num">${h(seller.cr_number)}</span>`:''}<br><span class="ltr">${h(seller.phone)}</span> · <span class="ltr">${h(seller.email)}</span></div>
    <div class="party"><small>العميل · ${CTYPE[cust.type]||''}</small><b>${h(cust.name)}</b>${cust.address||cust.city?`<br>${h([cust.address,cust.city].filter(Boolean).join('، '))}`:''}${cust.vat_number?`<br>الرقم الضريبي: <span class="num">${h(cust.vat_number)}</span>`:''}${cust.cr_number?`<br>السجل التجاري: <span class="num">${h(cust.cr_number)}</span>`:''}${cust.phone?`<br><span class="ltr">${h(cust.phone)}</span>`:''}</div>
  </section>
  <section class="metas">
    <div><small>رقم الفاتورة</small><span class="num">${h(inv.number||'—')}</span></div>
    <div><small>تاريخ الإصدار</small>${fdate(inv.issue_date)}</div>
    <div><small>تاريخ التوريد</small>${fdate(inv.supply_date||inv.issue_date)}</div>
    <div><small>تاريخ الاستحقاق</small>${fdate(inv.due_date)}</div>
  </section>
  ${inv.project_name||inv.reference?`<p style="margin-bottom:12px;font-size:.92rem">${inv.project_name?`<b>المشروع:</b> ${h(inv.project_name)}`:''}${inv.project_name&&inv.reference?' · ':''}${inv.reference?`<b>المرجع / رقم العقد:</b> <span class="num">${h(inv.reference)}</span>`:''}</p>`:''}
  <table><thead><tr><th>#</th><th>البيان</th><th>الوحدة</th><th class="e">الكمية</th><th class="e">سعر الوحدة</th><th class="e">الإجمالي</th></tr></thead><tbody>${rows||'<tr><td colspan="6" class="mut">لا توجد بنود</td></tr>'}</tbody></table>
  <section class="bottom">
    <div>${qr?`<div class="qr">${qr}</div>`:''}
      ${inv.notes?`<div class="notes"><small>ملاحظات</small>${h(inv.notes)}</div>`:''}
      ${inv.terms?`<div class="notes"><small>الشروط والأحكام</small>${h(inv.terms)}</div>`:''}
      ${seller.bank_details&&rem>0?`<div class="notes"><small>بيانات التحويل البنكي</small>${h(seller.bank_details)}</div>`:''}</div>
    <div class="tot">
      <div><span>الإجمالي قبل الخصم</span>${money(inv.subtotal)}</div>
      ${Number(inv.discount)>0?`<div><span>الخصم</span>${money(inv.discount)}</div>`:''}
      <div><span>ضريبة القيمة المضافة (<span class="num">${Number(inv.vat_rate)}%</span>)</span>${money(inv.vat_amount)}</div>
      <div class="gt"><span>الإجمالي شامل الضريبة</span><span>${sar(inv.total)}</span></div>
      ${Number(inv.paid_amount)>0?`<div><span>المسدد</span>${money(inv.paid_amount)}</div><div class="due"><span>المتبقي</span><span>${sar(rem)}</span></div>`:''}
    </div>
  </section>
  ${payments&&payments.length?`<div class="notes"><small>المدفوعات المسجلة</small>${payments.filter(p=>p.status==='paid').map(p=>`${fdate(p.paid_at)} · ${METHOD[p.method]} · ${money(p.amount)} ر.س`).join('<br>')}</div>`:''}
  <footer class="dfoot"><span>${h(seller.trade_name)} · ${h(seller.address)}</span><span class="ltr">sanedalshamal.sa</span></footer>
  </article>`;
}

/* ---------- sign-in (email + one-time code) ---------- */
function mountAuth(root,{title,lead,onDone}){
  let email='';
  const shell=inner=>`<div class="auth"><div class="side"><img src="img/mark.png" alt=""><h1>ساند الشمال<br><em>للخدمات التجارية</em></h1><p>${h(lead)}</p></div><div class="box">${inner}<p class="mut" style="margin-top:28px;font-size:.85rem"><a href="index.html">العودة إلى الموقع</a></p></div></div>`;
  const step1=()=>{
    root.innerHTML=shell(`<h2>${h(title)}</h2><i class="bar"></i><p class="mut">يُرسل رمز تحقق إلى البريد الإلكتروني عند كل دخول، دون الحاجة إلى كلمة مرور.</p>
    <form id="f1"><label class="f"><span>البريد الإلكتروني</span><input type="email" name="email" required autocomplete="email" dir="ltr" placeholder="name@example.com" value="${h(email)}"></label><button class="btn gold">إرسال رمز التحقق</button></form>`);
    $('#f1',root).onsubmit=async e=>{e.preventDefault();const b=$('button',e.target);b.disabled=true;
      email=formData(e.target).email.toLowerCase();
      const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:location.origin+location.pathname}});
      b.disabled=false;if(error)return fail(error);step2()};
  };
  const step2=()=>{
    root.innerHTML=shell(`<h2>رمز التحقق</h2><i class="bar"></i><p class="mut">أُرسل رمز التحقق إلى <b class="ltr">${h(email)}</b>. يُدخل الرمز أدناه، أو يُفتح الرابط الوارد في الرسالة.</p>
    <form id="f2" class="code"><label class="f"><span>الرمز</span><input name="token" inputmode="numeric" autocomplete="one-time-code" required minlength="6" maxlength="8" pattern="[0-9]{6,8}"></label><button class="btn gold">دخول</button><button type="button" class="linkbtn" id="back">تغيير البريد الإلكتروني</button></form>`);
    $('#back',root).onclick=step1;
    $('#f2',root).onsubmit=async e=>{e.preventDefault();const b=$('button',e.target);b.disabled=true;
      const {error}=await sb.auth.verifyOtp({email,token:formData(e.target).token,type:'email'});
      b.disabled=false;if(error)return fail({message:'الرمز غير صحيح أو منتهي الصلاحية'});onDone()};
  };
  step1();
}
async function session(){const {data}=await sb.auth.getSession();return data.session}
async function signOut(){await sb.auth.signOut();location.href=location.pathname}

window.SA={CFG,sb,$,$$,h,n2,money,sar,fdate,today,addDays,KIND,STATUS,CTYPE,METHOD,remaining,isOverdue,badge,ic,toast,fail,q,modal,formData,invoiceDoc,mountAuth,session,signOut};
})();

/* ساند الشمال — بوابة العملاء */
(function(){
'use strict';
const {sb,$,$$,h,sar,money,fdate,KIND,CTYPE,METHOD,remaining,badge,ic,toast,fail,q,formData,invoiceDoc,mountAuth,session,signOut,n2}=SA;
const app=$('#app');
let me=null,cust=null,seller=null,invoices=[];
const qs=new URLSearchParams(location.search);

const top=()=>`<header class="top"><a class="brand" href="index.html"><img src="img/mark.png" alt=""><b>ساند الشمال<small>بوابة العملاء</small></b></a><div class="row"><span class="ltr mut" style="color:#dfbe9e;font-size:.85rem">${h(me.email)}</span><button class="linkbtn" id="out">تسجيل الخروج</button></div></header>`;
const bindTop=()=>{const o=$('#out');if(o)o.onclick=signOut};

async function boot(){
  const s=await session();
  if(!s)return mountAuth(app,{title:'تسجيل ودخول العملاء',lead:'بوابة العملاء: تسجيل حساب جديد، والاطلاع على الفواتير وسدادها إلكترونياً.',onDone:boot});
  me=s.user;
  try{
    cust=(await q(sb.from('customers').select('*').eq('email',me.email.toLowerCase())))[0]||null;
    seller=(await q(sb.from('seller_info').select('*')))[0];
  }catch(e){return fail(e)}
  if(!cust)return register();
  if(!cust.portal_enabled){app.innerHTML=top()+`<div class="wrapp"><div class="notice bad">الحساب موقوف حالياً. للاستفسار يُرجى التواصل مع المؤسسة على <span class="ltr">${h(seller.phone)}</span>.</div></div>`;return bindTop()}
  await load();
  if(qs.get('id')&&qs.get('inv'))return afterPayment();
  const open=qs.get('inv')||(location.hash.match(/inv=([0-9a-f-]{36})/)||[])[1];
  open&&invoices.some(i=>i.id===open)?detail(open):list();
}
async function load(){invoices=await q(sb.from('invoices').select('*').order('issue_date',{ascending:false}))}

function register(){
  app.innerHTML=top()+`<div class="wrapp" style="max-width:760px"><div class="hero"><div><small>تسجيل عميل جديد</small><h1>استكمال بيانات الحساب</h1></div></div>
  <form class="card grid" id="rf">
    <div class="grid g2"><label class="f"><span>نوع العميل</span><select name="p_type">${Object.entries(CTYPE).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
    <label class="f"><span>الاسم / اسم المنشأة</span><input name="p_name" required minlength="2"></label></div>
    <div class="grid g2"><label class="f"><span>اسم مسؤول التواصل</span><input name="p_contact_name"></label><label class="f"><span>رقم الجوال</span><input name="p_phone" dir="ltr" inputmode="tel" required></label></div>
    <div class="grid g2" id="biz"><label class="f"><span>الرقم الضريبي (إن وجد)</span><input name="p_vat_number" dir="ltr" inputmode="numeric"></label><label class="f"><span>رقم السجل التجاري (إن وجد)</span><input name="p_cr_number" dir="ltr" inputmode="numeric"></label></div>
    <div class="grid g2"><label class="f"><span>العنوان</span><input name="p_address"></label><label class="f"><span>المدينة</span><input name="p_city"></label></div>
    <div><button class="btn gold">تسجيل</button></div>
  </form></div>`;
  bindTop();
  $('#rf').onsubmit=async e=>{e.preventDefault();try{await q(sb.rpc('register_customer',formData(e.target)));toast('تم تسجيل الحساب');boot()}catch(er){fail(er)}};
}

function list(){
  history.replaceState(null,'',location.pathname);
  const due=invoices.filter(i=>i.status!=='paid');
  const total=due.reduce((a,i)=>a+remaining(i),0);
  app.innerHTML=top()+`<div class="wrapp">
  <div class="hero"><div><small>${CTYPE[cust.type]}</small><h1>${h(cust.name)}</h1></div><div class="amt"><small>إجمالي المستحق</small><b>${sar(total)}</b></div></div>
  ${!cust.reviewed?'<div class="notice">تم استلام طلب التسجيل، وتظهر الفواتير هنا فور إصدارها من المؤسسة.</div>':''}
  <div class="ph"><h2>الفواتير</h2><button class="btn ghost sm" id="prof">${ic('edit')} بيانات الحساب</button></div>
  ${invoices.length?`<div class="invs">${invoices.map(i=>`<div class="inv ${i.status}" data-id="${i.id}"><div><div class="no num">${h(i.number)}</div><small class="mut">${KIND[i.kind]}</small></div><div>${h(i.project_name)||'<span class="mut">—</span>'}<br><small class="mut">الإصدار ${fdate(i.issue_date)}${i.due_date?` · الاستحقاق ${fdate(i.due_date)}`:''}</small></div><div>${badge(i)}</div><div class="am">${sar(i.status==='paid'?i.total:remaining(i))}</div></div>`).join('')}</div>`
   :`<div class="empty card">${ic('doc')}لا توجد فواتير صادرة حتى الآن.</div>`}
  </div>`;
  bindTop();
  $$('.inv').forEach(el=>el.onclick=()=>detail(el.dataset.id));
  $('#prof').onclick=profile;
}

function profile(){
  const m=SA.modal(`<h2>بيانات الحساب</h2><i class="bar"></i><form class="grid" id="pf">
   <div class="grid g2"><label class="f"><span>الاسم</span><input value="${h(cust.name)}" disabled></label><label class="f"><span>البريد الإلكتروني</span><input value="${h(cust.email)}" dir="ltr" disabled></label></div>
   <div class="grid g2"><label class="f"><span>مسؤول التواصل</span><input name="p_contact_name" value="${h(cust.contact_name)}"></label><label class="f"><span>رقم الجوال</span><input name="p_phone" dir="ltr" value="${h(cust.phone)}"></label></div>
   <div class="grid g2"><label class="f"><span>العنوان</span><input name="p_address" value="${h(cust.address)}"></label><label class="f"><span>المدينة</span><input name="p_city" value="${h(cust.city)}"></label></div>
   <p class="mut" style="font-size:.85rem">لتعديل الاسم أو الرقم الضريبي يُرجى التواصل مع المؤسسة.</p>
   <div class="foot"><button class="btn gold">حفظ</button></div></form>`);
  $('#pf',m.el).onsubmit=async e=>{e.preventDefault();try{cust=await q(sb.rpc('update_my_profile',formData(e.target)));toast('تم الحفظ');m.close()}catch(er){fail(er)}};
}

async function detail(id,notice){
  const inv=invoices.find(i=>i.id===id);if(!inv)return list();
  history.replaceState(null,'',location.pathname+'?inv='+id);
  let items=[],atts=[],pays=[];
  try{[items,atts,pays]=await Promise.all([
    q(sb.from('invoice_items').select('*').eq('invoice_id',id).order('sort')),
    q(sb.from('invoice_attachments').select('*').eq('invoice_id',id).order('created_at')),
    q(sb.from('payments').select('*').eq('invoice_id',id).order('paid_at'))])}catch(e){return fail(e)}
  const rem=remaining(inv);
  const canPay=rem>0&&inv.allow_online_payment&&seller.online_payment_enabled&&seller.moyasar_publishable_key;
  app.innerHTML=top()+`<div class="wrapp">
   <div class="row sp" style="margin-bottom:14px"><button class="btn ghost sm" id="bk">→ جميع الفواتير</button><button class="btn sm" id="pr">${ic('print')} طباعة / حفظ PDF</button></div>
   ${notice||''}
   ${invoiceDoc(inv,items,cust,seller,pays)}
   ${atts.length?`<div class="card" style="max-width:860px;margin:18px auto"><h3>${ic('clip')} المرفقات</h3><div class="atts">${atts.map(a=>`<div class="att"><span>${h(a.name)}</span><button class="btn sm ghost" data-p="${h(a.path)}">${ic('dl')} تحميل</button></div>`).join('')}</div></div>`:''}
   ${canPay?`<div class="paybox" id="pay"><h3>سداد الفاتورة إلكترونياً</h3><p>المبلغ المستحق: <b>${sar(rem)}</b></p>
      ${inv.allow_partial?`<label class="f" style="max-width:260px;margin-top:10px"><span style="color:#dfbe9e">المبلغ المراد سداده (ر.س)</span><input type="number" id="amt" min="1" max="${rem}" step="0.01" value="${rem}" dir="ltr"></label>`:''}
      <button class="btn gold" id="go" style="margin-top:14px">${ic('card')} متابعة السداد</button><div class="mysr-form hide"></div></div>`
     :rem>0?`<div class="notice" style="max-width:860px;margin:18px auto">السداد الإلكتروني غير متاح لهذه الفاتورة. ${seller.bank_details?'يمكن السداد بالتحويل البنكي وفق البيانات الموضحة في الفاتورة.':`للسداد يُرجى التواصل على <span class="ltr">${h(seller.phone)}</span>.`}</div>`:''}
  </div>`;
  bindTop();
  $('#bk').onclick=list;$('#pr').onclick=()=>window.print();
  $$('.att button').forEach(b=>b.onclick=async()=>{try{const d=await q(sb.storage.from('invoice-files').createSignedUrl(b.dataset.p,120));window.open(d.signedUrl,'_blank')}catch(e){fail(e)}});
  if(canPay)$('#go').onclick=()=>startPay(inv,rem);
}

function loadMoyasar(){return new Promise((res,rej)=>{if(window.Moyasar)return res();
  const l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.moyasar.com/mpf/1.15.0/moyasar.css';document.head.appendChild(l);
  const s=document.createElement('script');s.src='https://cdn.moyasar.com/mpf/1.15.0/moyasar.js';s.onload=res;s.onerror=()=>rej(new Error('تعذّر تحميل نموذج الدفع'));document.head.appendChild(s)})}

async function startPay(inv,rem){
  let amount=rem;const a=$('#amt');
  if(a){amount=n2(a.value);if(!(amount>=1&&amount<=rem))return toast('المبلغ المدخل غير صحيح',true);a.disabled=true}
  $('#go').disabled=true;
  try{await loadMoyasar()}catch(e){$('#go').disabled=false;return fail(e)}
  const box=$('.mysr-form');box.classList.remove('hide');$('#go').classList.add('hide');
  window.Moyasar.init({
    element:'.mysr-form',amount:Math.round(amount*100),currency:'SAR',language:'ar',
    description:`فاتورة ${inv.number}`,
    publishable_api_key:seller.moyasar_publishable_key,
    callback_url:location.origin+location.pathname+'?inv='+inv.id,
    supported_networks:['mada','visa','mastercard'],
    methods:['applepay','creditcard'],
    apple_pay:{country:'SA',label:seller.trade_name,validate_merchant_url:'https://api.moyasar.com/v1/applepay/initiate'},
    metadata:{invoice_id:inv.id,invoice_number:inv.number,customer_email:cust.email},
    on_completed:async payment=>{try{await verify(payment.id,inv.id)}catch(e){console.error(e)}}
  });
}
async function verify(pid,iid){
  const {data,error}=await sb.functions.invoke('verify-payment',{body:{payment_id:pid,invoice_id:iid}});
  if(error)throw error;return data;
}
async function afterPayment(){
  const pid=qs.get('id'),iid=qs.get('inv');
  app.innerHTML=top()+'<div class="wrapp"><p class="empty">جارٍ التحقق من عملية السداد…</p></div>';bindTop();
  let note;
  try{
    const r=await verify(pid,iid);
    note=r.status==='paid'?'<div class="notice ok" style="max-width:860px;margin:0 auto 16px">تم استلام المبلغ وتسجيله على الفاتورة. شكراً لكم.</div>'
      :`<div class="notice bad" style="max-width:860px;margin:0 auto 16px">لم تكتمل عملية السداد${r.message?`: ${h(r.message)}`:''}. يمكن إعادة المحاولة.</div>`;
  }catch(e){note='<div class="notice bad" style="max-width:860px;margin:0 auto 16px">تعذّر التحقق من عملية السداد حالياً. في حال خصم المبلغ فسيُسجَّل على الفاتورة تلقائياً خلال دقائق.</div>'}
  await load();detail(iid,note);
}
boot();
})();

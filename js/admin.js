/* ساند الشمال — لوحة الإدارة: الفواتير والعملاء والمدفوعات */
(function(){
'use strict';
const {CFG,sb,$,$$,h,n2,sar,money,fdate,today,addDays,KIND,STATUS,CTYPE,METHOD,remaining,isOverdue,badge,ic,toast,fail,q,modal,formData,invoiceDoc,mountAuth,session,signOut}=SA;
const app=$('#app');
let me=null,S=null,customers=[],invoices=[],payments=[],tab='home';
const cById=id=>customers.find(c=>c.id===id)||{name:'—',type:'individual'};
const portalUrl=id=>new URL('portal.html'+(id?'?inv='+id:''),location.href).href;
const opt=(o,sel)=>Object.entries(o).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${v}</option>`).join('');

async function boot(){
  const s=await session();
  if(!s)return mountAuth(app,{title:'دخول الإدارة',lead:'لوحة الإدارة: إصدار الفواتير ومتابعة السداد.',onDone:boot});
  me=s.user;
  let ok=false;try{ok=await q(sb.rpc('is_admin'))}catch(e){}
  if(!ok){app.innerHTML=`<div class="wrapp" style="max-width:560px;padding-top:80px"><div class="notice bad">البريد <span class="ltr">${h(me.email)}</span> غير مصرح له بالدخول إلى لوحة الإدارة.</div><div class="row"><a class="btn" href="portal.html">بوابة العملاء</a><button class="btn ghost" id="out">تسجيل الخروج</button></div></div>`;$('#out').onclick=signOut;return}
  await load();shell();
}
async function load(){
  try{[S,customers,invoices,payments]=await Promise.all([
    q(sb.from('settings').select('*').eq('id',1).single()),
    q(sb.from('customers').select('*').order('created_at',{ascending:false})),
    q(sb.from('invoices').select('*').order('created_at',{ascending:false})),
    q(sb.from('payments').select('*').order('paid_at',{ascending:false}))])}catch(e){fail(e)}
}
const TABS=[['home','الرئيسية','home'],['invoices','الفواتير','doc'],['customers','العملاء','users'],['payments','المدفوعات','card'],['settings','الإعدادات','cog']];
function shell(){
  const pend=customers.filter(c=>!c.reviewed).length;
  app.innerHTML=`<div class="shell"><aside class="sb"><div class="brand"><img src="img/mark.png" alt=""><b>ساند الشمال<small>لوحة الإدارة</small></b></div>
   <nav>${TABS.map(([k,t,i])=>`<button data-t="${k}" class="${k===tab?'on':''}">${ic(i)}${t}${k==='customers'&&pend?`<span class="cnt">${pend}</span>`:''}</button>`).join('')}</nav>
   <div class="me"><span class="ltr">${h(me.email)}</span><br><button class="linkbtn" id="out">تسجيل الخروج</button></div></aside><main class="main" id="main"></main></div>`;
  $$('.sb nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;shell()});
  $('#out').onclick=signOut;
  ({home,invoices:invoicesTab,customers:customersTab,payments:paymentsTab,settings:settingsTab})[tab]();
}
const refresh=async()=>{await load();shell()};
const head=(eb,t,btn='')=>`<div class="ph"><div><span class="eb">${eb}</span><h1>${t}</h1><i class="bar" style="margin-bottom:0"></i></div><div class="row">${btn}</div></div>`;

/* ================= HOME ================= */
function home(){
  const open=invoices.filter(i=>['issued','partially_paid'].includes(i.status));
  const m=today().slice(0,7);
  const paidM=payments.filter(p=>p.status==='paid'&&String(p.paid_at).slice(0,7)===m).reduce((a,p)=>a+Number(p.amount),0);
  const over=open.filter(isOverdue);
  const warn=[];
  if(!S.vat_number)warn.push('الرقم الضريبي غير مُدخل في الإعدادات، ولن يظهر رمز QR على الفواتير الضريبية.');
  if(!S.online_payment_enabled||!S.moyasar_publishable_key)warn.push('السداد الإلكتروني غير مفعّل. يُفعَّل من الإعدادات بعد إدخال مفتاح ميسر.');
  $('#main').innerHTML=head('نظرة عامة','الرئيسية',`<button class="btn gold" id="new">${ic('plus')} فاتورة جديدة</button>`)+
  warn.map(w=>`<div class="notice">${w}</div>`).join('')+
  `<div class="kpis">
    <div class="kpi"><small>إجمالي المستحق</small><b>${sar(open.reduce((a,i)=>a+remaining(i),0))}</b><span>${open.length} فاتورة مفتوحة</span></div>
    <div class="kpi"><small>المحصّل هذا الشهر</small><b>${sar(paidM)}</b></div>
    <div class="kpi"><small>فواتير متأخرة</small><b><span class="num">${over.length}</span></b><span>${sar(over.reduce((a,i)=>a+remaining(i),0))}</span></div>
    <div class="kpi"><small>مسودات</small><b><span class="num">${invoices.filter(i=>i.status==='draft').length}</span></b></div>
    <div class="kpi"><small>تسجيلات بانتظار المراجعة</small><b><span class="num">${customers.filter(c=>!c.reviewed).length}</span></b></div>
  </div>
  <div class="card"><h3>${ic('doc')} أحدث الفواتير</h3>${invTable(invoices.slice(0,8))}</div>`;
  $('#new').onclick=()=>editInvoice();bindInvRows();
}
function invTable(rows){
  if(!rows.length)return `<div class="empty">${ic('doc')}لا توجد فواتير.</div>`;
  return `<div class="tw"><table class="t"><thead><tr><th>الرقم</th><th>العميل</th><th>النوع</th><th>الإصدار</th><th>الاستحقاق</th><th>الإجمالي</th><th>المتبقي</th><th>الحالة</th><th>السداد الإلكتروني</th></tr></thead><tbody>${rows.map(i=>`<tr data-inv="${i.id}"><td><b class="num">${h(i.number||'مسودة')}</b></td><td>${h(cById(i.customer_id).name)}${i.project_name?`<br><small class="mut">${h(i.project_name)}</small>`:''}</td><td>${KIND[i.kind]}</td><td>${fdate(i.issue_date)}</td><td>${fdate(i.due_date)}</td><td>${money(i.total)}</td><td>${money(remaining(i))}</td><td>${badge(i)}</td><td>${i.allow_online_payment?'<span class="bdg paid">متاح</span>':'<span class="bdg off">موقوف</span>'}</td></tr>`).join('')}</tbody></table></div>`;
}
const bindInvRows=()=>$$('[data-inv]').forEach(r=>r.onclick=()=>viewInvoice(r.dataset.inv));

/* ================= INVOICES ================= */
let fI={q:'',status:'',kind:''};
function invoicesTab(){
  $('#main').innerHTML=head('الفوترة','الفواتير',`<button class="btn gold" id="new">${ic('plus')} فاتورة جديدة</button>`)+
  `<div class="tools"><input type="search" id="fq" placeholder="بحث برقم الفاتورة أو العميل أو المشروع" value="${h(fI.q)}"><select id="fs"><option value="">جميع الحالات</option>${opt(STATUS,fI.status)}<option value="overdue"${fI.status==='overdue'?' selected':''}>متأخرة</option></select><select id="fk"><option value="">جميع الأنواع</option>${opt(KIND,fI.kind)}</select></div><div id="list"></div>`;
  const draw=()=>{const s=fI.q.toLowerCase();
    const rows=invoices.filter(i=>(!fI.kind||i.kind===fI.kind)&&(!fI.status||(fI.status==='overdue'?isOverdue(i):i.status===fI.status))&&(!s||[i.number,i.project_name,i.reference,cById(i.customer_id).name].join(' ').toLowerCase().includes(s)));
    $('#list').innerHTML=invTable(rows);bindInvRows()};
  $('#fq').oninput=e=>{fI.q=e.target.value;draw()};$('#fs').onchange=e=>{fI.status=e.target.value;draw()};$('#fk').onchange=e=>{fI.kind=e.target.value;draw()};
  $('#new').onclick=()=>editInvoice();draw();
}

async function editInvoice(id,presetCustomer){
  if(!customers.length){toast('يُضاف عميل أولاً قبل إصدار الفاتورة',true);return editCustomer()}
  const inv=id?invoices.find(i=>i.id===id):{kind:'tax',customer_id:presetCustomer||'',issue_date:today(),supply_date:today(),due_date:addDays(today(),S.default_due_days),vat_rate:S.vat_rate,discount:0,allow_online_payment:true,allow_partial:false,project_name:'',reference:'',notes:'',terms:S.terms};
  let items=id?await q(sb.from('invoice_items').select('*').eq('invoice_id',id).order('sort')):[{description:'',unit:'',qty:1,unit_price:0}];
  const m=modal(`<h2>${id?'تعديل مسودة الفاتورة':'فاتورة جديدة'}</h2><i class="bar"></i>
  <form id="inf" class="grid">
   <div class="grid g3"><label class="f"><span>نوع الفاتورة</span><select name="kind">${opt(KIND,inv.kind)}</select></label>
    <label class="f" style="grid-column:span 2"><span>العميل</span><div class="row" style="flex-wrap:nowrap"><select name="customer_id" required><option value="">اختيار العميل</option>${customers.map(c=>`<option value="${c.id}"${c.id===inv.customer_id?' selected':''}>${h(c.name)} · ${CTYPE[c.type]}</option>`).join('')}</select><button type="button" class="btn ghost sm" id="addc">${ic('plus')} عميل</button></div></label></div>
   <div class="grid g2"><label class="f"><span>اسم المشروع</span><input name="project_name" value="${h(inv.project_name)}"></label><label class="f"><span>المرجع / رقم العقد أو أمر الشراء</span><input name="reference" value="${h(inv.reference)}"></label></div>
   <div class="grid g4"><label class="f"><span>تاريخ الإصدار</span><input type="date" name="issue_date" required value="${inv.issue_date}"></label><label class="f"><span>تاريخ التوريد</span><input type="date" name="supply_date" value="${inv.supply_date||''}"></label><label class="f"><span>تاريخ الاستحقاق</span><input type="date" name="due_date" value="${inv.due_date||''}"></label><label class="f"><span>نسبة الضريبة %</span><input type="number" name="vat_rate" min="0" max="100" step="0.01" value="${inv.vat_rate}"></label></div>
   <div class="card" style="margin:0;background:#fff"><h3>${ic('box')} البنود</h3>
     <table class="items"><thead><tr><th>البيان</th><th class="u">الوحدة</th><th>الكمية</th><th>سعر الوحدة</th><th style="text-align:end">الإجمالي</th><th></th></tr></thead><tbody id="rows"></tbody></table>
     <button type="button" class="btn ghost sm" id="addr" style="margin-top:8px">${ic('plus')} بند</button>
     <div class="sum"><div><span>الإجمالي قبل الخصم</span><span id="s1"></span></div><div><span>الخصم (ر.س)</span><input type="number" name="discount" min="0" step="0.01" value="${inv.discount}" style="width:120px;padding:.2em .5em" dir="ltr"></div><div><span>ضريبة القيمة المضافة</span><span id="s2"></span></div><div class="gt"><span>الإجمالي</span><span id="s3"></span></div></div></div>
   <div class="grid g2"><label class="f"><span>ملاحظات تظهر في الفاتورة</span><textarea name="notes">${h(inv.notes)}</textarea></label><label class="f"><span>الشروط والأحكام</span><textarea name="terms">${h(inv.terms)}</textarea></label></div>
   <div class="grid g2"><label class="check"><input type="checkbox" name="allow_online_payment"${inv.allow_online_payment?' checked':''}><span><b>السماح بالسداد الإلكتروني</b><small>يظهر للعميل زر السداد عبر Apple Pay والبطاقات.</small></span></label>
    <label class="check"><input type="checkbox" name="allow_partial"${inv.allow_partial?' checked':''}><span><b>السماح بالسداد الجزئي</b><small>يحدد العميل المبلغ المراد سداده.</small></span></label></div>
   <div class="foot"><button class="btn gold" data-st="issued">${ic('check')} حفظ وإصدار</button><button class="btn ghost" data-st="draft">حفظ كمسودة</button></div>
  </form>`,true);
  const rowsEl=$('#rows',m.el);
  const rowH=it=>`<tr><td><input class="d" value="${h(it.description)}" placeholder="وصف البند" required></td><td class="u"><input class="un" value="${h(it.unit)}" placeholder="م² / مقطوعية"></td><td class="n"><input class="qy" type="number" min="0.001" step="0.001" value="${it.qty}" dir="ltr" required></td><td class="n"><input class="pr" type="number" min="0" step="0.01" value="${it.unit_price}" dir="ltr" required></td><td class="tot"></td><td><button type="button" class="del" aria-label="حذف البند">×</button></td></tr>`;
  rowsEl.innerHTML=items.map(rowH).join('');
  const calc=()=>{let s=0;$$('tr',rowsEl).forEach(tr=>{const t=n2(Number($('.qy',tr).value)*Number($('.pr',tr).value));$('.tot',tr).innerHTML=money(t);s+=t});
    const f=$('#inf',m.el),d=Math.min(Number(f.discount.value)||0,s),v=n2((s-d)*(Number(f.vat_rate.value)||0)/100);
    $('#s1',m.el).innerHTML=money(s);$('#s2',m.el).innerHTML=money(v);$('#s3',m.el).innerHTML=sar(s-d+v)};
  m.el.addEventListener('input',calc);
  rowsEl.addEventListener('click',e=>{if(e.target.classList.contains('del')&&$$('tr',rowsEl).length>1){e.target.closest('tr').remove();calc()}});
  $('#addr',m.el).onclick=()=>{rowsEl.insertAdjacentHTML('beforeend',rowH({description:'',unit:'',qty:1,unit_price:0}));calc()};
  $('#addc',m.el).onclick=()=>editCustomer(null,c=>{const s=$('[name=customer_id]',m.el);s.insertAdjacentHTML('beforeend',`<option value="${c.id}">${h(c.name)}</option>`);s.value=c.id});
  calc();
  let st='draft';$$('[data-st]',m.el).forEach(b=>b.onclick=()=>st=b.dataset.st);
  $('#inf',m.el).onsubmit=async e=>{e.preventDefault();
    const d=formData(e.target);['supply_date','due_date'].forEach(k=>{if(!d[k])d[k]=null});d.discount=d.discount||0;
    const its=$$('tr',rowsEl).map((tr,i)=>({sort:i,description:$('.d',tr).value.trim(),unit:$('.un',tr).value.trim(),qty:Number($('.qy',tr).value),unit_price:Number($('.pr',tr).value)}));
    if(st==='issued'&&!confirm('بعد الإصدار لا يمكن تعديل بنود الفاتورة، ويمكن إلغاؤها فقط. متابعة الإصدار؟'))return;
    $$('button',e.target).forEach(b=>b.disabled=true);
    try{
      let iid=id;
      if(id){await q(sb.from('invoices').update(d).eq('id',id));await q(sb.from('invoice_items').delete().eq('invoice_id',id))}
      else iid=(await q(sb.from('invoices').insert(d).select('id').single())).id;
      await q(sb.from('invoice_items').insert(its.map(x=>({...x,invoice_id:iid}))));
      if(st==='issued')await q(sb.from('invoices').update({status:'issued'}).eq('id',iid));
      m.close();toast(st==='issued'?'تم إصدار الفاتورة':'تم حفظ المسودة');await load();shell();viewInvoice(iid);
    }catch(er){fail(er);$$('button',e.target).forEach(b=>b.disabled=false)}
  };
}

async function viewInvoice(id){
  const inv=invoices.find(i=>i.id===id);if(!inv)return;
  const c=cById(inv.customer_id);
  const [items,atts,pays]=await Promise.all([
    q(sb.from('invoice_items').select('*').eq('invoice_id',id).order('sort')),
    q(sb.from('invoice_attachments').select('*').eq('invoice_id',id).order('created_at')),
    q(sb.from('payments').select('*').eq('invoice_id',id).order('paid_at'))]).catch(e=>{fail(e);return [[],[],[]]});
  const draft=inv.status==='draft',live=['issued','partially_paid'].includes(inv.status),rem=remaining(inv);
  const m=modal(`<h2>الفاتورة <span class="num">${h(inv.number||'(مسودة)')}</span> ${badge(inv)}</h2><i class="bar"></i>
   <div class="row" style="margin-bottom:16px">
    ${draft?`<button class="btn gold" data-a="issue">${ic('check')} إصدار</button><button class="btn ghost" data-a="edit">${ic('edit')} تعديل</button>`:''}
    <button class="btn" data-a="print">${ic('print')} طباعة / PDF</button>
    ${live?`<button class="btn gold" data-a="pay">${ic('card')} تسجيل دفعة</button><button class="btn ghost" data-a="link">${ic('link')} نسخ رابط السداد</button><button class="btn ghost" data-a="wa">${ic('wa')} إرسال واتساب</button>`:''}
    <button class="btn ghost" data-a="dup">${ic('copy')} تكرار</button>
    ${live&&!Number(inv.paid_amount)?`<button class="btn danger" data-a="cancel">إلغاء الفاتورة</button>`:''}
    ${draft?`<button class="btn danger" data-a="del">حذف المسودة</button>`:''}
   </div>
   ${inv.status!=='cancelled'?`<div class="grid g2" style="margin-bottom:16px"><label class="check"><input type="checkbox" id="tg1"${inv.allow_online_payment?' checked':''}><span><b>صلاحية السداد الإلكتروني للعميل</b><small>${c.portal_enabled?'يظهر زر السداد في بوابة العميل.':'بوابة هذا العميل موقوفة حالياً.'}</small></span></label><label class="check"><input type="checkbox" id="tg2"${inv.allow_partial?' checked':''}><span><b>السماح بالسداد الجزئي</b><small>المتبقي: ${money(rem)} ر.س</small></span></label></div>`:''}
   ${invoiceDoc(inv,items,c,S,pays)}
   <div class="card" style="margin-top:18px"><h3>${ic('clip')} المرفقات</h3>
     <div class="atts">${atts.map(a=>`<div class="att"><span>${h(a.name)} <small class="mut num">${(a.size/1024).toFixed(0)} KB</small></span><span class="row"><label style="font-size:.85rem"><input type="checkbox" data-vis="${a.id}"${a.visible_to_customer?' checked':''}> ظاهر للعميل</label><button class="btn sm ghost" data-dl="${h(a.path)}">${ic('dl')}</button><button class="btn sm danger" data-rm="${a.id}" data-path="${h(a.path)}">حذف</button></span></div>`).join('')||'<p class="mut">لا توجد مرفقات.</p>'}</div>
     <div class="row" style="margin-top:12px"><input type="file" id="up" multiple style="max-width:340px"><label style="font-size:.9rem"><input type="checkbox" id="upv" checked> ظاهر للعميل</label><button class="btn sm" id="upb">${ic('clip')} إرفاق</button></div>
     <p class="mut" style="font-size:.82rem;margin-top:6px">مثل: نسخة الفاتورة المعتمدة، العقد، محضر الاستلام، جدول الكميات. الحد الأقصى للملف 20 ميغابايت.</p></div>
   <div class="card"><h3>${ic('card')} المدفوعات</h3>${pays.length?`<div class="tw"><table class="t" style="min-width:520px"><thead><tr><th>التاريخ</th><th>الطريقة</th><th>المبلغ</th><th>المرجع</th><th></th></tr></thead><tbody>${pays.map(p=>`<tr style="cursor:default"><td>${fdate(p.paid_at)}</td><td>${METHOD[p.method]} ${p.source==='online'?'<span class="bdg paid">إلكتروني</span>':''}${p.status==='refunded'?'<span class="bdg cancelled">مستردة</span>':''}</td><td>${money(p.amount)}</td><td><span class="num">${h(p.reference||p.moyasar_id||'')}</span></td><td class="act">${p.source==='manual'?`<button class="btn sm danger" data-rp="${p.id}">حذف</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">لا توجد مدفوعات مسجلة.</p>'}</div>`,true);
  const again=async()=>{m.close();await load();shell();viewInvoice(id)};
  const upd=async v=>{try{await q(sb.from('invoices').update(v).eq('id',id));Object.assign(inv,v);toast('تم التحديث')}catch(e){fail(e)}};
  const t1=$('#tg1',m.el),t2=$('#tg2',m.el);if(t1){t1.onchange=()=>upd({allow_online_payment:t1.checked}).then(shell);t2.onchange=()=>upd({allow_partial:t2.checked})}
  const msg=`السلام عليكم،\nصدرت ${KIND[inv.kind]} رقم ${inv.number} من ${S.trade_name} بمبلغ ${n2(rem).toFixed(2)} ر.س.\nللاطلاع والسداد: ${portalUrl(id)}`;
  const A={
    issue:async()=>{if(!confirm('بعد الإصدار لا يمكن تعديل بنود الفاتورة. متابعة؟'))return;try{await q(sb.from('invoices').update({status:'issued'}).eq('id',id));toast('تم إصدار الفاتورة');again()}catch(e){fail(e)}},
    edit:()=>{m.close();editInvoice(id)},
    print:()=>window.print(),
    link:async()=>{try{await navigator.clipboard.writeText(portalUrl(id));toast('تم نسخ رابط السداد')}catch(e){prompt('رابط السداد',portalUrl(id))}},
    wa:()=>window.open('https://wa.me/'+String(c.phone||'').replace(/\D/g,'').replace(/^0/,'966')+'?text='+encodeURIComponent(msg),'_blank'),
    pay:()=>manualPayment(inv,again),
    dup:async()=>{try{const {id:_,number,status,issued_at,created_at,updated_at,subtotal,vat_amount,total,paid_amount,created_by,...rest}=inv;
      const nid=(await q(sb.from('invoices').insert({...rest,issue_date:today(),supply_date:today(),due_date:addDays(today(),S.default_due_days)}).select('id').single())).id;
      await q(sb.from('invoice_items').insert(items.map(({description,unit,qty,unit_price,sort})=>({description,unit,qty,unit_price,sort,invoice_id:nid}))));
      m.close();toast('تم إنشاء مسودة مكررة');await load();shell();viewInvoice(nid)}catch(e){fail(e)}},
    cancel:async()=>{if(!confirm('إلغاء الفاتورة نهائياً؟ تبقى الفاتورة محفوظة بحالة «ملغاة».'))return;try{await q(sb.from('invoices').update({status:'cancelled',allow_online_payment:false}).eq('id',id));again()}catch(e){fail(e)}},
    del:async()=>{if(!confirm('حذف المسودة؟'))return;try{if(atts.length)await sb.storage.from('invoice-files').remove(atts.map(a=>a.path));await q(sb.from('invoices').delete().eq('id',id));m.close();toast('تم حذف المسودة');refresh()}catch(e){fail(e)}}
  };
  $$('[data-a]',m.el).forEach(b=>b.onclick=A[b.dataset.a]);
  $('#upb',m.el).onclick=async()=>{const fs=[...$('#up',m.el).files];if(!fs.length)return toast('يُختار ملف أولاً',true);
    try{for(const f of fs){const ext=(f.name.match(/\.[A-Za-z0-9]{1,8}$/)||[''])[0];const path=`${id}/${crypto.randomUUID()}${ext}`;
      await q(sb.storage.from('invoice-files').upload(path,f,{contentType:f.type||undefined}));
      await q(sb.from('invoice_attachments').insert({invoice_id:id,name:f.name,path,size:f.size,visible_to_customer:$('#upv',m.el).checked}))}
      toast('تم إرفاق الملفات');again()}catch(e){fail(e)}};
  $$('[data-dl]',m.el).forEach(b=>b.onclick=async()=>{try{const d=await q(sb.storage.from('invoice-files').createSignedUrl(b.dataset.dl,120));window.open(d.signedUrl,'_blank')}catch(e){fail(e)}});
  $$('[data-vis]',m.el).forEach(b=>b.onchange=async()=>{try{await q(sb.from('invoice_attachments').update({visible_to_customer:b.checked}).eq('id',b.dataset.vis));toast('تم التحديث')}catch(e){fail(e)}});
  $$('[data-rm]',m.el).forEach(b=>b.onclick=async()=>{if(!confirm('حذف المرفق؟'))return;try{await q(sb.storage.from('invoice-files').remove([b.dataset.path]));await q(sb.from('invoice_attachments').delete().eq('id',b.dataset.rm));again()}catch(e){fail(e)}});
  $$('[data-rp]',m.el).forEach(b=>b.onclick=async()=>{if(!confirm('حذف الدفعة المسجلة يدوياً؟'))return;try{await q(sb.from('payments').delete().eq('id',b.dataset.rp));again()}catch(e){fail(e)}});
}
function manualPayment(inv,done){
  const rem=remaining(inv),MM={bank_transfer:METHOD.bank_transfer,cash:METHOD.cash,cheque:METHOD.cheque,card:'بطاقة (نقطة بيع)',other:METHOD.other};
  const m=modal(`<h2>تسجيل دفعة</h2><i class="bar"></i><p class="mut">الفاتورة <span class="num">${h(inv.number)}</span> · المتبقي ${money(rem)} ر.س</p>
   <form id="pf" class="grid" style="margin-top:10px"><div class="grid g3"><label class="f"><span>المبلغ (ر.س)</span><input type="number" name="amount" min="0.01" max="${rem}" step="0.01" value="${rem}" required dir="ltr"></label><label class="f"><span>طريقة السداد</span><select name="method">${opt(MM,'bank_transfer')}</select></label><label class="f"><span>تاريخ السداد</span><input type="date" name="paid_at" value="${today()}" required></label></div>
   <div class="grid g2"><label class="f"><span>رقم المرجع / الحوالة</span><input name="reference"></label><label class="f"><span>ملاحظة</span><input name="note"></label></div><div class="foot"><button class="btn gold">تسجيل</button></div></form>`);
  $('#pf',m.el).onsubmit=async e=>{e.preventDefault();const d=formData(e.target);d.invoice_id=inv.id;d.source='manual';d.paid_at=d.paid_at+'T12:00:00+03:00';
    try{await q(sb.from('payments').insert(d));m.close();toast('تم تسجيل الدفعة');done()}catch(er){fail(er)}};
}

/* ================= CUSTOMERS ================= */
let fC='';
function customersTab(){
  $('#main').innerHTML=head('قاعدة العملاء','العملاء',`<button class="btn gold" id="new">${ic('plus')} عميل جديد</button>`)+
   `<div class="tools"><input type="search" id="fq" placeholder="بحث بالاسم أو البريد أو الجوال" value="${h(fC)}"></div><div id="list"></div>`;
  const draw=()=>{const s=fC.toLowerCase(),rows=customers.filter(c=>!s||[c.name,c.email,c.phone,c.contact_name,c.vat_number].join(' ').toLowerCase().includes(s));
    $('#list').innerHTML=rows.length?`<div class="tw"><table class="t"><thead><tr><th>العميل</th><th>النوع</th><th>البريد الإلكتروني</th><th>الجوال</th><th>الفواتير</th><th>المستحق</th><th>البوابة</th><th></th></tr></thead><tbody>${rows.map(c=>{const iv=invoices.filter(i=>i.customer_id===c.id&&i.status!=='cancelled'&&i.status!=='draft');
      return `<tr data-c="${c.id}"><td><b>${h(c.name)}</b> ${!c.reviewed?'<span class="bdg new">تسجيل جديد</span>':''}${c.contact_name?`<br><small class="mut">${h(c.contact_name)}</small>`:''}</td><td>${CTYPE[c.type]}</td><td><span class="ltr">${h(c.email)}</span></td><td><span class="ltr">${h(c.phone)}</span></td><td><span class="num">${iv.length}</span></td><td>${money(iv.reduce((a,i)=>a+remaining(i),0))}</td><td>${c.portal_enabled?'<span class="bdg paid">مفعّلة</span>':'<span class="bdg off">موقوفة</span>'}</td><td class="act"><button class="btn sm gold" data-ni="${c.id}">${ic('plus')} فاتورة</button></td></tr>`}).join('')}</tbody></table></div>`:`<div class="empty card">${ic('users')}لا يوجد عملاء.</div>`;
    $$('[data-c]').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-ni]'))return;editCustomer(r.dataset.c)});
    $$('[data-ni]').forEach(b=>b.onclick=()=>editInvoice(null,b.dataset.ni))};
  $('#fq').oninput=e=>{fC=e.target.value;draw()};$('#new').onclick=()=>editCustomer();draw();
}
function editCustomer(id,onSaved){
  const c=id?customers.find(x=>x.id===id):{type:'company',name:'',contact_name:'',email:'',phone:'',vat_number:'',cr_number:'',address:'',city:'',notes:'',portal_enabled:true,reviewed:true};
  const hasInv=id&&invoices.some(i=>i.customer_id===id);
  const m=modal(`<h2>${id?'بيانات العميل':'عميل جديد'}</h2><i class="bar"></i>
   ${id&&!c.reviewed?'<div class="notice">سجّل هذا العميل نفسه عبر البوابة. تُراجع البيانات ثم يُعتمد التسجيل.</div>':''}
   <form id="cf" class="grid">
    <div class="grid g2"><label class="f"><span>نوع العميل</span><select name="type">${opt(CTYPE,c.type)}</select></label><label class="f"><span>الاسم / اسم المنشأة</span><input name="name" required value="${h(c.name)}"></label></div>
    <div class="grid g3"><label class="f"><span>مسؤول التواصل</span><input name="contact_name" value="${h(c.contact_name)}"></label><label class="f"><span>البريد الإلكتروني (للدخول إلى البوابة)</span><input type="email" name="email" required dir="ltr" value="${h(c.email)}"></label><label class="f"><span>رقم الجوال</span><input name="phone" dir="ltr" value="${h(c.phone)}" placeholder="+9665XXXXXXXX"></label></div>
    <div class="grid g2"><label class="f"><span>الرقم الضريبي</span><input name="vat_number" dir="ltr" value="${h(c.vat_number)}"></label><label class="f"><span>رقم السجل التجاري</span><input name="cr_number" dir="ltr" value="${h(c.cr_number)}"></label></div>
    <div class="grid g2"><label class="f"><span>العنوان الوطني</span><input name="address" value="${h(c.address)}"></label><label class="f"><span>المدينة</span><input name="city" value="${h(c.city)}"></label></div>
    <label class="f"><span>ملاحظات داخلية (لا تظهر للعميل)</span><textarea name="notes">${h(c.notes)}</textarea></label>
    <label class="check"><input type="checkbox" name="portal_enabled"${c.portal_enabled?' checked':''}><span><b>تفعيل بوابة العميل</b><small>يتمكن العميل من الدخول ببريده الإلكتروني للاطلاع على فواتيره وسدادها.</small></span></label>
    <div class="foot"><button class="btn gold">${id&&!c.reviewed?'حفظ واعتماد التسجيل':'حفظ'}</button>${id?`<button type="button" class="btn ghost" id="ni">${ic('plus')} فاتورة لهذا العميل</button>`:''}${id&&!hasInv?'<button type="button" class="btn danger" id="dc">حذف العميل</button>':''}</div>
   </form>`);
  $('#cf',m.el).onsubmit=async e=>{e.preventDefault();const d=formData(e.target);d.email=d.email.toLowerCase();d.reviewed=true;
    try{const r=id?await q(sb.from('customers').update(d).eq('id',id).select().single()):await q(sb.from('customers').insert(d).select().single());
      m.close();toast('تم حفظ بيانات العميل');await load();if(onSaved)onSaved(r);else shell()}catch(er){fail(er.code==='23505'?{message:'يوجد عميل مسجل بهذا البريد الإلكتروني'}:er)}};
  const ni=$('#ni',m.el);if(ni)ni.onclick=()=>{m.close();editInvoice(null,id)};
  const dc=$('#dc',m.el);if(dc)dc.onclick=async()=>{if(!confirm('حذف العميل؟'))return;try{await q(sb.from('customers').delete().eq('id',id));m.close();refresh()}catch(e){fail(e)}};
}

/* ================= PAYMENTS ================= */
function paymentsTab(){
  const rows=payments.map(p=>({p,i:invoices.find(x=>x.id===p.invoice_id)||{}}));
  const tot=payments.filter(p=>p.status==='paid').reduce((a,p)=>a+Number(p.amount),0),onl=payments.filter(p=>p.status==='paid'&&p.source==='online').reduce((a,p)=>a+Number(p.amount),0);
  $('#main').innerHTML=head('التحصيل','المدفوعات',`<button class="btn ghost" id="csv">${ic('dl')} تصدير CSV</button>`)+
  `<div class="kpis"><div class="kpi"><small>إجمالي المحصّل</small><b>${sar(tot)}</b></div><div class="kpi"><small>عبر السداد الإلكتروني</small><b>${sar(onl)}</b></div><div class="kpi"><small>مسجّل يدوياً</small><b>${sar(tot-onl)}</b></div></div>`+
  (rows.length?`<div class="tw"><table class="t"><thead><tr><th>التاريخ</th><th>الفاتورة</th><th>العميل</th><th>الطريقة</th><th>المصدر</th><th>المبلغ</th><th>المرجع</th></tr></thead><tbody>${rows.map(({p,i})=>`<tr data-inv="${p.invoice_id}"><td>${fdate(p.paid_at)}</td><td><span class="num">${h(i.number||'')}</span></td><td>${h(cById(i.customer_id).name)}</td><td>${METHOD[p.method]}</td><td>${p.source==='online'?'<span class="bdg paid">إلكتروني</span>':'<span class="bdg">يدوي</span>'}${p.status==='refunded'?' <span class="bdg cancelled">مستردة</span>':''}</td><td>${money(p.amount)}</td><td><span class="num">${h(p.reference||p.moyasar_id||'')}</span></td></tr>`).join('')}</tbody></table></div>`:`<div class="empty card">${ic('card')}لا توجد مدفوعات مسجلة.</div>`);
  bindInvRows();
  $('#csv').onclick=()=>{const L=[['التاريخ','رقم الفاتورة','العميل','الطريقة','المصدر','الحالة','المبلغ','المرجع']].concat(rows.map(({p,i})=>[String(p.paid_at).slice(0,10),i.number||'',cById(i.customer_id).name,METHOD[p.method],p.source,p.status,p.amount,p.reference||p.moyasar_id||'']));
    const b=new Blob(['﻿'+L.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=`payments-${today()}.csv`;a.click()};
}

/* ================= SETTINGS ================= */
async function settingsTab(){
  let admins=[];try{admins=await q(sb.from('admin_emails').select('*').order('added_at'))}catch(e){}
  const f=(k,l,x='')=>`<label class="f"><span>${l}</span><input name="${k}" value="${h(S[k])}" ${x}></label>`;
  $('#main').innerHTML=head('الضبط','الإعدادات')+`<form id="sf">
   <div class="card"><h3>${ic('home')} بيانات المؤسسة (تظهر في الفواتير)</h3><div class="grid g2">${f('legal_name','الاسم النظامي','required')}${f('trade_name','الاسم التجاري','required')}${f('vat_number','الرقم الضريبي','dir="ltr" inputmode="numeric" maxlength="15"')}${f('cr_number','رقم السجل التجاري','dir="ltr"')}${f('address','العنوان الوطني')}${f('phone','الهاتف','dir="ltr"')}${f('email','البريد الإلكتروني','dir="ltr" type="email"')}</div></div>
   <div class="card"><h3>${ic('doc')} الفوترة</h3><div class="grid g3">${f('vat_rate','نسبة ضريبة القيمة المضافة %','type="number" min="0" max="100" step="0.01"')}${f('invoice_prefix','بادئة رقم الفاتورة','dir="ltr" maxlength="8"')}${f('default_due_days','مهلة السداد الافتراضية (يوم)','type="number" min="0" max="365"')}</div>
     <div class="grid g2" style="margin-top:14px"><label class="f"><span>بيانات التحويل البنكي</span><textarea name="bank_details" placeholder="اسم البنك، اسم الحساب، رقم الآيبان">${h(S.bank_details)}</textarea></label><label class="f"><span>الشروط والأحكام الافتراضية</span><textarea name="terms">${h(S.terms)}</textarea></label></div></div>
   <div class="card"><h3>${ic('card')} السداد الإلكتروني (ميسر)</h3>
     <div class="grid g2">${f('moyasar_publishable_key','المفتاح العام Publishable Key','dir="ltr" placeholder="pk_live_..."')}<label class="check"><input type="checkbox" name="online_payment_enabled"${S.online_payment_enabled?' checked':''}><span><b>تفعيل السداد الإلكتروني</b><small>Apple Pay ومدى وفيزا وماستركارد عبر بوابة العميل.</small></span></label></div>
     <p class="mut" style="font-size:.85rem;margin-top:10px">المفتاح السري Secret Key لا يُدخل هنا، ويُحفظ ضمن أسرار الخادم فقط. رابط الإشعارات (Webhook) في لوحة ميسر: <span class="ltr num">${CFG.url}/functions/v1/moyasar-webhook</span></p></div>
   <div class="row"><button class="btn gold">${ic('check')} حفظ الإعدادات</button></div></form>
   <div class="card" style="margin-top:22px"><h3>${ic('users')} مديرو النظام</h3><div class="atts">${admins.map(a=>`<div class="att"><span class="ltr">${h(a.email)}</span>${a.email===me.email.toLowerCase()?'<span class="bdg">الحساب الحالي</span>':`<button class="btn sm danger" data-ra="${h(a.email)}">إزالة</button>`}</div>`).join('')}</div>
     <form id="af" class="row" style="margin-top:12px"><input type="email" name="email" required dir="ltr" placeholder="admin@example.com" style="max-width:320px"><button class="btn sm">${ic('plus')} إضافة مدير</button></form></div>`;
  $('#sf').onsubmit=async e=>{e.preventDefault();const d=formData(e.target);
    if(d.moyasar_publishable_key&&!/^pk_(test|live)_/.test(d.moyasar_publishable_key))return toast('المفتاح العام يبدأ بـ pk_test_ أو pk_live_. لا يُدخل المفتاح السري هنا.',true);
    if(d.vat_number&&!/^\d{15}$/.test(d.vat_number))return toast('الرقم الضريبي مكوّن من 15 رقماً',true);
    try{await q(sb.from('settings').update(d).eq('id',1));toast('تم حفظ الإعدادات');refresh()}catch(er){fail(er)}};
  $('#af').onsubmit=async e=>{e.preventDefault();try{await q(sb.from('admin_emails').insert({email:formData(e.target).email.toLowerCase()}));toast('تمت إضافة المدير');settingsTab()}catch(er){fail(er)}};
  $$('[data-ra]').forEach(b=>b.onclick=async()=>{if(!confirm('إزالة صلاحية هذا المدير؟'))return;try{await q(sb.from('admin_emails').delete().eq('email',b.dataset.ra));settingsTab()}catch(e){fail(e)}});
}
boot();
})();

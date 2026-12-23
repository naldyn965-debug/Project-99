/* NABTEX CART — عربة الكورسات (إضافة مستقلة). للتراجع: احذف هذا الملف وسطر <script> الخاص به من index.html.
   كل كورس بيتسجل كطلب course_payments عادي، فالمراجعة والتفعيل من لوحة الإدارة زي ما هم. */
(function(){
'use strict';
var KEY='nb-cart-v1',items=[],busy=false,paying=false,method='vodafone_cash',timer,sheet,fab;
try{items=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}}
function toast(m,t){if(typeof showToast==='function')showToast(m,t)}
function price(id){var p=window.acGetCoursePrice&&window.acGetCoursePrice(id);return p&&p.price>0?p.price:0}
function total(){return items.reduce(function(s,i){return s+price(i.id)},0)}
function has(id){return items.some(function(i){return i.id===id})}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=fn;return b}

var css=el('style');css.textContent=
'.nbc-add{display:block;width:100%;margin-top:10px;height:44px;border-radius:99px;border:1.5px solid #1B6B3A;background:transparent;color:#2e9457;font:inherit;font-weight:800;cursor:pointer;transition:background .25s,color .25s,transform .15s}'
+'.nbc-add.on{background:#1B6B3A;color:#fff}.nbc-add:active{transform:scale(.96)}'
+'.nbc-fab{position:fixed;left:16px;bottom:calc(88px + env(safe-area-inset-bottom,0px));z-index:9000;height:54px;padding:0 20px;border:0;border-radius:99px;background:linear-gradient(135deg,#238a4b,#12502a);color:#fff;font:inherit;font-weight:800;box-shadow:0 10px 26px rgba(18,80,42,.4);cursor:pointer;direction:rtl;animation:nbcIn .45s cubic-bezier(.2,1.4,.4,1)}'
+'.nbc-fab[hidden]{display:none}.nbc-fab.bump{animation:nbcBump .4s ease}'
+'.nbc-bg{position:fixed;inset:0;z-index:9001;background:rgba(3,14,7,.6);display:flex;align-items:flex-end;justify-content:center;direction:rtl;animation:nbcFade .25s}'
+'.nbc-sh{width:100%;max-width:460px;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain;background:var(--card,#fff);border-radius:26px 26px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px));animation:nbcUp .4s cubic-bezier(.2,.9,.3,1)}'
+'.nbc-h,.nbc-row,.nbc-tot{display:flex;align-items:center;justify-content:space-between;gap:12px}.nbc-h b{font-size:19px}'
+'.nbc-row{padding:13px 0;border-bottom:1px solid rgba(27,107,58,.18);font-size:14px;line-height:1.6}.nbc-row span{flex:1;font-weight:700}'
+'.nbc-x{border:0;background:rgba(27,107,58,.12);color:inherit;border-radius:50%;width:34px;height:34px;cursor:pointer;flex-shrink:0}'
+'.nbc-tot{margin:16px 0;padding:14px 16px;border-radius:18px;background:rgba(27,107,58,.12);font-weight:800}.nbc-tot strong{font-size:28px;color:#2e9457}'
+'.nbc-tabs{display:flex;gap:8px;margin-bottom:10px}.nbc-tabs button{flex:1;height:42px;border-radius:14px;border:1.5px solid rgba(27,107,58,.35);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}.nbc-tabs button.on{background:#1B6B3A;color:#fff}'
+'.nbc-num{text-align:center;font-size:13px;line-height:1.8;margin-bottom:8px}.nbc-num b{display:block;font-size:22px;letter-spacing:1px;direction:ltr}'
+'.nbc-sh input{width:100%;box-sizing:border-box;height:48px;margin-top:8px;padding:0 14px;border-radius:14px;border:1.5px solid rgba(27,107,58,.3);background:transparent;color:inherit;font:inherit;font-size:16px}'
+'.nbc-go{width:100%;height:52px;margin-top:14px;border:0;border-radius:99px;background:#1B6B3A;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer}.nbc-go:disabled{opacity:.6}'
+'@keyframes nbcFade{from{opacity:0}}@keyframes nbcUp{from{transform:translateY(100%)}}@keyframes nbcIn{from{transform:scale(0)}}@keyframes nbcBump{40%{transform:scale(1.14)}}'
+'@media(prefers-reduced-motion:reduce){.nbc-fab,.nbc-bg,.nbc-sh{animation:none!important}}';
document.head.appendChild(css);

function toggle(id,title){
  if(has(id))items=items.filter(function(i){return i.id!==id});else items.push({id:id,title:title});
  save();sync();
  fab.classList.remove('bump');void fab.offsetWidth;fab.classList.add('bump');
}
/* يضيف زر العربة لكروت الكورسات المدفوعة اللي لسه ما اشتراهاش الطالب */
function sync(){
  var visible=false;
  document.querySelectorAll('.acad-cat-card').forEach(function(card){
    if(card.offsetParent)visible=true;
    var m=(card.getAttribute('onclick')||'').match(/openCourse\('([\w-]+)'\)/),cta=card.querySelector('.acad-cat-card-cta'),b=card.querySelector('.nbc-add');
    if(!m||!cta||cta.textContent.indexOf('اشترك')<0||!price(m[1])){if(b)b.remove();return}
    var id=m[1];
    if(!b){
      b=btn('nbc-add','',function(e){e.stopPropagation();var t=card.querySelector('.acad-cat-card-title');toggle(id,t?t.textContent.trim():id)});
      cta.parentNode.appendChild(b);
    }
    var label=has(id)?'✓ في العربة (اضغط للإزالة)':'أضف إلى العربة';
    if(b.textContent!==label){b.textContent=label;b.classList.toggle('on',has(id))}
  });
  var hide=!items.length||!visible,txt='🛒 العربة ('+items.length+') · '+total()+' جنيه';
  if(fab.hidden!==hide)fab.hidden=hide;
  if(fab.textContent!==txt)fab.textContent=txt;
}

function close(){if(busy||!sheet)return;sheet.remove();sheet=null;paying=false;document.body.style.overflow=''}
function render(done){
  var box=sheet.firstChild;box.textContent='';
  var head=el('div','nbc-h');head.append(el('b','',done?'تم إرسال طلبك':'عربة الكورسات'),btn('nbc-x','✕',close));box.appendChild(head);
  if(done){box.appendChild(el('p','','طلبات '+done+' كورسات قيد المراجعة، وهتتفعّل بعد التأكد من التحويل.'));return}
  if(!items.length){box.appendChild(el('p','','العربة فاضية. أضف كورسات من الأكاديمية.'));return}
  items.forEach(function(i){
    var r=el('div','nbc-row');
    r.append(el('span','',i.title),el('em','',price(i.id)+' جنيه'),btn('nbc-x','✕',function(){if(busy)return;toggle(i.id);render()}));
    box.appendChild(r);
  });
  var t=el('div','nbc-tot');t.append(el('span','','إجمالي المبلغ'),el('strong','',total()+' جنيه'));box.appendChild(t);
  if(!paying){box.appendChild(btn('nbc-go','متابعة الدفع',function(){
    if(typeof currentUser==='undefined'||!currentUser){close();toast('سجّل الدخول أولاً','inf');if(typeof openAuth==='function')openAuth('login');return}
    paying=true;render();
  }));return}
  var info=window.acPathPayInfo?window.acPathPayInfo():{vf:'',ip:{}},ip=method==='instapay';
  var tabs=el('div','nbc-tabs');
  [['vodafone_cash','فودافون كاش'],['instapay','انستاباي']].forEach(function(m){
    tabs.appendChild(btn(method===m[0]?'on':'',m[1],function(){if(busy)return;method=m[0];render()}));
  });
  var num=el('div','nbc-num','حوّل '+total()+' جنيه مرة واحدة على');
  (ip?[info.ip.handle,info.ip.mobile,info.ip.iban]:[info.vf]).forEach(function(v){if(v)num.appendChild(el('b','',v))});
  function field(ph,mode){var f=el('input');f.placeholder=ph;f.inputMode=mode;return f}
  var from=field(ip?'اسم حساب انستاباي المُرسِل':'رقم الهاتف المُرسِل',ip?'text':'tel'),mine=field('رقم هاتفك الشخصي','tel'),code=field('كود الإحالة (اختياري)','text');
  var go=btn('nbc-go','أرسل طلب التفعيل',function(){submit(from.value.trim(),mine.value.trim(),code.value.trim().toUpperCase(),go)});
  box.append(tabs,num,from,mine,code,go);
}

function submit(phone,ref,code,go){
  if(busy)return;
  if(phone.length<(method==='instapay'?3:10))return toast(method==='instapay'?'برجاء إدخال اسم حساب انستاباي':'برجاء إدخال رقم الهاتف المُرسِل','err');
  if(ref.length<10)return toast('برجاء إدخال رقم هاتفك الشخصي','err');
  var user=currentUser;if(!user)return toast('سجّل الدخول أولاً','err');
  busy=true;go.disabled=true;go.textContent='جاري الإرسال...';
  var shown=total(),sent=[];
  /* منع الدفع مرتين: استبعاد المملوك والمعلّق من السيرفر */
  Promise.all([db.collection('users').doc(user.uid).get(),db.collection('course_payments').where('uid','==',user.uid).get()]).then(function(r){
    var skip=((r[0].exists&&r[0].data().paidCourses)||[]).slice();
    r[1].forEach(function(d){var x=d.data();if(x.status==='pending')skip.push(x.courseId)});
    items=items.filter(function(i){return skip.indexOf(i.id)<0&&price(i.id)});save();
    if(total()!==shown){busy=false;render();sync();toast('تم تحديث العربة، راجع الإجمالي قبل التحويل','inf');return}
    var batch=db.batch(),cartId=db.collection('course_payments').doc().id;
    items.forEach(function(i){
      var doc=db.collection('course_payments').doc();
      sent.push({id:i.id,amount:price(i.id),doc:doc.id});
      batch.set(doc,{referralCode:code||null,uid:user.uid,email:user.email||'',phone:phone,transactionRef:ref,courseId:i.id,
        amount:price(i.id),currency:'EGP',status:'pending',paymentMethod:method,cartId:cartId,cartTotal:shown,
        createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    });
    return batch.commit().then(function(){
      sent.forEach(function(s){try{_acNotifyAdminNewPayment(s.id,s.amount,s.doc)}catch(e){}});
      items=[];save();busy=false;if(sheet)render(sent.length);sync();
    });
  }).catch(function(e){
    console.error('[Cart]',e);busy=false;go.disabled=false;go.textContent='أرسل طلب التفعيل';
    toast('خطأ في الإرسال — أعد المحاولة','err');
  });
}

fab=btn('nbc-fab','',function(){
  sheet=el('div','nbc-bg');sheet.appendChild(el('div','nbc-sh'));
  sheet.onclick=function(e){if(e.target===sheet)close()};
  document.body.appendChild(sheet);document.body.style.overflow='hidden';render();
});
fab.hidden=true;document.body.appendChild(fab);
new MutationObserver(function(){if(!timer)timer=setTimeout(function(){timer=0;sync()},150)})
  .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
sync();
})();

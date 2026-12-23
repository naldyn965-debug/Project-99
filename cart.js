/* NABTEX CART — عربة الكورسات (إضافة مستقلة). للتراجع: احذف هذا الملف وسطر <script> الخاص به من index.html.
   كل كورس بيتسجل كطلب course_payments عادي، فالمراجعة والتفعيل من لوحة الإدارة زي ما هم. */
(function(){
'use strict';
var KEY='nb-cart-v1',items=[],timer,sheet,fab;
try{items=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}}
function toast(m,t){if(typeof showToast==='function')showToast(m,t)}
function price(id){var p=window.acGetCoursePrice&&window.acGetCoursePrice(id);return p&&p.price>0?p.price:0}
function total(){return items.reduce(function(s,i){return s+price(i.id)},0)}
function has(id){return items.some(function(i){return i.id===id})}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function btn(cls,text,fn){var b=el('button',cls,text);b.type='button';b.onclick=fn;return b}

var css=el('style');css.textContent=
'.nbc-act{display:flex;gap:8px;margin-top:12px;direction:rtl}'
+'.nbc-act>.acad-cat-card-cta{display:none!important}'
+'.nbc-add,.nbc-more{flex:1 1 0;min-width:0;height:40px;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 8px;border-radius:10px;border:1px solid #1b5e38;font-family:inherit;font-size:13px;font-weight:800;white-space:nowrap;cursor:pointer;transition:transform .18s,background-color .25s}'
+'.nbc-add{background:#1b5e38;color:#fff}.nbc-more{background:transparent;color:#1b5e38;border-color:#c5d6c9}'
+'.nbc-add.on{background:#e6efe8;color:#1b5e38}.nbc-add.on svg{stroke-dasharray:30;animation:nbcDraw .45s ease both}'
+'[data-dark] .nbc-more{color:#8fc7a2;border-color:rgba(143,199,162,.3)}'
+'.nbc-act svg{width:16px;height:16px;flex-shrink:0;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}'
+'.nbc-add.pop{animation:nbcPop .4s ease}'
+'.nbc-act>:active{transform:scale(.97)}.nbc-add:focus-visible,.nbc-more:focus-visible,.nbc-fab:focus-visible{outline:3px solid #7fa98b;outline-offset:2px}'
+'.nbc-fab{position:fixed;left:20px;right:20px;margin:0 auto;max-width:420px;bottom:calc(82px + env(safe-area-inset-bottom,0px));z-index:9000;height:58px;padding:0 8px;display:flex;align-items:center;gap:12px;direction:rtl;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:#1b5e38;color:#fff;font:inherit;box-shadow:0 14px 30px -10px rgba(10,50,26,.65);cursor:pointer;animation:nbcIn .5s cubic-bezier(.2,1.2,.4,1);transition:transform .18s}'
+'.nbc-fab[hidden]{display:none}.nbc-fab:active{transform:scale(.97)}'
+'.nbc-ic{position:relative;width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center;flex-shrink:0}'
+'.nbc-ic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.nbc-n{position:absolute;top:-3px;right:-3px;min-width:20px;height:20px;border-radius:99px;background:#cfe3d4;color:#12402a;font-size:11.5px;font-weight:900;font-style:normal;line-height:20px}.nbc-n.pop{animation:nbcPop .45s ease}'
+'.nbc-l{flex:1;text-align:right;font-size:15px;font-weight:800}'
+'.nbc-s{height:42px;padding:0 16px;border-radius:99px;background:#fff;color:#14532d;font-size:14.5px;font-weight:900;line-height:42px;white-space:nowrap}'
+'.nbc-dot{position:fixed;z-index:9002;width:16px;height:16px;border-radius:50%;background:#3f8059;box-shadow:0 0 0 5px rgba(63,128,89,.25);pointer-events:none}'
+'.nbc-bg{position:fixed;inset:0;z-index:9001;background:rgba(8,22,13,.55);display:flex;align-items:flex-end;justify-content:center;direction:rtl;animation:nbcFade .25s}'
+'.nbc-sh{--g:#1b5e38;--s:#edf3ee;--l:#e3e9e4;--m:#667069;width:100%;max-width:440px;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;background:var(--card,#fff);border-radius:24px 24px 0 0;padding:10px 18px calc(16px + env(safe-area-inset-bottom,0px));animation:nbcUp .4s cubic-bezier(.2,.9,.3,1)}'
+'[data-dark] .nbc-sh{--g:#8fc7a2;--s:rgba(143,199,162,.1);--l:rgba(143,199,162,.16);--m:#a3ada6}'
+'.nbc-sh::before{content:"";display:block;width:38px;height:4px;border-radius:9px;background:var(--l);margin:0 auto 12px}'
+'.nbc-h{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}.nbc-h b{display:block;font-size:18px;font-weight:900;line-height:1.5}.nbc-h small{display:block;font-size:12px;color:var(--m)}'
+'.nbc-x,.nbc-rm{display:grid;place-items:center;flex-shrink:0;border:0;border-radius:50%;cursor:pointer;width:34px;height:34px;background:var(--s);color:inherit}.nbc-rm{background:transparent;color:var(--m)}'
+'.nbc-x svg,.nbc-rm svg,.nbc-go svg,.nbc-th svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'
+'.nbc-row{display:flex;align-items:center;gap:12px;padding:10px;margin-bottom:8px;border:1px solid var(--l);border-radius:14px}.nbc-sh.anim .nbc-row{animation:nbcRow .4s ease both}'
+'.nbc-th{width:64px;height:48px;flex-shrink:0;border-radius:10px;background:var(--s) center/cover no-repeat;color:var(--g);display:grid;place-items:center}'
+'.nbc-t{flex:1;min-width:0}.nbc-t b{display:block;font-size:13.5px;font-weight:800;line-height:1.55}.nbc-t span{font-size:14px;font-weight:900;color:var(--g)}.nbc-t s{font-size:12px;color:var(--m);margin-inline-start:8px}'
+'.nbc-sum{margin:14px 0;padding:6px 14px;border-radius:16px;background:var(--s)}'
+'.nbc-ln{display:flex;justify-content:space-between;align-items:center;padding:6px 0;font-size:13px;color:var(--m)}.nbc-ln.save{color:var(--g);font-weight:800}'
+'.nbc-ln.tot{border-top:1px dashed var(--l);margin-top:4px;padding:10px 0 6px;color:inherit;font-size:14px;font-weight:800}.nbc-ln.tot strong{font-size:26px;font-weight:900;color:var(--g);line-height:1.2}'
+'.nbc-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:50px;border:0;border-radius:14px;background:#1b5e38;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 10px 20px -12px rgba(27,94,56,.8);transition:transform .15s,opacity .2s}.nbc-go:active{transform:scale(.98)}.nbc-go:disabled{opacity:.6}'
+'.nbc-note{text-align:center;font-size:11.5px;color:var(--m);margin-top:10px}.nbc-empty{text-align:center;padding:26px 0;font-size:13.5px;color:var(--m)}'
+'@keyframes nbcRow{from{opacity:0;transform:translateY(10px)}}'
+'#nbpp-overlay.nbc-cart [data-a=link]{visibility:hidden!important}'
+'@keyframes nbcFade{from{opacity:0}}@keyframes nbcUp{from{transform:translateY(100%)}}@keyframes nbcIn{from{transform:translateY(24px);opacity:0}}@keyframes nbcPop{45%{transform:scale(1.12)}}@keyframes nbcDraw{from{stroke-dashoffset:30}}'
+'@media(prefers-reduced-motion:reduce){.nbc-fab,.nbc-bg,.nbc-sh,.nbc-add,.nbc-add svg,.nbc-n,.nbc-row{animation:none!important}}';
document.head.appendChild(css);

var CART='<svg viewBox="0 0 24 24"><path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg>';
var CHECK='<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
function pop(e){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
function fly(from){
  var badge=fab.querySelector('.nbc-n');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||!from.animate||fab.hidden){pop(badge);return}
  var a=from.getBoundingClientRect(),z=badge.getBoundingClientRect(),d=el('i','nbc-dot');
  var x=a.left+a.width/2-8,y=a.top+a.height/2-8,dx=z.left+z.width/2-8-x,dy=z.top+z.height/2-8-y;
  d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);
  d.animate([{transform:'none'},{transform:'translate('+dx/2+'px,'+(dy/2-70)+'px) scale(1.2)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.5)'}],{duration:620,easing:'cubic-bezier(.4,0,.3,1)'})
    .onfinish=function(){d.remove();pop(badge)};
}
function toggle(id,title,from){
  var add=!has(id);
  if(add)items.push({id:id,title:title});else items=items.filter(function(i){return i.id!==id});
  save();sync();
  if(from){pop(from);if(add)fly(from)}
}
/* يضيف زر العربة لكروت الكورسات المدفوعة اللي لسه ما اشتراهاش الطالب */
function sync(){
  var visible=false;
  document.querySelectorAll('.acad-cat-card').forEach(function(card){
    if(card.offsetParent)visible=true;
    var m=(card.getAttribute('onclick')||'').match(/openCourse\('([\w-]+)'\)/),cta=card.querySelector('.acad-cat-card-cta'),b=card.querySelector('.nbc-add');
    if(!m||!cta||cta.textContent.indexOf('اشترك')<0||!price(m[1])){if(b){var w=b.parentNode;w.querySelector('.nbc-more').remove();b.remove();w.replaceWith.apply(w,w.childNodes)}return}
    var id=m[1];
    if(!b){
      b=btn('nbc-add','',function(e){e.stopPropagation();var t=card.querySelector('.acad-cat-card-title');toggle(id,t?t.textContent.trim():id,b)});
      var row=el('div','nbc-act');cta.before(row);var d=btn('nbc-more','',function(e){e.stopPropagation();NAcademy.openCourse(id)});
      d.textContent='تفاصيل الكورس';
      row.append(cta,b,d);
    }
    var st=has(id)?'1':'0';
    if(b.dataset.s!==st){
      b.dataset.s=st;b.classList.toggle('on',st==='1');b.setAttribute('aria-pressed',st==='1');
      b.innerHTML=st==='1'?CHECK+'<span>في العربة</span>':CART+'<span>أضف للعربة</span>';
    }
  });
  var hide=!items.length||!visible||!!document.querySelector('.vcash-overlay.on'),n=String(items.length),sum=total()+' جنيه';
  if(fab.hidden!==hide)fab.hidden=hide;
  var N=fab.querySelector('.nbc-n'),S=fab.querySelector('.nbc-s');
  if(N.textContent!==n)N.textContent=n;
  if(S.textContent!==sum)S.textContent=sum;
}

function close(){if(!sheet)return;sheet.remove();sheet=null;document.body.style.overflow=''}
var XI='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
var TRASH='<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
function icon(cls,svg,label,fn){var b=btn(cls,'',fn);b.innerHTML=svg;b.setAttribute('aria-label',label);return b}
/* صورة الكورس وسعره القديم من الكارت المعروض */
function cardInfo(id){
  var c=document.querySelector('.acad-cat-card[onclick*="\''+id+'\'"]'),top=c&&c.querySelector('.acad-cat-card-top'),o=c&&c.querySelector('.acad-price-old');
  return{img:top?top.style.backgroundImage:'',old:o?parseFloat(o.textContent.replace(/[^\d.]/g,''))||0:0};
}
function line(cls,label,value,tag){var d=el('div','nbc-ln '+cls);d.append(el('span','',label),el(tag||'span','',value));return d}
function render(){
  var box=sheet.firstChild;box.textContent='';
  var head=el('div','nbc-h'),title=el('div'),n=items.length;
  title.append(el('b','','عربة الكورسات'),el('small','',n===0?'لا توجد كورسات':n===1?'كورس واحد':n===2?'كورسان':n+(n<11?' كورسات':' كورس')));
  head.append(title,icon('nbc-x',XI,'إغلاق',close));box.appendChild(head);
  if(!n){box.append(el('div','nbc-empty','العربة فاضية. أضف كورسات من الأكاديمية.'),btn('nbc-go','تصفّح الكورسات',close));return}
  var before=0;
  items.forEach(function(i,k){
    var info=cardInfo(i.id),now=price(i.id),r=el('div','nbc-row'),th=el('div','nbc-th'),t=el('div','nbc-t');
    before+=info.old>now?info.old:now;
    if(info.img)th.style.backgroundImage=info.img;else th.innerHTML=CART;
    t.append(el('b','',i.title),el('span','',now+' جنيه'));
    if(info.old>now)t.appendChild(el('s','',info.old+' جنيه'));
    r.style.animationDelay=k*60+'ms';
    r.append(th,t,icon('nbc-rm',TRASH,'حذف '+i.title,function(){toggle(i.id);render()}));
    box.appendChild(r);
  });
  var sum=el('div','nbc-sum'),sv=before-total();
  if(sv>0)sum.append(line('','السعر قبل الخصم',before+' جنيه','s'),line('save','وفّرت',sv+' جنيه'));
  var tot=line('tot','إجمالي المبلغ',total()+' جنيه','strong');if(!sv)tot.style.borderTop=0;
  sum.appendChild(tot);box.appendChild(sum);
  var go=btn('nbc-go','',function(){
    if(typeof currentUser==='undefined'||!currentUser){close();toast('سجّل الدخول أولاً','inf');if(typeof openAuth==='function')openAuth('login');return}
    go.disabled=true;go.textContent='جاري التحقق...';
    /* قبل التحويل: استبعاد المملوك والمعلّق */
    clean(currentUser).then(function(removed){
      if(!sheet)return;
      sync();
      if(removed){render();toast('شلنا كورسات مشترك فيها أو قيد المراجعة، راجع الإجمالي','inf');return}
      close();window.NbPathPay.open(CART_ID);
    }).catch(function(){go.disabled=false;toast('خطأ في الاتصال — أعد المحاولة','err')});
  });
  go.innerHTML='<span>متابعة الدفع</span><svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';
  box.append(go,el('div','nbc-note','تحويل واحد بإجمالي المبلغ، والتفعيل بعد المراجعة'));
}
/* الفحص ما يوقّفش الدفع: لو Firestore ما ردّش خلال 3.5 ثانية أو فشل، نكمّل والأدمن بيراجع الطلب */
function clean(user){
  var wait=new Promise(function(done){setTimeout(function(){done(0)},3500)});
  return Promise.race([check(user),wait]).catch(function(e){console.warn('[Cart] check skipped',e);return 0});
}
function check(user){
  return Promise.all([db.collection('users').doc(user.uid).get(),db.collection('course_payments').where('uid','==',user.uid).get()]).then(function(r){
    var skip=((r[0].exists&&r[0].data().paidCourses)||[]).slice(),before=items.length;
    r[1].forEach(function(d){var x=d.data();if(x.status==='pending')skip.push(x.courseId)});
    items=items.filter(function(i){return skip.indexOf(i.id)<0&&price(i.id)});save();
    return before-items.length;
  });
}
function openSheet(){
  sheet=el('div','nbc-bg');sheet.appendChild(el('div','nbc-sh'));
  sheet.onclick=function(e){if(e.target===sheet)close()};
  document.body.appendChild(sheet);document.body.style.overflow='hidden';render();
  var sh=sheet.firstChild;sh.classList.add('anim');setTimeout(function(){sh.classList.remove('anim')},900);
}

/* ── الدفع بنفس شاشة الدفع الأساسية (NbPathPay): العربة بتتعامل كـ«مسار» باسم cart ── */
var CART_ID='cart',shown=0,basePrice=window.acGetPathPrice,baseSubmit=window.acSubmitPathPayment;
window.acGetPathPrice=function(pid){
  if(pid!==CART_ID)return basePrice&&basePrice(pid);
  if(!total())return null;
  var old=0,all=true;
  items.forEach(function(i){var p=window.acGetCoursePrice(i.id);if(p&&p.old>0)old+=Number(p.old);else all=false});
  shown=total();
  return{price:shown,old:all&&old>shown?old:0,title:'عربة الكورسات',n:items.length,img:'',color:'#1B6B3A'};
};
window.acSubmitPathPayment=function(o){
  if(o.pid!==CART_ID)return baseSubmit(o);
  var user=currentUser;if(!user)return Promise.reject(new Error('login'));
  return clean(user).then(function(){
    if(total()!==shown){
      /* الإجمالي اتغيّر: ارجع للعربة (close بيفك حالة التحميل) */
      window.NbPathPay.close();openSheet();sync();toast('تم تحديث العربة، راجع الإجمالي','inf');
      return new Promise(function(){});
    }
    var batch=db.batch(),cartId=db.collection('course_payments').doc().id,sent=[];
    items.forEach(function(i){
      var doc=db.collection('course_payments').doc();
      sent.push({id:i.id,amount:price(i.id),doc:doc.id});
      batch.set(doc,{referralCode:o.refCode||null,uid:user.uid,email:user.email||'',phone:o.phone,transactionRef:o.ref,courseId:i.id,
        amount:price(i.id),currency:'EGP',status:'pending',paymentMethod:o.method,cartId:cartId,cartTotal:shown,
        createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    });
    return batch.commit().then(function(){
      sent.forEach(function(x){try{_acNotifyAdminNewPayment(x.id,x.amount,x.doc)}catch(e){}});
      items=[];save();sync();return sent[0].doc;
    });
  });
};
/* نصوص الشاشة لوضع العربة، وترجع لأصلها مع المسارات */
var orig;
if(window.NbPathPay){
  var baseOpen=window.NbPathPay.open;
  window.NbPathPay.open=function(pid,pending){
    var names=items.map(function(i){return i.title}).join('، ');
    baseOpen(pid,pending);
    var ov=document.getElementById('nbpp-overlay');if(!ov)return;
    var cart=pid===CART_ID,p=ov.querySelector('[data-s=received] .nbco-p'),li=ov.querySelector('.nbco-tl li:last-child');
    if(!orig)orig=[p.textContent,li.lastChild.textContent];
    ov.classList.toggle('nbc-cart',cart);
    p.textContent=cart?'جاري التحقق من عملية الدفع، وسيتم تفعيل كورساتك بعد التأكد من التحويل.':orig[0];
    li.lastChild.textContent=cart?'تفعيل الكورسات':orig[1];
    if(cart){ov.querySelector('[data-f=title]').textContent='عربة الكورسات';ov.querySelector('[data-f=sub]').textContent=names}
  };
}

fab=btn('nbc-fab','',openSheet);
fab.innerHTML='<span class="nbc-ic">'+CART+'<i class="nbc-n"></i></span><span class="nbc-l">عرض العربة</span><span class="nbc-s"></span>';
fab.hidden=true;document.body.appendChild(fab);
new MutationObserver(function(){if(!timer)timer=setTimeout(function(){timer=0;sync()},150)})
  .observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});
sync();
})();

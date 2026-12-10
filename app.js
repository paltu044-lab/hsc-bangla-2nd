const app=document.getElementById('app'),KEY='bangla2-v1';
let chapters=[],all=[],S={done:{},marks:{},wrong:{}},timer=null,testing=false;
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY)))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function el(tag,text,cls,fn){const e=document.createElement(tag);e.textContent=text||'';if(cls)e.className=cls;if(fn)e.onclick=fn;app.append(e);return e}
const btn=(t,fn,cls)=>el('button',t,cls,fn);
function clear(){app.textContent='';scrollTo(0,0)}
function row(...items){const r=el('div','','row');items.forEach(([t,fn,off])=>{const b=btn(t,fn);b.disabled=!!off;r.append(b)})}
function home(){
 clearInterval(timer);testing=false;clear();
 const done=all.filter(q=>S.done[q.id]).length;
 el('h2','অধ্যায় বেছে নাও');
 el('p',`মোট প্রশ্ন: ${bn(all.length)} • সম্পন্ন: ${bn(done)}`);
 chapters.forEach((c,i)=>{const d=c.list.filter(q=>S.done[q.id]).length;
  const b=btn(`${bn(i+1)}. ${c.title}`,()=>practice(c.list,c.title));
  const s=document.createElement('small');s.textContent=`সম্পন্ন ${bn(d)}/${bn(c.list.length)}`;
  const p=document.createElement('progress');p.max=c.list.length||1;p.value=d;b.append(s,p)});
 const n=Math.min(30,all.length);
 btn(`📝 মডেল টেস্ট (${bn(n)} নম্বর, ${bn(n)} মিনিট)`,()=>test(n),'main');
 const m=all.filter(q=>S.marks[q.id]),w=all.filter(q=>S.wrong[q.id]);
 btn(`⭐ বুকমার্ক (${bn(m.length)})`,()=>practice(m,'বুকমার্ক'));
 btn(`🔁 ভুল উত্তর অনুশীলন (${bn(w.length)})`,()=>practice(w,'ভুল উত্তর অনুশীলন'));
 btn('📲 ফোনে ইনস্টল করার নিয়ম',help);
 btn('🗑️ সব অগ্রগতি মুছুন',()=>{if(confirm('অগ্রগতি, বুকমার্ক ও ভুলের তালিকা মুছে ফেলবেন?')){S={done:{},marks:{},wrong:{}};save();home()}});
}
function help(){clear();el('h2','ইনস্টল করার নিয়ম');
 ['১. ইন্টারনেট চালু রেখে Chrome-এ অ্যাপের লিংক খুলুন।','২. ওপরের ডান পাশের ⋮ মেনুতে চাপুন।','৩. “Install app” বা “Add to Home screen” বেছে নিন।','৪. একবার সম্পূর্ণ লোড হলে ইন্টারনেট ছাড়াও চলবে।','কম্পিউটারে: Chrome বা Edge-এর ঠিকানা বারের ইনস্টল আইকনে চাপুন।'].forEach(t=>el('p',t,'box'))}
function question(q,i,total,chosen,pick,reveal){
 el('small',`প্রশ্ন ${bn(i+1)}/${bn(total)}`);el('h3',q.q);
 q.opts.forEach((o,k)=>{const cls=reveal?(o===q.answer?'ok':o===chosen?'no':''):(o===chosen?'sel':'');
  const b=btn(`${'কখগঘ'[k]}) ${o}`,()=>pick(o),cls);b.disabled=reveal});
 if(reveal)el('div',`${chosen===q.answer?'✅ সঠিক!':chosen?'❌ ভুল।':'উত্তর দেওয়া হয়নি।'} সঠিক উত্তর: ${q.answer}। ${q.explanation}`,'box');
 if(reveal)btn('🔍 ওয়েবে সার্চ করুন',()=>{if(!navigator.onLine)return alert('সার্চ করতে ইন্টারনেট চালু করুন।');open('https://www.google.com/search?q='+encodeURIComponent(q.q+' '+q.answer+' বাংলা ব্যাকরণ'),'_blank','noopener')});
 btn(S.marks[q.id]?'★ বুকমার্ক সরান':'☆ বুকমার্ক করুন',e=>{S.marks[q.id]=!S.marks[q.id];save();e.target.textContent=S.marks[q.id]?'★ বুকমার্ক সরান':'☆ বুকমার্ক করুন'});
}
function practice(list,title){
 let i=0;const ans={};
 (function show(){clear();el('h2',title);
  if(!list.length){el('p','এখানে এখনো কোনো প্রশ্ন নেই। অধ্যায় থেকে অনুশীলন শুরু করুন।');return btn('হোমে ফিরুন',home,'main')}
  const q=list[i];
  question(q,i,list.length,ans[i],o=>{ans[i]=o;S.done[q.id]=1;if(o===q.answer)delete S.wrong[q.id];else S.wrong[q.id]=1;save();show()},i in ans);
  row(['⬅ আগের',()=>{i--;show()},!i],i<list.length-1?['পরের ➡',()=>{i++;show()}]:['শেষ করুন',home]);
 })();
}
function test(n){
 const groups=chapters.map(c=>mix(c.list)),list=[];
 while(list.length<n)for(const g of groups)if(g.length&&list.length<n)list.push(g.pop());
 const ans={},end=Date.now()+n*60000;let i=0,clock;testing=true;
 const left=()=>{const s=Math.max(0,Math.ceil((end-Date.now())/1000));return `⏱ বাকি সময়: ${bn(s/60|0)}:${bn(String(s%60).padStart(2,'0'))}`};
 function show(){clear();clock=el('h2',left());
  question(list[i],i,n,ans[i],o=>{ans[i]=o;show()},false);
  row(['⬅ আগের',()=>{i--;show()},!i],['পরের ➡',()=>{i++;show()},i===n-1]);
  btn(`জমা দিন (উত্তর দিয়েছ ${bn(Object.keys(ans).length)}/${bn(n)})`,()=>{if(confirm('পরীক্ষা জমা দেবে?'))finish()},'main')}
 function finish(){clearInterval(timer);testing=false;let score=0;
  list.forEach((q,k)=>{if(k in ans){S.done[q.id]=1;if(ans[k]===q.answer){score++;delete S.wrong[q.id]}else S.wrong[q.id]=1}});save();
  const answered=Object.keys(ans).length;clear();el('h2',`ফলাফল: ${bn(score)}/${bn(n)}`);
  el('p',`সঠিক ${bn(score)} • ভুল ${bn(answered-score)} • বাদ ${bn(n-answered)}`);
  list.forEach((q,k)=>question(q,k,n,ans[k],()=>{},true));btn('হোমে ফিরুন',home,'main')}
 show();timer=setInterval(()=>{if(Date.now()>=end)finish();else clock.textContent=left()},1000);
}
document.getElementById('home').onclick=()=>{if(!testing||confirm('পরীক্ষা বাতিল করে হোমে যাবে?'))home()};
onbeforeunload=e=>{if(testing)e.preventDefault()};
fetch('questions.json').then(r=>r.json()).then(d=>{
 chapters=d.chapters.map(c=>({title:c.title,list:c.questions.map(q=>({...q,id:c.title+'|'+q.q+'|'+q.options[0],answer:q.options[0],opts:mix(q.options)}))}));
 all=chapters.flatMap(c=>c.list);home();
}).catch(()=>app.textContent='প্রশ্ন লোড হয়নি। ইন্টারনেট চালু করে পেজটি আবার খুলুন।');
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');

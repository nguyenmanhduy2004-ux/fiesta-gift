function initIdeas(){
const $ = s => document.querySelector(s);
const modal=$('#saved'),form=$('#plan'),statusLine=$('#status');
const key='present-plans-ja-v1';
let editing=-1,plans=[];
try{plans=JSON.parse(localStorage.getItem(key)||'[]');if(!Array.isArray(plans))plans=[]}
catch{statusLine.textContent='ブラウザの保存設定を確認してください。'}
function save(list){
 try{localStorage.setItem(key,JSON.stringify(list));plans=list;return true}
 catch{statusLine.textContent='保存できませんでした。ブラウザの保存設定や空き容量を確認してください。';if(modal.open)modal.close();return false}
}
function reset(){
 editing=-1;form.reset();$('#cancel').hidden=true;$('#formTitle').textContent='あの人に、何を贈る？';
 statusLine.textContent='プランはこのブラウザにだけ保存されます。';
}
function enter(i){
 modal.close();reset();
 if(i>=0){editing=i;$('#cancel').hidden=false;$('#formTitle').textContent='プランを編集する';
 for(const field of ['person','what','day','note'])form.elements[field].value=plans[i][field]||'';}
 $('#book').scrollIntoView();form.elements.person.focus({preventScroll:true});
}

const extras = Array.from(document.querySelectorAll('.extra'));
function toggle(button,on){
 button.setAttribute('aria-pressed',String(on));
 button.querySelector('b').textContent=on?'✓':'＋';
 $('.addRow').hidden=!extras.some(el=>el.getAttribute('aria-pressed')==='true');
}
extras.forEach(b=>b.onclick=()=>toggle(b,b.getAttribute('aria-pressed')!=='true'));
function addNotes(){
 const el=form.elements.note;
 const lines=[el.value,...extras.filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.note)].filter(Boolean);
 const newText=[el.value,...lines.filter(v=>v!==el.value&&!el.value.split('\n').includes(v))].filter(Boolean).join('\n');
 if(newText.length>el.maxLength){alert('メモが長すぎるので、少し短くしてね。');return}
 el.value=newText;extras.forEach(b=>toggle(b,false));
}
$('#add').onclick=()=>{addNotes();$('#book').scrollIntoView()};
document.querySelectorAll('[data-idea]').forEach(button=>button.onclick=()=>{
 if(form.elements.what.value&&!confirm('プレゼントのアイデアを書き換えますか？'))return;
 form.elements.what.value=button.dataset.idea;
 addNotes();$('#book').scrollIntoView();form.elements.person.focus({preventScroll:true});
});
document.querySelectorAll('.showPlans').forEach(el=>el.onclick=show);
function draw(){
 const box=$('#records');box.replaceChildren();
 if(!plans.length)box.textContent='まだプランはありません。思いついたら、ここに残そう。';
 plans.forEach((p,i)=>{
  const card=document.createElement('article');
  function add(tag,value,click){
   const el=document.createElement(tag);el.textContent=value;
   if(click){el.className='link';el.onclick=click;}card.append(el);
  }
  add('h3',p.person+' へ');add('p',p.what);add('p',p.day?p.day.replaceAll('-',' / '):'日付はあとで決める');if(p.note)add('p',p.note);
  add('button','編集する',()=>enter(i));
  add('button','削除する',()=>{if(confirm('このプランを削除しますか？')&&save(plans.filter((_,j)=>i!==j))){if(i===editing)reset();else if(i<editing)editing--;draw()}});
  box.append(card);
 });
}
function show(){draw();modal.showModal()}
$('.plans').onclick=show;$('#close').onclick=()=>modal.close();
$('#newPlan').onclick=()=>{
 if((editing>=0||[...new FormData(form).values()].some(Boolean))&&!confirm('入力中の内容を消して、新しいプランを作りますか？'))return;enter(-1)
};
$('#cancel').onclick=reset;
form.onsubmit=e=>{
 e.preventDefault();
 const data=Object.fromEntries(new FormData(form)),next=plans.slice();
 if(editing===-1)next.unshift(data);else next[editing]=data;
 if(save(next)){reset();show()}
};
}

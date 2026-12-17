(() => {
const tabs = [
 ['home','ホーム','house'], ['reservations','予約一覧','bookmark'],
 ['anniversary-edit','記念日登録','calendar'], ['received-gifts','もらった物','gift'], ['settings','設定','gear']
];
const $=s=>document.querySelector(s);
$('#tabs').innerHTML=tabs.map(([id,label,icon])=>'<a href="#'+id+'"><svg aria-hidden="true" class="icon"><use href="#'+icon+'"/></svg>'+label+'</a>').join('');
const share=document.querySelectorAll('#share a'),url=new URL(location.href);
const online=url.protocol==='https:'&&!['localhost','127.0.0.1'].includes(url.hostname);
const site=online?url.origin+url.pathname:'';
const message='プレゼント支援アプリで、あの人へのサプライズを考えよう！';
share[0].href+='?text='+encodeURIComponent(message)+(site?'&url='+encodeURIComponent(site):'');
share[1].href+='?text='+encodeURIComponent(message+' '+site);
if(site){$('#fb').hidden=false;share[2].href+='?u='+encodeURIComponent(site)}

let teardown;
function render(){
 let route=location.hash.slice(1).split('?')[0] || 'home';
 const anchor=['mine','friends'].includes(route)?route:null;
 if(anchor||!document.getElementById('screen-'+route))route='home';
 const tpl=document.getElementById('screen-'+route);
 if(teardown)teardown();
 document.body.className=['login','register'].includes(route)?'auth-page':'';
 document.body.dataset.page=route;
 document.body.style.overflow='';
 document.title=tpl.dataset.title+'｜プレゼント支援アプリ';
 $('#root').replaceChildren(tpl.content.cloneNode(true));
 $('#tabs').querySelectorAll('a').forEach(a=>{
  if(a.hash==='#'+route)a.setAttribute('aria-current','page');
  else a.removeAttribute('aria-current');
 });
 window.startGiftPage();
 if(route==='ideas')initIdeas();
 if(route==='shops')teardown=initShops();else teardown=null;
 if(route==='settings')initKeySettings();
 if(route==='home'){
  $('#own-anniversaries').previousElementSibling.id='mine';
  $('#shared-anniversaries').previousElementSibling.id='friends';
 }
 window.scrollTo(0,0);
 if(anchor)document.getElementById(anchor).scrollIntoView();
 if(location.hash==='#settings?map=1')$('.key-settings').scrollIntoView();
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',render);
document.addEventListener('click',ev=>{
 const link=ev.target.closest('a');
 if(!link)return;
 if(link.hash==='#main'){ev.preventDefault();$('#main').tabIndex=-1;$('#main').focus();return}
 if(link.hash===location.hash&&link.hash){ev.preventDefault();const id=link.hash.slice(1);if(['mine','friends'].includes(id))document.getElementById(id)?.scrollIntoView();else window.scrollTo(0,0);}
});
render();
})();

// Google Maps JavaScript API: Maps, Geocoding, Places (New), Routes.
const sessionKey='fiesta-maps-key';
function readMapKey(){try{return sessionStorage.getItem(sessionKey)||''}catch{return ''}}
function initKeySettings(){
 const key=document.querySelector('#map-key'),msg=document.querySelector('#key-status');
 msg.textContent=readMapKey()?'このタブに設定済みです。':'未設定です。';
 document.querySelector('#key-form').onsubmit=e=>{
  e.preventDefault();
  if(!key.value.trim())return;
  try{
   sessionStorage.setItem(sessionKey,key.value.trim());
   const back=location.hash==='#settings?map=1'?sessionStorage.getItem('fiesta-shop-keyword'):'';
   sessionStorage.removeItem('fiesta-shop-keyword');
   key.value='';location.hash=back?'shops?q='+encodeURIComponent(back):'shops';location.reload();
  }catch{msg.textContent='このブラウザではセッション保存が使えません。'}
 };
 document.querySelector('#clear-key').onclick=()=>{
  try{sessionStorage.removeItem(sessionKey);location.reload()}catch{msg.textContent='ブラウザの設定を確認してください。'}
 };
}
let mapsLoader;
function loadGoogle(key){
 if(window.google?.maps?.importLibrary)return Promise.resolve();
 if(!mapsLoader)mapsLoader=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  window.onFiestaMapsReady=resolve;
  script.async=true;
  script.src='https://maps.googleapis.com/maps/api/js?'+new URLSearchParams({
    key,loading:'async',callback:'onFiestaMapsReady',language:'ja',region:'JP',v:'weekly'
  });
  script.onerror=()=>{mapsLoader=null;script.remove();reject(new Error('SDK unavailable'))};
  document.head.append(script);
 });
 return mapsLoader;
}
function initShops(){
 const $=s=>document.querySelector(s);
 const area=$('#area'),what=$('#keyword'),msg=$('#map-message'),form=$('#find-stores'),results=$('#shops-list');
 const external=$('#external'),submit=$('#search-btn'),trip=$('#trip'),canvas=$('#map_canvas');
 const station={lat:34.702485,lng:135.495951};
 let origin=station,originName='大阪駅',gps=null,live=true,ready=false,authFailed=false;
 let map,geo,Place,Marker,popup,pins=[],lines=[],sequence=0,selection=0;
 const key=readMapKey();
 what.value=(new URLSearchParams(location.hash.split('?')[1]).get('q')||'ギフトショップ').slice(0,120);
 document.querySelectorAll('#main a[href="#settings?map=1"]').forEach(a=>a.addEventListener('click',()=>{
   try{sessionStorage.setItem('fiesta-shop-keyword',what.value)}catch{}
 }));
 const latlng=p=>p.lat+','+p.lng;
 function link(path,params){return 'https://www.google.com/maps/'+path+'/?'+new URLSearchParams({api:'1',...params})}
 function syncURL(){
  external.href=link('search',{query:(gps?latlng(gps):area.value.trim())+' '+what.value.trim()});
 }
 syncURL();area.oninput=()=>{gps=null;syncURL()};what.oninput=syncURL;
 document.querySelectorAll('#categories button:not(#locate)').forEach(b=>b.onclick=()=>{what.value=b.textContent;syncURL();what.focus()});
 function resetRoute(){lines.forEach(l=>l.setMap(null));lines=[];trip.textContent=''}
 function clear(){
  ++selection;popup?.close();resetRoute();pins.forEach(p=>p.map=null);pins=[];results.replaceChildren();
 }
 function pin(position,title){const p=new Marker({map,position,title});pins.push(p);return p}
 function fallback(message){ready=false;msg.textContent=message;submit.textContent='マップで検索 ↗';submit.disabled=false}
 window.gm_authFailure=()=>{
   authFailed=true;
   if(live)fallback('地図を読み込めません。キー、利用制限、API の設定をご確認ください。');
 };
 async function start(){
  if(!key){fallback('外部の Google マップで検索できます。検索するとエリアとキーワードが Google に送られます。');return}
  msg.textContent='地図を準備中…';submit.disabled=true;
  const timeout=setTimeout(()=>{if(live&&!ready)fallback('地図の読み込みに時間がかかっています。外部検索も使えます。')},13000);
  try{
   await loadGoogle(key);
   const [maps,places,markers,geocoding]=await Promise.all(['maps','places','marker','geocoding'].map(n=>google.maps.importLibrary(n)));
   if(!live||authFailed)return;
   canvas.replaceChildren();
   map=new maps.Map(canvas,{center:station,zoom:15,mapId:'DEMO_MAP_ID',streetViewControl:false,mapTypeControl:false});
   popup=new maps.InfoWindow();geo=new geocoding.Geocoder();Place=places.Place;Marker=markers.AdvancedMarkerElement;
   pin(station,originName);ready=true;submit.disabled=false;submit.textContent='お店を検索';msg.textContent='エリアとキーワードを確認して検索してね。';
  }catch{if(live)fallback('地図を読み込めません。ネット接続と API の設定をご確認ください。')}
  finally{clearTimeout(timeout)}
 }
 $('#locate').onclick=()=>{
  if(!navigator.geolocation){msg.textContent='位置情報が使えません。駅名を入力してください。';return}
  msg.textContent='現在地を確認中…';
  navigator.geolocation.getCurrentPosition(({coords})=>{
   if(!live)return;
   gps={lat:coords.latitude,lng:coords.longitude};origin=gps;originName='現在地';
   area.value='現在地';syncURL();
   if(ready){clear();map.setCenter(gps);pin(gps,originName)}
   msg.textContent='現在地を選びました。検索すると位置情報が Google に送られます。';
  },()=>{if(live)msg.textContent='現在地を取得できません。駅名や郵便番号を入力してね。'},{timeout:10000});
 };
 async function route(place){
   const id=++selection;resetRoute();trip.textContent='徒歩ルートを計算中…';
   try{
    const {Route}=await google.maps.importLibrary('routes');
    const {routes}=await Route.computeRoutes({origin,destination:place.location,travelMode:'WALK',fields:['path','durationMillis','distanceMeters']});
    if(!live||selection!==id)return;
    if(!routes?.length)throw new Error('No route');
    const r=routes[0];lines=r.createPolylines();lines.forEach(line=>line.setMap(map));
    const bounds=new google.maps.LatLngBounds();r.path.forEach(pos=>bounds.extend(pos));map.fitBounds(bounds,54);
    trip.textContent=originName+' → '+place.displayName+'　徒歩 約'+Math.ceil(r.durationMillis/60000)+'分・'+r.distanceMeters+' m';
   }catch{if(live&&id===selection)trip.textContent='ルートを取得できませんでした。お店の「経路を開く」から Google マップで確認できます。'}
 }
 function addShop(place){
   const marker=pin(place.location,place.displayName);
   const article=document.createElement('article');
   function el(tag,txt){const child=document.createElement(tag);child.textContent=txt;article.append(child);return child}
   const title=el('button',place.displayName);title.className='place-name';
   el('p',place.formattedAddress||'');
   const walk=el('button',originName+'から歩く');walk.className='btn btn-sm';
   walk.onclick=()=>route(place);
   const directions=el('a','経路を開く ↗');
   directions.href=link('dir',{origin:latlng(origin),destination:place.displayName,destination_place_id:place.id,travelmode:'walking'});
   directions.target='_blank';directions.rel='noopener noreferrer';
   function detail(){
     ++selection;resetRoute();map.panTo(place.location);
     const info=document.createElement('div');
     const name=document.createElement('strong');name.textContent=place.displayName;
     info.append(name,document.createElement('br'),place.formattedAddress||'');
     const btn=document.createElement('button');btn.className='btn btn-sm';btn.textContent='徒歩ルート';btn.onclick=()=>route(place);
     info.append(document.createElement('br'),btn);
     popup.setContent(info);popup.open({map,anchor:marker});
     results.querySelectorAll('article').forEach(n=>n.classList.toggle('selected',n===article));
   }
   marker.addListener('click',detail);title.onclick=detail;results.append(article);
 }
 form.onsubmit=async e=>{
  e.preventDefault();syncURL();
  if(!ready){external.click();return}
  const id=++sequence;
  const query=what.value.trim(),city=area.value.trim(),loc=gps;
  if(!query||!city)return;
  clear();msg.textContent='お店を探しています…';submit.disabled=true;$('#locate').disabled=true;
  try{
   let center=station;
   if(loc)center=loc;
   else if(city!=='大阪駅'){
    const {results:found}=await geo.geocode({address:city,region:'JP'});
    if(!found.length)throw new Error('No location');
    center=found[0].geometry.location.toJSON();
   }
   if(!live||id!==sequence)return;
   origin=center;originName=loc?'現在地':city;
   map.setCenter(center);map.setZoom(15);pin(center,originName);
   const {places}=await Place.searchByText({
    textQuery:query,locationRestriction:new google.maps.Circle({center,radius:1000}).getBounds(),
    fields:['id','displayName','formattedAddress','location'],language:'ja',maxResultCount:12
   });
   if(!live||id!==sequence)return;
   const bounds=new google.maps.LatLngBounds();bounds.extend(center);
   const near=places.filter(p=>p.location&&p.displayName&&distance(center,p.location.toJSON())<=1000);
   near.forEach(place=>{addShop(place);bounds.extend(place.location)});
   if(near.length)map.fitBounds(bounds,48);
   msg.textContent=near.length?originName+'から1km以内に'+near.length+'件。店名で詳細を表示します。':'近くに見つかりませんでした。別のキーワードを試してね。';
  }catch{if(live)msg.textContent='検索できませんでした。エリア名と Places API・Geocoding API の設定を確認してね。'}
  finally{if(live){submit.disabled=false;$('#locate').disabled=false}}
 };
 function distance(a,b){
  const r=Math.PI/180;
  return 12742000*Math.asin(Math.sqrt(Math.sin((a.lat-b.lat)*r/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin((a.lng-b.lng)*r/2)**2));
 }
 start();
 return ()=>{live=false;sequence++;clear()};
}

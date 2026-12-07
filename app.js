const $=id=>document.getElementById(id);let wines=[],stream=null,scanning=false;const key='vinrom-wines',apiKey='vinrom-api';
const clean=s=>String(s??'');const safe=s=>clean(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const message=s=>$('message').textContent=s;const api=()=>localStorage.getItem(apiKey)||'';
async function load(){try{if(api()){const r=await fetch(api()+'?action=list',{redirect:'follow'});if(!r.ok)throw Error('HTTP '+r.status);const data=await r.json();if(!Array.isArray(data))throw Error('Ugyldig svar');wines=data;localStorage.setItem(key,JSON.stringify(wines));message('Synkronisert med Google Sheets.')}else{wines=JSON.parse(localStorage.getItem(key)||'[]');message('Lokal demo: Koble til Google Sheets i Innstillinger.')}}catch(e){wines=JSON.parse(localStorage.getItem(key)||'[]');message('Kun lokal visning. Google-tilkobling feilet: '+e.message)}render()}
function render(){
 const q=$('search').value.toLowerCase(),previousLocation=$('locationFilter').value;
 const locations=[...new Set(wines.map(w=>w.location).filter(Boolean))].sort();
 $('locationFilter').replaceChildren(new Option('Alle lokasjoner',''),...locations.map(x=>new Option(x,x)));
 $('locationFilter').value=locations.includes(previousLocation)?previousLocation:'';
 const loc=$('locationFilter').value;
 const total=wines.reduce((a,w)=>a+(Number(w.quantity)||0),0);
 $('stats').textContent=`${total} flasker · ${wines.length} viner · ${locations.length} lokasjoner`;
 const shown=wines.filter(w=>(!loc||w.location===loc)&&[w.name,w.producer,w.vintage,w.barcode,w.grape].some(v=>clean(v).toLowerCase().includes(q)));
 shown.sort((a,b)=>clean(a.grape||'Ukjent druetype').localeCompare(clean(b.grape||'Ukjent druetype'),'nb')||clean(a.name).localeCompare(clean(b.name),'nb'));
 const groups=new Map();for(const w of shown){const group=clean(w.grape).trim()||'Ukjent druetype';if(!groups.has(group))groups.set(group,[]);groups.get(group).push(w)}
 const target=$('cards');target.replaceChildren();
 if(!shown.length){const empty=document.createElement('p');empty.className='empty';empty.textContent='Ingen viner å vise.';target.append(empty);return}
 for(const [grape,items] of groups){
  const section=document.createElement('section');section.className='grapeGroup';const heading=document.createElement('h2');heading.className='grapeHeading';heading.textContent=grape;section.append(heading);
  const grid=document.createElement('div');grid.className='grapeGrid';
  for(const w of items){const card=document.createElement('article');card.className='card';
   const image=clean(w.imageUrl).trim();if(/^https:\/\//i.test(image)){const img=document.createElement('img');img.className='winePhoto';img.src=image;img.alt='Flaskebilde av '+clean(w.name);img.loading='lazy';img.referrerPolicy='no-referrer';img.onerror=()=>{img.replaceWith(makeBottlePlaceholder())};card.append(img)}else card.append(makeBottlePlaceholder());
   const type=document.createElement('span');type.className='type';type.textContent=clean(w.type);card.append(type);
   const title=document.createElement('h3');title.textContent=clean(w.name);card.append(title);
   const details=document.createElement('p');details.textContent=[w.producer,w.vintage].filter(Boolean).join(' · ');card.append(details);
   const quantity=document.createElement('p');quantity.textContent=(w.location||'Uplassert')+' · '+(Number(w.quantity)||0)+' flasker';card.append(quantity);
   const footer=document.createElement('footer');for(const [label,attr] of [['Rediger','edit'],['Slett','delete']]){const btn=document.createElement('button');btn.className='secondary';btn.textContent=label;btn.dataset[attr]=w.id;footer.append(btn)}card.append(footer);grid.append(card)
  }section.append(grid);target.append(section)
 }
}
function makeBottlePlaceholder(){const box=document.createElement('div');box.className='winePlaceholder';box.setAttribute('aria-label','Flaskebilde ikke tilgjengelig');box.textContent='♧';return box}

function openWine(w={}){$('wineForm').reset();for(const [k,v] of Object.entries(w)){const f=$('wineForm').elements.namedItem(k);if(f)f.value=v??''}if(!w.id){$('wineForm').elements.namedItem('dateAdded').value=new Date().toISOString().slice(0,10)}$('formTitle').textContent=w.id?'Rediger vin':'Legg til vin';$('wineDialog').showModal()}
async function mutate(payload){if(!api()){message('Koble til Google Sheets før du lagrer endringer.');return false}try{await fetch(api(),{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain'},body:JSON.stringify(payload)});await new Promise(r=>setTimeout(r,1100));const r=await fetch(api()+'?action=list&ts='+Date.now());const list=await r.json();if(!Array.isArray(list))throw Error('Ugyldig serversvar');if(payload.action==='save'&&!list.some(w=>w.id===payload.wine.id))throw Error('Endringen ble ikke bekreftet');if(payload.action==='delete'&&list.some(w=>w.id===payload.id))throw Error('Slettingen ble ikke bekreftet');wines=list;localStorage.setItem(key,JSON.stringify(wines));message('Lagret i Google Sheets.');render();return true}catch(e){message('Lagring kunne ikke bekreftes: '+e.message);return false}}
$('wineForm').addEventListener('submit',async e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());data.name=data.name.trim();data.quantity=Math.max(0,Math.min(100000,Number(data.quantity)||0));data.id=data.id||crypto.randomUUID();if(!data.name)return;const ok=await mutate({action:'save',wine:data});if(ok)$('wineDialog').close()});
$('cards').addEventListener('click',async e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){const w=wines.find(w=>w.id===edit.dataset.edit);if(w)openWine(w)}if(del&&confirm('Slette denne vinen?'))await mutate({action:'delete',id:del.dataset.delete})});
$('addBtn').onclick=()=>openWine();$('cancelWine').onclick=()=>$('wineDialog').close();$('search').oninput=render;$('locationFilter').onchange=render;
const CELLAR_NAME_KEY='vinrom-cellar-name';
function updateCellarName(){let name='';try{name=(localStorage.getItem(CELLAR_NAME_KEY)||'').trim()}catch{}$('cellarName').textContent=name||'Mitt vinrom'}
updateCellarName();
$('saveCellarName').addEventListener('click',()=>{const name=$('cellarNameInput').value.trim().replace(/\s+/g,' ');if(!name){$('cellarNameStatus').textContent='Skriv inn et navn først.';return}try{localStorage.setItem(CELLAR_NAME_KEY,name);updateCellarName();$('cellarNameStatus').textContent='Navnet er lagret på denne enheten.'}catch{$('cellarNameStatus').textContent='Kunne ikke lagre navnet i nettleseren.'}});
function openSettings(){$('cellarNameInput').value=localStorage.getItem(CELLAR_NAME_KEY)||'';$('cellarNameStatus').textContent='';$('apiUrl').value=api();$('settingsDialog').showModal()};$('closeSettings').onclick=()=>$('settingsDialog').close();$('saveSettings').onclick=()=>{let u=$('apiUrl').value.trim();if(!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(u)){alert('Bruk Google Apps Script URL som slutter på /exec.');return}localStorage.setItem(apiKey,u);$('settingsDialog').close();load()};
async function lookup(code){
 code=String(code||'').trim();if(!code)return;
 const found=wines.find(w=>String(w.barcode)===code);
 if(found){openWine(found);message('Strekkoden finnes allerede i vinsamlingen.');return}
 message('Søker etter strekkode '+code+' …');
 let product=null,reason='';
 if(api())try{
   const response=await fetch(api()+'?action=lookup&barcode='+encodeURIComponent(code)+'&ts='+Date.now());
   const result=await response.json();
   if(result.found&&result.product&&result.product.name)product=result.product;
   else reason=result.message||'Ingen treff i oppslagstjenesten.';
 }catch(err){reason='Oppslag kunne ikke fullføres: '+err.message}
 openWine({barcode:code,source:product?'Vinmonopolet':'Tax-free',...(product||{})});
 message(product?'Fant produktforslag. Kontroller opplysningene før du lagrer.':(reason||'Ingen produktdata tilgjengelig.')+' Registrer manuelt eller søk via lenkene.');
 const links=document.createElement('span');
 const a=document.createElement('a');a.href='https://www.vinmonopolet.no/search?q='+encodeURIComponent(code);a.target='_blank';a.rel='noopener';a.textContent='Søk hos Vinmonopolet';
 const v=document.createElement('a');v.href='https://www.vivino.com/search/wines?q='+encodeURIComponent(code);v.target='_blank';v.rel='noopener';v.textContent='Søk hos Vivino';
 links.append(' ',a,' · ',v);$('message').append(links);
}
let scanControls=null;
async function stopScan(){scanning=false;if(scanControls){try{scanControls.stop()}catch(e){}scanControls=null}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const video=$('video');if(video.srcObject){video.srcObject.getTracks().forEach(t=>t.stop());video.srcObject=null}if($('scanDialog').open)$('scanDialog').close()}
$('scanBtn').onclick=async()=>{
 if(!navigator.mediaDevices?.getUserMedia){message('Kamera krever HTTPS og tillatelse.');const code=prompt('Skriv inn strekkoden:');if(code)lookup(code);return}
 if(!window.ZXingBrowser?.BrowserMultiFormatReader){message('Strekkodebiblioteket ble ikke lastet. Sjekk nettforbindelsen.');const code=prompt('Skriv inn strekkoden:');if(code)lookup(code);return}
 $('scanDialog').showModal();scanning=true;$('scanStatus').textContent='Åpner kameraet …';
 try{
  const reader=new ZXingBrowser.BrowserMultiFormatReader();
  scanControls=await reader.decodeFromConstraints({audio:false,video:{facingMode:{ideal:'environment'}}},$('video'),(result,error,controls)=>{
   if(!scanning||!result)return;
   const code=result.getText();if(!code)return;
   $('scanStatus').textContent='Strekkode lest: '+code;
   stopScan().then(()=>lookup(code));
  });
  if(scanning)$('scanStatus').textContent='Hold strekkoden rolig foran kameraet.';
  else if(scanControls){scanControls.stop();scanControls=null}
 }catch(e){await stopScan();message('Kunne ikke starte kamera: '+e.message);const code=prompt('Skriv inn strekkoden:');if(code)lookup(code)}
};
$('closeScan').onclick=stopScan;$('manualBarcode').onclick=async()=>{await stopScan();const code=prompt('Strekkode:');if(code)lookup(code.trim())};$('scanDialog').addEventListener('close',()=>{if(scanning)stopScan()});
const recommendDialog=$('recommendDialog');
$('recommendBtn').onclick=()=>{ $('recommendResult').textContent='Velg en matkategori.';document.querySelectorAll('#recommendChoices button').forEach(b=>{b.classList.remove('selected');b.setAttribute('aria-pressed','false')});recommendDialog.showModal()};
$('closeRecommend').onclick=()=>recommendDialog.close();
$('recommendChoices').addEventListener('click',event=>{const button=event.target.closest('button[data-food]');if(!button)return;document.querySelectorAll('#recommendChoices button').forEach(b=>{const active=b===button;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))});const food=button.dataset.food;const preferred={'Fisk':['Hvitvin','Musserende','Champagne'],'Skalldyr':['Hvitvin','Champagne','Musserende'],'Lyst kjøtt':['Hvitvin','Rosé','Rødvin'],'Storfe':['Rødvin'],'Lam':['Rødvin'],'Svin':['Rødvin','Hvitvin','Rosé'],'Ost':['Rødvin','Hvitvin','Portvin'],'Dessert':['Portvin','Musserende']}[food]||[];const available=wines.filter(w=>Number(w.quantity)>0);const match=available.find(w=>preferred.some(type=>String(w.type||'').toLowerCase()===type.toLowerCase()));const box=$('recommendResult');box.replaceChildren();const title=document.createElement('strong');title.textContent=food;box.appendChild(title);const text=document.createElement('p');text.textContent=match?'Forslag fra samlingen: '+match.name+(match.vintage?' ('+match.vintage+')':'')+'. '+match.quantity+' flasker på lager.':'Ingen passende vin registrert på lager for denne kategorien.';box.appendChild(text);const note=document.createElement('small');note.textContent='Enkel anbefaling basert på vintype. Vinstil og matrett er ikke vurdert individuelt.';box.appendChild(note)});
$('productSearch').onclick=async()=>{const q=$('productQuery').value.trim();if(!q){$('productStatus').textContent='Skriv et navn eller produktnummer.';return}if(!api()){$('productStatus').textContent='Koble til Google Sheets først.';return}$('productStatus').textContent='Søker …';$('productResults').replaceChildren();try{const url=api()+'?action=search&query='+encodeURIComponent(q)+'&ts='+Date.now();const response=await fetch(url);const data=await response.json();if(data.error)throw Error(data.error);if(!data.found){$('productStatus').textContent=data.message||'Ingen treff';return}$('productStatus').textContent=data.products.length+' treff. Velg riktig produkt:';for(const item of data.products){const b=document.createElement('button');b.type='button';b.className='secondary productResult';b.textContent=item.name+' ('+item.productId+')';b.onclick=()=>{const form=$('wineForm').elements;form.namedItem('name').value=item.name;form.namedItem('source').value='Vinmonopolet';const note=form.namedItem('notes');note.value=(note.value+'\nVinmonopolet produktnummer: '+item.productId).trim();$('productStatus').textContent='Produkt valgt. Kontroller årgang og lagre.'};$('productResults').appendChild(b)}}catch(e){$('productStatus').textContent='Søk feilet: '+e.message}};
$('labelBtn').onclick=()=>{openWine();$('labelPhoto').click()};
$('labelPhoto').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){$('labelStatus').textContent='Velg en bildefil.';return}if(!window.Tesseract){$('labelStatus').textContent='Tekstgjenkjenning er utilgjengelig uten nett.';return}$('labelStatus').textContent='Leser etiketten. Dette kan ta litt tid …';let worker;try{worker=await Tesseract.createWorker('eng');const result=await worker.recognize(file);const lines=result.data.text.split(/\n/).map(s=>s.trim()).filter(s=>s.length>3&&!/^\d+$/.test(s));const guess=lines.slice(0,3).join(' ').replace(/[^\p{L}\p{N}\s'-]/gu,' ').trim().slice(0,90);if(!guess)throw Error('Ingen lesbar tekst');$('productQuery').value=guess;$('labelStatus').textContent='Fant tekst: '+guess+'. Trykk Søk, og velg riktig produkt.';$('productQuery').focus()}catch(err){$('labelStatus').textContent='Kunne ikke lese etiketten: '+err.message+'. Søk manuelt.'}finally{if(worker)await worker.terminate();e.target.value=''}});
$('findImage').onclick=async()=>{const barcode=$('wineForm').elements.namedItem('barcode').value.trim();if(!/^\d{8,14}$/.test(barcode)){$('imageStatus').textContent='Skann eller skriv inn strekkoden først.';return}if(!api()){$('imageStatus').textContent='Koble til Google Sheets først.';return}$('imageStatus').textContent='Søker etter flaskebilde …';try{const r=await fetch(api()+'?action=image&barcode='+encodeURIComponent(barcode));const data=await r.json();if(data.imageUrl){$('imageUrl').value=data.imageUrl;$('imageStatus').textContent='Bilde funnet hos '+data.source+'. Kontroller at det er riktig flaske.'}else $('imageStatus').textContent=data.message||'Ingen bilde funnet. Du kan lime inn en bilde-URL manuelt.'}catch(err){$('imageStatus').textContent='Bildesøk feilet: '+err.message}};
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});load();

// Persistent tab bar. All existing actions and dialogs remain intact.
function setTab(tab){
 if(!['home','collection','scan','recommend','settings'].includes(tab))tab='home';
 if(tab==='scan'){$('scanBtn').click();return}
 if(tab==='recommend'){$('recommendBtn').click();return}
 if(tab==='settings'){openSettings();return}
 document.body.dataset.tab=tab;
 document.querySelectorAll('#bottomNav button').forEach(b=>{const selected=b.dataset.tab===tab;b.classList.toggle('active',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 window.scrollTo({top:0,behavior:'instant'});
}
document.querySelectorAll('#bottomNav button').forEach(b=>b.addEventListener('click',()=>setTab(b.dataset.tab)));
setTab('home');

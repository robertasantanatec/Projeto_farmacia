
// LocalizaFarma - app.js (puro JS)
const statusEl = document.getElementById('status');
const listEl = document.getElementById('list');
const searchBtn = document.getElementById('searchBtn');
const nearBtn = document.getElementById('nearBtn');
const placeInput = document.getElementById('placeInput');

// Inicializar mapa Leaflet
const map = L.map('map').setView([-8.0578381,-34.8822397], 13); // default Recife
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '© OpenStreetMap contributors'
}).addTo(map);
const markers = L.layerGroup().addTo(map);

function setStatus(msg, isError=false){
  statusEl.textContent = msg;
  statusEl.style.color = isError ? '#b91c1c' : '';
}

async function nominatimSearch(q){
  setStatus('Buscando localização...');
  const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`;
  const res = await fetch(url, {headers:{'Accept':'application/json'}});
  const data = await res.json();
  return data[0];
}

async function overpassPharmacies(lat, lon, radius=5000){
  setStatus('Consultando Overpass (farmácias próximas)...');
  const query = `[out:json][timeout:25];(node(around:${radius},${lat},${lon})["amenity"="pharmacy"];);out center;`;
  const url = 'https://overpass-api.de/api/interpreter';
  const res = await fetch(url, {method:'POST', body: query});
  const data = await res.json();
  return data.elements || [];
}

function clearResults(){
  listEl.innerHTML = '';
  markers.clearLayers();
}

function addResult(item, index, userLat, userLon){
  const li = document.createElement('li');
  const title = item.tags && (item.tags.name || 'Farmácia sem nome');
  const addr = item.tags && (item.tags['addr:street'] || item.tags['addr:full'] || '');
  const distance = userLat? haversine(userLat, userLon, item.lat, item.lon) : null;
  li.innerHTML = `
    <div class="li-title">${index+1}. ${escapeHtml(title)}</div>
    <div class="li-sub">${escapeHtml(addr)} ${distance? ('· ' + distance.toFixed(1) + ' km'):''}</div>
  `;
  li.addEventListener('click', ()=>{
    map.setView([item.lat, item.lon], 17);
  });
  listEl.appendChild(li);

  const marker = L.marker([item.lat, item.lon]).bindPopup(`<strong>${escapeHtml(title)}</strong><br>${escapeHtml(addr)}`);
  markers.addLayer(marker);
}

function escapeHtml(s){ if(!s) return ''; return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// distância em km
function haversine(lat1, lon1, lat2, lon2){
  function toRad(v){ return v * Math.PI/180; }
  const R = 6371;
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)*Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

async function searchByPlace(q){
  try{
    const place = await nominatimSearch(q);
    if(!place) { setStatus('Local não encontrado', true); return; }
    const lat = parseFloat(place.lat), lon = parseFloat(place.lon);
    map.setView([lat, lon], 13);
    await findAndShow(lat, lon);
  }catch(e){
    console.error(e); setStatus('Erro ao buscar local', true);
  }
}

async function findAndShow(lat, lon){
  try{
    clearResults();
    const elems = await overpassPharmacies(lat, lon);
    if(!elems.length){ setStatus('Nenhuma farmácia encontrada nesta área'); return; }
    setStatus(`Encontradas ${elems.length} farmácias — mostrando no mapa`);
    elems.slice(0,50).forEach((el, i)=> addResult(el, i, lat, lon));
    // ajustar bounds
    const group = markers.getLayers();
    if(group.length) {
      const bounds = L.latLngBounds(group.map(m=>m.getLatLng()));
      map.fitBounds(bounds.pad(0.2));
    }
  }catch(e){ console.error(e); setStatus('Erro ao consultar farmácias', true); }
}

// botões
searchBtn.addEventListener('click', ()=>{
  const q = placeInput.value.trim();
  if(!q) return setStatus('Digite um endereço ou cidade para buscar', true);
  searchByPlace(q);
});

nearBtn.addEventListener('click', ()=>{
  if(!navigator.geolocation) { setStatus('Geolocalização não suportada', true); return; }
  setStatus('Obtendo sua localização...');
  navigator.geolocation.getCurrentPosition(async (pos)=>{
    const lat = pos.coords.latitude, lon = pos.coords.longitude;
    map.setView([lat, lon], 14);
    await findAndShow(lat, lon);
  }, (err)=>{
    console.error(err);
    setStatus('Permissão negada ou erro na geolocalização', true);
  }, {enableHighAccuracy:true,timeout:10000});
});

// Pequena estratégia de cache de última busca (localStorage)
window.addEventListener('load', ()=>{
  // registrar service worker
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('service-worker.js').then(()=> console.log('SW registrado')).catch(()=>console.log('SW falhou'));
  }
  const last = localStorage.getItem('last_search');
  if(last) placeInput.value = last;
});

// salvar pesquisa ao submeter Enter
placeInput.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    const q = placeInput.value.trim();
    if(q) { localStorage.setItem('last_search', q); searchByPlace(q); }
  }
});

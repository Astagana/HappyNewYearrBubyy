const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* kembang api */
const c=$('#sky'),x=c.getContext('2d');let W,H,parts=[];
const size=()=>{W=c.width=innerWidth;H=c.height=innerHeight};size();addEventListener('resize',size);
const stars=Array.from({length:90},()=>[Math.random(),Math.random(),Math.random()*6]);
function boom(px=Math.random()*W,py=H*(.1+Math.random()*.35)){
  if(calm)return;
  const col=['#efc066','#f2aaa5','#f7eed9','#9fd3ff'][Math.random()*4|0];
  for(let i=0;i<70;i++){const a=i/70*6.283,v=1+Math.random()*3;parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,col})}
}
(function draw(t){
  x.clearRect(0,0,W,H);x.fillStyle='#f7eed9';
  stars.forEach(([a,b,p])=>{x.globalAlpha=.25+.35*Math.abs(Math.sin((t||0)/900+p));x.fillRect(a*W,b*H,2,2)});
  parts=parts.filter(p=>p.l>0);
  parts.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.03;p.vx*=.985;p.l-=.013;x.globalAlpha=Math.max(p.l,0);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,2,0,7);x.fill()});
  x.globalAlpha=1;requestAnimationFrame(draw);
})();
setTimeout(boom,500);setInterval(()=>{if(cur===0)boom()},1800);

/* hitung mundur & lama pacaran */
const jadian=new Date(2026,10,11),tahunBaru=new Date(2027,0,1);
const split=ms=>[ms/864e5,ms/36e5%24,ms/6e4%60,ms/1e3%60].map(Math.floor);
let rayakan=false;
function tick(){
  const now=new Date(),left=tahunBaru-now;
  if(left>0){const[d,h,m,s]=split(left);$('#countdown').textContent=`${d} hari ${h} jam ${m} menit ${s} detik lagi menuju 2027`}
  else{$('#countdown').textContent='2027 sudah datang, dan aku masih pilih kamu.';if(!rayakan){rayakan=true;for(let i=0;i<6;i++)setTimeout(boom,i*300)}}
  $('#timer').innerHTML=split(Math.max(now-jadian,0)).map((v,i)=>`<span><b>${v}</b>${['hari','jam','menit','detik'][i]}</span>`).join('');
}
tick();setInterval(tick,1000);


/* buku */
const pages=$$('.page'),book=$('#book');let cur=0,busy=false;
function show(){
  pages.forEach((p,i)=>{p.classList.toggle('turned',i<cur);p.style.zIndex=pages.length-i;p.inert=i!==cur});
  $('#num').textContent=`${cur+1} / ${pages.length}`;
  $('#prev').disabled=!cur;$('#next').disabled=cur===pages.length-1;
}
const go=d=>{if(busy)return;cur=Math.min(pages.length-1,Math.max(0,cur+d));show()};
$('#prev').onclick=()=>go(-1);$('#next').onclick=()=>go(1);
addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea'))return;if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)});
/* geser & ketuk */
let sx=null,sy=0,swipedAt=0;
const mulai=(x,y)=>{sx=document.activeElement?.matches('input,textarea')?null:x;sy=y};
const selesai=(x,y)=>{
  if(sx===null)return;const dx=x-sx,dy=y-sy;sx=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){swipedAt=Date.now();if($('#zoom')?.hidden!==false&&!$('#stage').hidden)go(dx<0?1:-1)}
};
const area=$('main');
area.addEventListener('touchstart',e=>mulai(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
area.addEventListener('touchend',e=>selesai(e.changedTouches[0].clientX,e.changedTouches[0].clientY),{passive:true});
area.addEventListener('touchcancel',()=>sx=null);
area.addEventListener('mousedown',e=>mulai(e.clientX,e.clientY));
area.addEventListener('mouseup',e=>selesai(e.clientX,e.clientY));
book.addEventListener('click',e=>{
  if(Date.now()-swipedAt<400){e.stopPropagation();e.preventDefault();return}
  const foto=e.target.closest('.pol');
  if(foto)return bukaFoto(foto);
  if(e.target.closest('button,input,textarea,label,form'))return;
  const r=book.getBoundingClientRect();go(e.clientX<r.left+r.width*.25?-1:1);
},true);
function bukaFoto(foto){
  let z=$('#zoom');
  if(!z){z=document.createElement('div');z.id='zoom';document.body.append(z)}
  z.innerHTML=foto.outerHTML;z.hidden=false;z.onclick=()=>z.hidden=true;
}
show();
$('#close').onclick=()=>{
  busy=true;cur=0;show();book.inert=true;$('.turn').hidden=true;
  setTimeout(()=>$('#stage').classList.add('gone'),1500);
  setTimeout(()=>{$('#stage').hidden=true;$('#mail').hidden=false},2700);
};

/* kupon */
const list=[['Peluk sepuasnya','Terutama waktu kamu capek.'],['Ketemuan dadakan','Bilang kangen, aku usahakan datang.'],['Didengerin sampai selesai','Cerita apa saja, tanpa dipotong.'],['Jajan favorit kamu','Aku yang traktir.'],['Damai tanpa gengsi','Aku yang mulai ngobrol duluan.']];
let taken=[];try{taken=JSON.parse(localStorage.getItem('kupon'))||[]}catch{}
taken=[...new Set(taken)].filter(i=>list[i]);
function bag(){
  $('#count').textContent=taken.length;
  $('#mine').innerHTML=taken.length?taken.map(i=>`<li><b>${list[i][0]}</b><br>${list[i][1]}</li>`).join(''):'<li>Belum ada kupon. Ambil di dalam buku.</li>';
}
list.forEach(([t],i)=>{
  const b=document.createElement('button');
  const done=()=>{b.textContent=`✓ ${t}`;b.disabled=true};
  b.textContent=`Ambil: ${t}`;if(taken.includes(i))done();
  b.onclick=()=>{taken.push(i);done();bag();boom(W/2,H*.3);try{localStorage.setItem('kupon',JSON.stringify(taken))}catch{}};
  $('#coupons').append(b);
});
bag();
$('#bag').onclick=()=>{const p=$('#panel');p.hidden=!p.hidden;$('#bag').setAttribute('aria-expanded',!p.hidden)};
/* amplop */
const env=$('#envelope');
env.onclick=()=>{
  env.onclick=null;env.classList.add('open');$('#tap').hidden=true;
  setTimeout(()=>env.classList.add('gone'),2100);
  setTimeout(()=>{env.hidden=true;const l=$('#letter');l.hidden=false;l.focus({preventScroll:true});l.scrollIntoView();for(let i=0;i<4;i++)setTimeout(boom,i*350)},3100);
};


/* lagu pilihan sendiri: taruh file lagu.mp3 di folder yang sama */
const song=$('#song'),m=$('#music');
const label=()=>{m.textContent=song.paused?'♪ Putar lagu':'♪ Jeda lagu';m.setAttribute('aria-pressed',!song.paused)};
song.onplay=song.onpause=label;
const play=()=>song.play().catch(()=>{if(song.error)m.textContent='lagu.mp3 belum ada'});
m.onclick=()=>song.paused?play():song.pause();
/* otomatis main begitu buku disentuh, digeser, atau dibuka lewat keyboard */
const gestures=['pointerup','touchend','click','keydown'];
function auto(e){
  if($('#kunci'))return;
  if(e.target.closest&&e.target.closest('#music'))return stop();
  song.play().then(stop).catch(()=>{if(song.error)m.textContent='lagu.mp3 belum ada'});
}
function stop(){gestures.forEach(g=>removeEventListener(g,auto,true))}
gestures.forEach(g=>addEventListener(g,auto,true));

/* foto diperbesar, pesan, percikan */
$$('.when button').forEach(b=>b.onclick=()=>{$('#msg').textContent=b.dataset.m;boom(W/2,H*.25)});
const harian=['Aku sayang kamu. Udah, itu aja dulu.','Jangan lupa makan ya, cantik.','Kalau hari ini berat, inget ada aku.','Senyum dong. Nah, gitu.','Makasih udah jadi kamu.','Hari ini aku masih pilih kamu.','Kangen. Kamu nggak usah sok sibuk.'];
$('#daily').textContent=harian[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%harian.length];
['next','prev'].forEach(id=>$('#'+id).addEventListener('click',()=>boom(Math.random()*W,H*.2)));

/* kunci: baru terbuka 1 Januari 2027 pukul 00.00 WITA */
(()=>{
  const buka=Date.parse('2027-01-01T00:00:00+08:00');
  if(new URLSearchParams(location.search).get('intip')==='dias')return;
  let selisih=0;
  if(Date.now()>=buka+864e5)return;
  const k=document.createElement('div');k.id='kunci';
  k.style.cssText='position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;text-align:center;background:radial-gradient(circle at 50% 35%,#8d1c33,#14040a 75%);color:#f7e5bd';
  k.innerHTML='<div style="font-size:3.5rem">🔒</div><h2>Sabar ya, sayang</h2><p>Bukunya baru kebuka pas tahun baru, jam 00.00 WITA.</p><p id="sisa" style="font:400 2.4rem Gloock,serif;color:#efc066">--:--:--</p>';
  document.body.append(k);
  const isi=[$('main'),$('nav')];isi.forEach(e=>e.inert=true);busy=true;
  let t;
  function cek(){
    const s=Math.ceil((buka-Date.now()-selisih)/1000);
    if(s<=0){clearInterval(t);k.remove();isi.forEach(e=>e.inert=false);busy=false;for(let i=0;i<8;i++)setTimeout(boom,i*300);return}
    $('#sisa').textContent=[s/3600,s/60%60,s%60].map(v=>String(Math.floor(v)).padStart(2,'0')).join(':');
  }
  /* pakai jam server, supaya tidak bisa diakali dengan mengubah jam HP */
  fetch(location.pathname,{method:'HEAD',cache:'no-store'}).then(r=>{const d=Date.parse(r.headers.get('date'));if(d)selisih=d-Date.now()}).catch(()=>{});
  t=setInterval(cek,250);cek();
})();

/* halaman tambahan dari Aulia & Iyas */
(()=>{
  const gaya=document.createElement('style');
  gaya.textContent='.isi{display:flex;flex-direction:column;gap:10px}.isi input,.isi textarea{font:inherit;width:100%;padding:8px 12px;border:1px solid #b8903f;border-radius:8px;background:#fffdf8;color:#2b2140;user-select:text;-webkit-user-select:text}.in .pol.mini{width:min(62%,calc((var(--bh) - 330px)*.5625))}.in p.cerita{white-space:pre-wrap;overflow-wrap:anywhere}';
  document.head.append(gaya);
  const buat=(tag,cls,teks)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(teks)e.textContent=teks;return e};
  function sisip(isi){
    const p=buat('section','page'),d=buat('div','in');d.append(...isi);p.append(d);
    const akhir=pages[pages.length-1];$('#book').insertBefore(p,akhir);pages.splice(pages.length-1,0,p);show();
    return p;
  }
  const form=buat('form','isi');
  form.innerHTML='<h2>Tulis halamanmu</h2><input name="kode" type="password" placeholder="Kode rahasia" required><input name="judul" maxlength="60" placeholder="Judul"><textarea name="teks" rows="5" maxlength="700" placeholder="Cerita kamu..."></textarea><input name="foto" type="file" accept="image/*"><button class="btn" name="kirim">Tambah ke buku</button><button type="button" name="muat">Buka halaman tersimpan</button><p role="status"></p>';
  const el=form.elements,status=form.querySelector('[role=status]');
  try{el.kode.value=localStorage.getItem('kode')||''}catch{}
  const formPage=sisip([form]);
  async function api(body){
    const r=await fetch('/api/halaman',{method:body?'POST':'GET',headers:{'x-kode':encodeURIComponent(el.kode.value),'content-type':'application/json'},body:body&&JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||'Server belum siap');
    try{localStorage.setItem('kode',el.kode.value)}catch{}
    return d;
  }
  function tampil(h){
    const isi=[];
    if(h.judul)isi.push(buat('h2','',h.judul));
    if(h.foto){
      const b=buat('button','pol mini'),ph=buat('span','ph'),img=buat('img');
      b.type='button';img.src=h.foto;img.alt=h.judul||'Foto kita';ph.append(img);b.append(ph);isi.push(b);
    }
    if(h.teks)isi.push(buat('p','cerita',h.teks));
    const p=sisip(isi);
    /* form selalu berada setelah halaman yang sudah tersimpan */
    $('#book').insertBefore(p,formPage);pages.splice(pages.indexOf(p),1);pages.splice(pages.indexOf(formPage),0,p);show();
  }
  let sudah=false;
  async function muat(){
    if(sudah||!el.kode.value)return;sudah=true;
    try{(await api()).forEach(tampil);status.textContent=''}
    catch(e){sudah=false;status.textContent=e.message}
  }
  el.muat.onclick=muat;muat();
  const kecilkan=file=>new Promise((ok,gagal)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const s=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.82));
    };
    img.onerror=()=>gagal(new Error('Fotonya nggak kebaca, pilih yang lain'));img.src=url;
  });
  form.onsubmit=async e=>{
    e.preventDefault();el.kirim.disabled=true;status.textContent='Lagi disimpan...';
    try{
      await muat();
      const f=el.foto.files[0];
      tampil(await api({judul:el.judul.value.trim(),teks:el.teks.value.trim(),foto:f?await kecilkan(f):''}));
      el.judul.value=el.teks.value=el.foto.value='';status.textContent='Udah masuk buku. Geser balik buat lihat.';
    }catch(err){status.textContent=err.message}
    el.kirim.disabled=false;
  };
})();

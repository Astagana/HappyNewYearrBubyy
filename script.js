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

/* halaman tambahan: nulis langsung di buku & nempel foto */
(()=>{
  const gaya=document.createElement('style');
  gaya.textContent=`#book{--bh:min(740px,calc(100svh - 195px))}
.turn{flex-wrap:wrap}.turn #tambahFoto{flex-basis:100%;margin-top:8px;border:1px dashed #efc066;border-radius:30px;padding:6px}
.tulis input,.tulis textarea,.kosong input[type=text]{font:inherit;color:#2b2140;background:transparent;border:0;outline:0;width:100%;user-select:text;-webkit-user-select:text;caret-color:#9c2338}
.tulis input{font:400 1.7rem Gloock,serif;color:#9c2338;text-align:center;line-height:48px}
.tulis textarea{resize:none;line-height:32px;height:320px;max-height:calc(var(--bh) - 210px);padding:0;background:repeating-linear-gradient(transparent 0 31px,#2b214030 31px 32px);background-attachment:local}
.simpan{color:#9c2338;text-decoration:underline;font-weight:700;margin-top:10px}
.kertas{background:#fffdf8;padding:10px;box-shadow:0 12px 24px #0006;rotate:-2deg;align-self:center;width:min(70%,calc((var(--bh) - 260px)*.5625))}
.lubang{display:grid;place-items:center;aspect-ratio:9/16;background:#e8ddc4 center/cover;cursor:pointer;text-align:center;padding:8px}
.kertas input[type=text]{text-align:center;padding-top:6px}
.in .pol.mini{width:min(78%,calc((var(--bh) - 230px)*.5625))}.in p.cerita{white-space:pre-wrap;overflow-wrap:anywhere;line-height:32px}`;
  document.head.append(gaya);
  const buat=(tag,cls,teks)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(teks)e.textContent=teks;return e};
  function sisip(isi,sebelum){
    const p=buat('section','page'),d=buat('div','in');d.append(...isi);p.append(d);
    const patokan=sebelum||pages[pages.length-1];
    $('#book').insertBefore(p,patokan);pages.splice(pages.indexOf(patokan),0,p);show();return p;
  }
  const ke=p=>{cur=pages.indexOf(p);show()};
  async function api(body){
    const r=await fetch('/api/halaman',{method:body?'POST':'GET',headers:{'content-type':'application/json'},body:body&&JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||'Belum bisa nyimpen, coba lagi');
    return d;
  }

  /* halaman tulis */
  const form=buat('form','tulis');
  form.innerHTML='<input name="judul" maxlength="60" placeholder="Judulnya..." aria-label="Judul"><textarea name="teks" maxlength="700" placeholder="Tulis di sini, sayang..." aria-label="Cerita"></textarea><button class="simpan">Simpan tulisanku</button><p role="status"></p>';
  const halTulis=sisip([form]);
  let draf=null;
  function tampil(h){
    const isi=[];
    if(h.judul)isi.push(buat('h2','',h.judul));
    if(h.foto){
      const b=buat('button','pol mini'),ph=buat('span','ph'),img=buat('img');
      img.src=h.foto;img.alt=h.judul||'Foto kita';ph.append(img);b.append(ph);
      if(h.teks)b.append(buat('span','cap',h.teks));isi.push(b);
    }else if(h.teks)isi.push(buat('p','cerita',h.teks));
    return sisip(isi,draf||halTulis);
  }
  const muat=api().then(d=>d.forEach(tampil)).catch(()=>{});
  form.onsubmit=async e=>{
    e.preventDefault();
    const {judul,teks}=form.elements,status=form.querySelector('p'),tombol=form.querySelector('button');
    if(!judul.value.trim()&&!teks.value.trim())return status.textContent='Tulis dulu dong.';
    tombol.disabled=true;status.textContent='Lagi disimpan...';
    try{
      await muat;const p=tampil(await api({judul:judul.value.trim(),teks:teks.value.trim()}));
      form.reset();status.textContent='';document.activeElement.blur();ke(p);
    }catch(err){status.textContent=err.message}
    tombol.disabled=false;
  };

  /* halaman foto: polaroid kosong */
  const kecilkan=file=>new Promise((ok,gagal)=>{
    const img=new Image(),url=URL.createObjectURL(file);
    img.onload=()=>{
      const s=Math.min(1,1400/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=img.width*s;c.height=img.height*s;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url);ok(c.toDataURL('image/jpeg',.82));
    };
    img.onerror=()=>gagal(new Error('Itu bukan foto yang bisa dibaca'));img.src=url;
  });
  const plus=buat('button','','＋ Tambahin halaman foto');plus.id='tambahFoto';$('.turn').append(plus);
  plus.onclick=()=>{
    if(busy)return;
    if(draf)return ke(draf);
    const f=buat('form','kertas kosong');
    f.innerHTML='<label class="lubang">Ketuk buat<br>pilih foto<input type="file" hidden></label><input type="text" maxlength="60" placeholder="tulis keterangan..." aria-label="Keterangan foto"><button class="simpan">Tempel ke buku</button><p role="status"></p>';
    const [pilih,cap]=f.querySelectorAll('input'),lubang=f.querySelector('.lubang'),status=f.querySelector('p'),tombol=f.querySelector('button');
    let foto='';
    pilih.onchange=async()=>{
      if(!pilih.files[0])return;
      try{foto=await kecilkan(pilih.files[0]);lubang.style.backgroundImage=`url(${foto})`;lubang.firstChild.textContent='';lubang.querySelector('br')?.remove();lubang.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=''});status.textContent=''}
      catch(err){status.textContent=err.message}
    };
    f.onsubmit=async e=>{
      e.preventDefault();
      if(!foto)return status.textContent='Pilih fotonya dulu ya.';
      tombol.disabled=true;status.textContent='Lagi ditempel...';
      try{
        await muat;const data=await api({teks:cap.value.trim(),foto});
        const lama=draf;draf=null;const p=tampil(data);
        pages.splice(pages.indexOf(lama),1);lama.remove();ke(p);
      }catch(err){status.textContent=err.message;tombol.disabled=false}
    };
    draf=sisip([f],halTulis);ke(draf);
  };
})();

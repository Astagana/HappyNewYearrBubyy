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
.papan{position:relative;aspect-ratio:2/3;container-type:inline-size;flex:none;align-self:center}
.in .papan{width:min(100%,calc((var(--bh) - 120px)*.667))}
.papan .pol{position:absolute;width:auto;translate:-50% -50%;padding:3cqw 3cqw 1cqw;margin:0}
.papan canvas,.papan img{display:block;width:100%;aspect-ratio:9/16;object-fit:cover;background:#e8ddc4}
.papan .cap{font-size:3.4cqw;min-height:5.5cqw;padding-top:1cqw;overflow:hidden;white-space:nowrap;background:#fffdf8cc}
.m-hati{background:#ffd9df radial-gradient(#d6405f 18%,#0000 20%) 0 0/12px 12px!important}
.m-bintang{background:#17224a radial-gradient(#efc066 14%,#0000 17%) 0 0/11px 11px!important}
.m-garis{background:repeating-linear-gradient(45deg,#9c2338 0 6px,#fdf3df 6px 12px)!important}
.m-kotak{background:repeating-linear-gradient(0deg,#5b8fb955 0 7px,#0000 7px 14px),repeating-linear-gradient(90deg,#5b8fb955 0 7px,#fff 7px 14px)!important}
.m-bunga{background:radial-gradient(circle,#efc066 0 12%,#fff 14% 34%,#0000 36%) 0 0/18px 18px #9bbf8a!important}
#editor{position:fixed;inset:0;z-index:30;background:#0e1533f5;display:flex;flex-direction:column;align-items:center;gap:7px;padding:8px;overflow:auto}
#editor .papan{width:min(92vw,calc((100svh - 310px)*.667));background:#f5e9ca;border-radius:8px;touch-action:none;user-select:none;-webkit-user-select:none}
#editor .papan .pol{border:0;border-radius:2px;padding:3cqw 3cqw 1cqw}
#editor .pilihan{outline:2px dashed #9c2338;outline-offset:3px;z-index:2}
#editor .baris{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;flex:none}
#editor button{border:1px solid #efc066;border-radius:20px;padding:0 11px;color:#f7eed9}
#editor button.aktif{background:#efc066;color:#2b2140}
#editor input[type=text]{font:inherit;padding:2px 10px;border-radius:8px;border:0;width:min(80vw,300px);user-select:text;-webkit-user-select:text}
#zoom .pol{position:relative!important;left:auto!important;top:auto!important;translate:none!important;width:min(88vw,calc((100svh - 140px)*.5625))!important}
#zoom img{display:block;width:100%}#zoom .cap{display:block}
.hapus{color:#9c2338;font-size:.8rem;text-decoration:underline;margin-top:6px;flex:none}
.in .pol.mini{width:min(78%,calc((var(--bh) - 230px)*.5625))}.in p.cerita{white-space:pre-wrap;overflow-wrap:anywhere;line-height:32px}`;
  document.head.append(gaya);
  const buat=(tag,cls,teks)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(teks)e.textContent=teks;return e};
  function sisip(isi,sebelum){
    const p=buat('section','page'),d=buat('div','in');d.append(...isi);p.append(d);
    const patokan=sebelum||pages[pages.length-1];
    $('#book').insertBefore(p,patokan);pages.splice(pages.indexOf(patokan),0,p);show();return p;
  }
  const ke=p=>{cur=pages.indexOf(p);show()};
  async function api(body,method){
    const r=await fetch('/api/halaman',{method:method||(body?'POST':'GET'),headers:{'content-type':'application/json'},body:body&&JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error(d.error||'Belum bisa nyimpen, coba lagi');
    return d;
  }

  /* halaman tulis */
  const form=buat('form','tulis');
  form.innerHTML='<input name="judul" maxlength="60" placeholder="Judulnya..." aria-label="Judul"><textarea name="teks" maxlength="700" placeholder="Tulis di sini, sayang..." aria-label="Cerita"></textarea><button class="simpan">Simpan tulisanku</button><p role="status"></p>';
  const halTulis=sisip([form]);
  let draf=null;
  function polEl(d,isi){
    const b=buat('button','pol m-'+(d.motif||'polos'));b.type='button';
    b.style.cssText=`left:${d.x}%;top:${d.y}%;width:${d.w}%;rotate:${d.r}deg`;
    b.append(isi,buat('span','cap',d.cap));return b;
  }
  function tampil(h){
    const isi=[];let p;
    if(h.judul)isi.push(buat('h2','',h.judul));
    const daftar=h.polaroid?.length?h.polaroid:h.foto?[{foto:h.foto,cap:h.teks,x:50,y:50,w:60,r:-2}]:[];
    if(daftar.length){
      const papan=buat('div','papan');
      daftar.forEach(d=>{const img=buat('img');img.src=d.foto;img.alt=d.cap||'Foto kita';papan.append(polEl(d,img))});
      isi.push(papan);
    }else if(h.teks)isi.push(buat('p','cerita',h.teks));
    const hapus=buat('button','hapus','Hapus halaman ini');
    hapus.onclick=async()=>{
      if(!confirm('Yakin mau hapus halaman ini? Nggak bisa dibalikin.'))return;
      hapus.disabled=true;
      try{await api({id:h.id},'DELETE');const i=pages.indexOf(p);pages.splice(i,1);p.remove();cur=Math.max(0,i-1);show()}
      catch(err){hapus.disabled=false;alert(err.message)}
    };
    isi.push(hapus);return p=sisip(isi,halTulis);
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

  /* editor halaman foto */
  const plus=buat('button','','＋ Tambahin halaman foto');plus.id='tambahFoto';$('.turn').append(plus);
  const ed=buat('div');ed.id='editor';ed.hidden=true;
  const motif=['polos','hati','bintang','garis','kotak','bunga'];
  ed.innerHTML=`<div class="baris">Jumlah ${[1,2,3,4,5,6].map(n=>`<button data-n="${n}">${n}</button>`).join('')}</div>
<div class="papan"></div>
<div class="baris"><button data-mode="pol">Geser polaroid</button><button data-mode="foto">Geser foto</button><button id="ganti">Pilih foto</button></div>
<div class="baris">Zoom <input id="zum" type="range" min="1" max="3" step=".05" aria-label="Zoom foto"><button id="miring">Miringin</button></div>
<div class="baris">${motif.map(m=>`<button data-motif="${m}">${m}</button>`).join('')}</div>
<input type="text" id="ket" maxlength="40" placeholder="Keterangan polaroid ini">
<div class="baris"><button id="batal">Batal</button><button id="tempel" class="aktif">Simpan halaman</button></div>
<div id="info" role="status"></div><input id="berkas" type="file" hidden>`;
  document.body.append(ed);
  const q=s=>ed.querySelector(s),papan=q('.papan');
  let data=[],pilih=0,mode='pol';
  const baru=()=>({img:null,z:1,px:0,py:0,cap:'',motif:'polos',r:0});
  const tata={1:[62,[[50,50]]],2:[46,[[26,50],[74,50]]],3:[42,[[27,27],[73,27],[50,72]]],4:[40,[[27,27],[73,27],[27,73],[73,73]]],5:[31,[[18,28],[50,28],[82,28],[33,72],[67,72]]],6:[31,[[18,28],[50,28],[82,28],[18,72],[50,72],[82,72]]]};
  function gambar(d){
    const g=d.c.getContext('2d');g.fillStyle='#e8ddc4';g.fillRect(0,0,540,960);
    if(!d.img){g.fillStyle='#7a6a55';g.font='90px sans-serif';g.textAlign='center';g.fillText('＋',270,500);return}
    const s=Math.max(540/d.img.width,960/d.img.height)*d.z,w=d.img.width*s,h=d.img.height*s;
    const bx=(w-540)/2,by=(h-960)/2;
    d.px=Math.max(-bx,Math.min(bx,d.px));d.py=Math.max(-by,Math.min(by,d.py));
    g.drawImage(d.img,d.px-bx,d.py-by,w,h);
  }
  function segar(){
    const d=data[pilih];
    data.forEach((p,i)=>{p.el.className=`pol m-${p.motif}${i===pilih?' pilihan':''}`;Object.assign(p.el.style,{left:p.x+'%',top:p.y+'%',rotate:p.r+'deg'});p.el.lastChild.textContent=p.cap});
    ed.querySelectorAll('[data-n]').forEach(b=>b.classList.toggle('aktif',+b.dataset.n===data.length));
    ed.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('aktif',b.dataset.mode===mode));
    ed.querySelectorAll('[data-motif]').forEach(b=>b.classList.toggle('aktif',b.dataset.motif===d.motif));
    q('#zum').value=d.z;q('#ket').value=d.cap;
  }
  function susun(n){
    const [w,pos]=tata[n];
    data=Array.from({length:n},(_,i)=>({...(data[i]||baru()),x:pos[i][0],y:pos[i][1],w,r:i%2?3:-3}));
    pilih=Math.min(pilih,n-1);papan.innerHTML='';
    data.forEach((d,i)=>{
      d.c=buat('canvas');d.c.width=540;d.c.height=960;d.el=polEl(d,d.c);papan.append(d.el);gambar(d);
      let awal=null,gerak=0;
      d.el.onpointerdown=e=>{pilih=i;awal=[e.clientX,e.clientY];gerak=0;d.el.setPointerCapture(e.pointerId);segar()};
      d.el.onpointermove=e=>{
        if(!awal)return;
        const dx=e.clientX-awal[0],dy=e.clientY-awal[1];awal=[e.clientX,e.clientY];gerak+=Math.abs(dx)+Math.abs(dy);
        if(mode==='foto'&&d.img){const k=540/d.c.clientWidth;d.px+=dx*k;d.py+=dy*k;gambar(d)}
        else{d.x=Math.max(5,Math.min(95,d.x+dx/papan.clientWidth*100));d.y=Math.max(8,Math.min(92,d.y+dy/papan.clientHeight*100));segar()}
      };
      d.el.onpointerup=()=>{awal=null;if(!d.img&&gerak<8)q('#berkas').click()};
      d.el.onpointercancel=()=>awal=null;
    });
    segar();
  }
  plus.onclick=()=>{if(busy)return;ed.hidden=false;if(!data.length)susun(1)};
  ed.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>susun(+b.dataset.n));
  ed.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;segar()});
  ed.querySelectorAll('[data-motif]').forEach(b=>b.onclick=()=>{data[pilih].motif=b.dataset.motif;segar()});
  q('#ganti').onclick=()=>q('#berkas').click();
  q('#zum').oninput=e=>{data[pilih].z=+e.target.value;gambar(data[pilih])};
  q('#miring').onclick=()=>{const d=data[pilih];d.r=d.r>=9?-9:d.r+3;segar()};
  q('#ket').oninput=e=>{data[pilih].cap=e.target.value;data[pilih].el.lastChild.textContent=e.target.value};
  q('#berkas').onchange=e=>{
    const f=e.target.files[0],d=data[pilih];e.target.value='';if(!f)return;
    const img=new Image(),url=URL.createObjectURL(f);
    img.onload=()=>{Object.assign(d,{img,z:1,px:0,py:0});gambar(d);mode='foto';q('#info').textContent='';segar();URL.revokeObjectURL(url)};
    img.onerror=()=>q('#info').textContent='Itu bukan foto yang bisa dibaca';img.src=url;
  };
  const tutup=()=>{ed.hidden=true;data=[];pilih=0;mode='pol';q('#info').textContent=''};
  q('#batal').onclick=tutup;
  q('#tempel').onclick=async()=>{
    if(data.some(d=>!d.img))return q('#info').textContent='Masih ada polaroid kosong.';
    q('#tempel').disabled=true;q('#info').textContent='Lagi disimpan...';
    try{
      await muat;
      const hasil=await api({polaroid:data.map(d=>({foto:d.c.toDataURL('image/jpeg',.82),cap:d.cap,motif:d.motif,x:d.x,y:d.y,w:d.w,r:d.r}))});
      const p=tampil(hasil);tutup();cur=pages.indexOf(p);show();
    }catch(err){q('#info').textContent=err.message}
    q('#tempel').disabled=false;
  };
})();

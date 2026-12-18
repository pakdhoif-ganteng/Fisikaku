const F={konstanta:['Konstanta',['Nama','Nilai','Satuan']],_tes:['Tes',['Judul','Bab','DurasiMenit','KKM','BatasPercobaan','Aktif']],soal:['Soal',['TesID','Teks','Opsi','Kunci','Bobot']],video:['Video',['Jenjang','Bab','Episode','Judul','URL']],dokumen:['Dokumen',['Bab','Jenis','Judul','FileID']],murid:['Murid',['Nama','Username','Sekolah','Kelas','Paket','WAMurid','WAOrtu','EmailOrtu']],jadwal:['Jadwal',['MuridID','Hari','Jam','LokasiID']],lokasi:['Lokasi',['Nama','Latitude','Longitude','RadiusMeter']],_peng:['Pengumuman',['Judul','Isi']],absensi:['Absensi',['MuridID','Tanggal','Status','Jurnal']],rapor:['Catatan_Rapor',['MuridID','Periode','Catatan']],tagihan:['Tagihan',['MuridID','Jenis','Periode','Jumlah','JatuhTempo','Status']]};
const ID={Konstanta:'KonstantaID',Lokasi:'LokasiID',Tes:'TesID',Soal:'SoalID',Video:'VideoID',Dokumen:'DokumenID',Murid:'MuridID',Jadwal:'JadwalID',Pengumuman:'Tanggal',Absensi:'AbsenID',Catatan_Rapor:'CatatanID',Tagihan:'TagihanID'};
const LABEL={LokasiID:'Lokasi les',RadiusMeter:'Radius (meter, bawaan 100)',TesID:'Tes',Teks:'Pertanyaan',Opsi:'Opsi (satu per baris)',DurasiMenit:'Durasi (menit)',BatasPercobaan:'Batas percobaan',URL:'Link YouTube',FileID:'Link Google Drive',MuridID:'Murid',Paket:'Paket (jumlah sesi)',JatuhTempo:'Jatuh tempo',Jumlah:'Jumlah (Rp)',Jenis:'Jenis (mis. Bulanan)'};
let C=(()=>{try{const c=JSON.parse(localStorage.getItem('db'));return c&&c.t===sessionStorage.getItem('token')?c:{}}catch(e){return{}}})(),pesan='',sinkAt=0,sinkP=null;
const simpanC=()=>{try{localStorage.setItem('db',JSON.stringify(C))}catch(e){}};
function sinkron(paksa){
 if(sinkP)return sinkP;
 if(!paksa&&Date.now()-sinkAt<15000)return Promise.resolve(false);
 sinkAt=Date.now();
 const t=sessionStorage.getItem('token');
 return sinkP=panggil('semua').then(d=>{
  if(C.t!==t)C={t};
  const baru=Object.keys(d).some(s=>JSON.stringify(C[s])!==JSON.stringify(d[s]));
  Object.assign(C,d);simpanC();return baru;
 }).finally(()=>{sinkP=null});
}
addEventListener('hashchange',()=>pesan='');
async function panggil(a,p){const r=await api(a,p);if(!r.ok){if(r.keluar)keluar();throw Error(r.pesan)}return r.data}
async function halaman(id,el){
 if(id==='pengaturan'){el.innerHTML='<div></div><div style="margin-top:32px"></div><div style="margin-top:32px"></div>';formSosmed(el.children[1]);halaman('lokasi',el.children[0]);return halaman('_peng',el.children[2])}
 if(id==='tes'){if(data.peran==='murid')return ujian(el);el.innerHTML='<div></div><div style="margin-top:32px"></div>';halaman('_tes',el.children[0]);return halaman('soal',el.children[1])}
 if(!F[id])return;
 const t=sessionStorage.getItem('token');if(C.t!==t)C={t};
 const [sheet,kolom]=F[id],guru=data.peran==='guru';
 const perlu=[sheet];
 if(guru&&kolom.includes('MuridID'))perlu.push('Murid');
 if(id==='rapor')perlu.push('Absensi');
 if(id==='soal')perlu.push('Tes');
 if(id==='jadwal')perlu.push('Lokasi');
 const gambar=()=>{
  if(!el.isConnected)return;
  const murid=r=>(C.Murid||[]).find(m=>m.MuridID===r.MuridID);
  const nama=r=>murid(r)?.Nama||'';
  const rp=n=>'Rp '+Number(n).toLocaleString('id-ID');
  const hariIni=new Date().toLocaleDateString('sv');
  const status=r=>r.Status!=='Lunas'&&r.JatuhTempo<hariIni?'Terlambat':r.Status;
  const judul=r=>({Jadwal:`${nama(r)} · ${r.Hari} ${r.Jam}`,Absensi:`${r.Tanggal} · ${r.Status} ${nama(r)}`,Catatan_Rapor:`${r.Periode} ${nama(r)}`,Tagihan:`${r.Periode} · ${rp(r.Jumlah)} ${nama(r)}`})[sheet]||r.Nama||r.Judul||r.Teks;
  const info=r=>({Konstanta:[r.Nilai+' '+(r.Satuan||'')],Lokasi:[r.Latitude+', '+r.Longitude,'radius '+r.RadiusMeter+' m'],Tes:[r.Bab,r.DurasiMenit+' menit','KKM '+r.KKM,'Aktif: '+r.Aktif],Soal:[(C.Tes||[]).find(t=>t.TesID===r.TesID)?.Judul,'Kunci '+r.Kunci],Video:[r.Jenjang,r.Bab,'Ep. '+r.Episode],Dokumen:[r.Bab,r.Jenis],Murid:[r.Sekolah,r.Kelas],Pengumuman:[r.Isi],Jadwal:[(C.Lokasi||[]).find(l=>l.LokasiID===r.LokasiID)?.Nama],Absensi:[r.Jurnal],Catatan_Rapor:[r.Catatan],Tagihan:[r.Jenis,status(r),'jatuh tempo '+r.JatuhTempo]})[sheet].filter(Boolean).join(' · ');
  const rows=[...C[sheet]].sort((a,b)=>(info(a)+judul(a)).localeCompare(info(b)+judul(b),'id',{numeric:true}));
  if(['Absensi','Catatan_Rapor','Tagihan'].includes(sheet))rows.sort((a,b)=>String(b.Tanggal||b.Periode).localeCompare(a.Tanggal||a.Periode));
  const pilih=(k,o)=>`<select name="${k}" required style="min-height:44px"><option value="">Pilih ${LABEL[k]||k}</option>${o.map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</select>`;
  const daftar=s=>s.split(',').map(x=>[x,x]);
  const isian=k=>{
   if(k==='LokasiID')return pilih(k,C.Lokasi.map(x=>[x.LokasiID,x.Nama]));
   if(k==='TesID')return pilih(k,C.Tes.map(x=>[x.TesID,x.Judul]));
   if(k==='Aktif')return pilih(k,daftar('Ya,Tidak'));
   if(k==='Kunci')return pilih(k,daftar('A,B,C,D,E'));
   if(k==='Teks'||k==='Opsi')return `<label><small>${LABEL[k]}</small><br><textarea name="${k}" rows="4" required style="width:100%;font:inherit"></textarea></label>`;
   if(k==='MuridID')return pilih(k,[...(sheet==='Tagihan'?[['*','Semua murid aktif']]:[]),...C.Murid.map(m=>[m.MuridID,m.Nama])]);
   if(k==='Hari')return pilih(k,daftar('Senin,Selasa,Rabu,Kamis,Jumat,Sabtu,Minggu'));
   if(k==='Status')return pilih(k,daftar(sheet==='Tagihan'?'Belum Bayar,Lunas':'Hadir,Izin,Sakit,Alpha'));
   const tipe={Jam:'time',Tanggal:'date',JatuhTempo:'date',Periode:'month',Jumlah:'number'}[k]||'text';
   const wajib=!['Jenjang','Bab','Episode','Sekolah','Kelas','Paket','WAMurid','WAOrtu','EmailOrtu','Isi','Jurnal','RadiusMeter','Satuan'].includes(k)&&!(sheet==='Dokumen'&&k==='Jenis');
   return `<label><small>${LABEL[k]||k}</small><br><input name="${k}" type="${tipe}" style="width:100%" ${wajib?'required':''}></label>`;
  };
  const rekap=id!=='rapor'?'':[...new Set(C.Absensi.map(a=>a.MuridID))].map(m=>`<p><b>${esc(nama({MuridID:m})||'Kehadiran')}</b>: ${['Hadir','Izin','Sakit','Alpha'].map(s=>s+' '+C.Absensi.filter(a=>a.MuridID===m&&a.Status===s).length).join(' · ')}</p>`).join('');
  const wa=r=>{const no=(murid(r)?.WAOrtu||'').replace(/\D/g,'').replace(/^0/,'62');return no&&r.Status!=='Lunas'?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${no}?text=${encodeURIComponent(`Yth. orang tua ${nama(r)}, tagihan les periode ${r.Periode} sebesar ${rp(r.Jumlah)} jatuh tempo ${r.JatuhTempo}. Terima kasih.`)}">Ingatkan via WA</a> `:''};
  const kartu=['Video','Dokumen'].includes(sheet);
  const yt=u=>(String(u).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)||[])[1]||'';
  const gid=u=>{const m=String(u).match(/\/d\/([\w-]+)|[?&]id=([\w-]+)/);return m?(m[1]||m[2]):''};
  const gambarKartu=r=>{
   const l=r.URL||r.FileID||'',v=yt(l),d=gid(l),s=v?`https://img.youtube.com/vi/${v}/mqdefault.jpg`:d?`https://drive.google.com/thumbnail?id=${d}&sz=w400`:'';
   return `<div ${v?`data-p="${v}"`:''} style="position:relative;aspect-ratio:16/9;background:#e9e0ff;border-radius:12px;overflow:hidden;display:grid;place-items:center;font-size:40px;margin-bottom:8px;${v?'cursor:pointer':''}">${sheet==='Video'?'🎬':'📄'}${s?`<img src="${s}" alt="" loading="lazy" referrerpolicy="no-referrer" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onerror="this.remove()">`:''}${v?'<span style="position:absolute;font-size:44px;text-shadow:0 2px 8px #0008">▶️</span>':''}</div>`;
  };
  el.innerHTML=`<h2>${({rapor:'Rapor',lokasi:'Lokasi Absensi'})[id]||sheet}</h2>${pesan?`<p class="kartu" style="white-space:pre-line">${esc(pesan)}</p>`:''}${data.peran==='murid'&&id==='absensi'?'<div class="kartu"><button id="cek">📍 Check-in sekarang</button><p id="cekp" class="err"></p></div>':''}<div class="${guru?'dua':''}">${guru?`<form class="fm">${kolom.map(isian).join('')}${sheet==='Lokasi'?'<button type="button" id="gps">📍 Pakai lokasi saya</button> ':''}<button>Simpan</button><p class="err"></p></form>`:''}<div>${rekap}<div class="daftar">${rows.map(r=>{const l=r.URL||r.FileID||'',k=esc(r[ID[sheet]]);return `<div class="item">${kartu?gambarKartu(r):''}<b>${esc(judul(r))}</b><br><small>${esc(info(r))}</small><br>${l.startsWith('https://')?`<a class="btn" href="${esc(l)}" target="_blank" rel="noopener">Buka</a> `:''}${guru?`${sheet==='Tagihan'?wa(r):''}<button data-u="${k}">Ubah</button> ${sheet==='Tagihan'&&r.Status==='Lunas'?'':`<button data-h="${k}" style="background:#b00020">Hapus</button>`}`:''}</div>`}).join('')||'<p>Belum ada data.</p>'}</div></div></div>`;
  const posisi=ok=>new Promise((res,rej)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(res,()=>rej(Error('Izin lokasi ditolak atau GPS tidak aktif.')),{enableHighAccuracy:true,timeout:20000,maximumAge:0}):rej(Error('Perangkat tidak mendukung lokasi.')));
  el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{b.onclick=null;b.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.p}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`});
  const cek=el.querySelector('#cek');
  if(cek)cek.onclick=async()=>{
   const p=el.querySelector('#cekp');cek.disabled=true;p.textContent='Mencari lokasi…';
   try{const g=(await posisi()).coords;const r=await panggil('checkin',{lat:g.latitude,lng:g.longitude,akurasi:g.accuracy});pesan='Check-in berhasil ('+r.jarak+' m dari lokasi).';await sinkron(true);gambar()}
   catch(e){p.textContent=e.message;cek.disabled=false}
  };
  const f=el.querySelector('form');if(!f)return;
  if(sheet==='Lokasi')f.Latitude.oninput=()=>{const m=f.Latitude.value.match(/(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)/);if(m){f.Latitude.value=m[1];f.Longitude.value=m[2]}};
  const gps=el.querySelector('#gps');
  if(gps)gps.onclick=async()=>{try{const g=(await posisi()).coords;f.Latitude.value=g.latitude.toFixed(6);f.Longitude.value=g.longitude.toFixed(6)}catch(e){f.querySelector('.err').textContent=e.message}};
  const kirim=async(a,p)=>{
   const lama=C[sheet],b=f.querySelector('button:not([type])');
   if(a==='hapus'){C[sheet]=lama.filter(r=>r[ID[sheet]]!==p.id);gambar()}
   else{b.disabled=true;b.textContent='Menyimpan…'}
   try{
    const r=await panggil(a,{sheet,...p});
    C[sheet]=r.rows;simpanC();
    pesan=r.akun?'Catat sekarang, PIN hanya tampil sekali:\n'+r.akun:r.info||(a==='hapus'?'Terhapus.':'Tersimpan.');
    sheet==='Tes'?render():gambar();
   }catch(e){
    C[sheet]=lama;
    if(a==='hapus'){gambar();const x=el.querySelector('.err');if(x)x.textContent=e.message}
    else{f.querySelector('.err').textContent=e.message;b.disabled=false;b.textContent='Simpan'}
   }
  };
  f.onsubmit=e=>{e.preventDefault();kirim('simpan',{id:f.dataset.id,data:Object.fromEntries(new FormData(f))})};
  el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{
   const r=rows.find(x=>x[ID[sheet]]===b.dataset.u);f.dataset.id=r[ID[sheet]];
   kolom.forEach(k=>{const i=f.elements[k];if(k==='Username'){i.disabled=true;i.required=false}else i.value=r[k]||''});
   f.scrollIntoView();
  });
  el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{if(confirm('Hapus data ini?'))kirim('hapus',{id:b.dataset.h})});
 };
 const ada=perlu.every(s=>C[s]);
 if(ada)gambar();else el.innerHTML='<p>Memuat…</p>';
 try{const baru=await sinkron(!ada);if((baru||!ada)&&el.isConnected&&!sibuk())gambar()}catch(e){if(!ada)el.innerHTML=`<p class="err">${esc(e.message)}</p>`}
}
let jam;
async function ujian(el){
 clearInterval(jam);
 let mulai=false;
 const gagal=e=>el.innerHTML=`<p class="err">${esc(e.message)}</p>`;
 const tampil=d=>{
  el.innerHTML='<h2>Tes</h2>'+(d.map(t=>`<div style="padding:12px 0;border-bottom:1px solid #eee"><b>${esc(t.Judul)}</b><br><small>${t.DurasiMenit} menit · KKM ${esc(t.KKM)} · Nilai terbaik ${t.nilai??'-'}</small><br>${t.berjalan||t.sisa>0?`<button data-t="${esc(t.TesID)}">${t.berjalan?'Lanjutkan':'Kerjakan'}</button>`:''}</div>`).join('')||'<p>Belum ada tes.</p>');
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=async()=>{
   if(!confirm('Mulai tes sekarang? Waktu langsung berjalan.'))return;
   mulai=true;b.disabled=true;b.textContent='Menyiapkan…';
   try{kerjakan(el,await panggil('tes_mulai',{id:b.dataset.t}))}catch(e){mulai=false;gagal(e)}
  });
 };
 if(C.td)tampil(C.td);else el.innerHTML='<p>Memuat…</p>';
 try{
  const d=await panggil('tes_daftar'),baru=JSON.stringify(d)!==JSON.stringify(C.td);
  C.td=d;simpanC();
  if(baru&&!mulai&&el.isConnected&&!sibuk())tampil(d);
 }catch(e){if(!C.td)gagal(e)}
}
function kerjakan(el,d){
 const k='tes_'+d.hasil,akhir=Date.now()+d.sisaMs;
 let j={},pindah=0,sedang=false;
 try{j=JSON.parse(localStorage.getItem(k))||{}}catch(e){}
 el.innerHTML=`<h2>${esc(d.judul)}</h2><p><b id="waktu"></b></p><form style="margin:0;max-width:700px;text-align:left">${d.soal.map((s,n)=>`<fieldset style="border:0;padding:8px 0"><p style="white-space:pre-line">${n+1}. ${esc(s.Teks)}</p>${s.Opsi.map((o,i)=>`<label style="display:block;padding:10px 0"><input type="radio" style="min-height:0" name="${esc(s.SoalID)}" value="${'ABCDE'[i]}" ${j[s.SoalID]==='ABCDE'[i]?'checked':''}> ${esc(o)}</label>`).join('')}</fieldset>`).join('')}<button>Kirim jawaban</button><p class="err"></p></form>`;
 const f=el.querySelector('form');
 const lihat=()=>{if(document.hidden&&f.isConnected){pindah++;f.querySelector('.err').textContent='Peringatan: Anda berpindah tab. Ini dicatat.'}};
 document.addEventListener('visibilitychange',lihat);
 const kirim=async()=>{
  if(sedang)return;sedang=true;
  try{
   const r=await panggil('tes_kirim',{id:d.id,jawaban:j,pindah});
   clearInterval(jam);document.removeEventListener('visibilitychange',lihat);
   try{localStorage.removeItem(k)}catch(e){}
   el.innerHTML=`<h2>Nilai Anda: ${r.nilai}</h2><p>KKM ${esc(r.kkm)}</p>`;
  }catch(e){sedang=false;f.querySelector('.err').textContent=e.message}
 };
 f.onchange=e=>{j[e.target.name]=e.target.value;try{localStorage.setItem(k,JSON.stringify(j))}catch(x){}};
 f.onsubmit=e=>{e.preventDefault();if(confirm('Kirim jawaban sekarang?'))kirim()};
 jam=setInterval(()=>{
  if(!f.isConnected){clearInterval(jam);document.removeEventListener('visibilitychange',lihat);return}
  const s=Math.max(0,Math.round((akhir-Date.now())/1000));
  el.querySelector('#waktu').textContent=`Sisa waktu ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
  if(!s){clearInterval(jam);kirim()}
 },1000);
}
function formSosmed(el){
 const s=data.sosmed||{},nama={facebook:'Facebook',youtube:'YouTube',tiktok:'TikTok',instagram:'Instagram'};
 el.innerHTML=`<h2>Link Media Sosial</h2><form class="fm" style="max-width:520px">${Object.keys(nama).map(k=>`<label><small>${nama[k]}</small><br><input name="${k}" type="url" placeholder="https://" value="${esc(s[k]||'')}"></label>`).join('')}<small>Kosongkan kolom untuk menonaktifkan ikon di footer.</small><button>Simpan</button><p class="err"></p></form>`;
 const f=el.querySelector('form');
 f.onsubmit=async e=>{
  e.preventDefault();f.querySelector('button').disabled=true;
  try{data.sosmed=await panggil('sosmed',Object.fromEntries(new FormData(f)));sessionStorage.setItem('data',JSON.stringify(data));pesan='Link sosmed tersimpan.';render()}
  catch(x){f.querySelector('.err').textContent=x.message;f.querySelector('button').disabled=false}
 };
}

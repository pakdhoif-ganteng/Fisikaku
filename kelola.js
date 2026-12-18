const F={video:['Video',['Jenjang','Bab','Episode','Judul','URL']],dokumen:['Dokumen',['Bab','Jenis','Judul','FileID']],murid:['Murid',['Nama','Username','Sekolah','Kelas','Paket','WAMurid','WAOrtu','EmailOrtu']],jadwal:['Jadwal',['MuridID','Hari','Jam']],pengaturan:['Pengumuman',['Judul','Isi']]};
const LABEL={URL:'Link YouTube',FileID:'Link Google Drive',MuridID:'Murid',Paket:'Paket (jumlah sesi)'};
let C={},pesan='';
addEventListener('hashchange',()=>pesan='');
async function panggil(a,p){const r=await api(a,p);if(!r.ok){if(r.keluar)keluar();throw Error(r.pesan)}return r.data}
async function halaman(id,el){
 if(!F[id])return;
 const t=sessionStorage.getItem('token');if(C.t!==t)C={t};
 const [sheet,kolom]=F[id],guru=data.peran==='guru',perlu=id==='jadwal'?['Jadwal','Murid']:[sheet];
 const muat=async()=>{
  const h=await Promise.all(perlu.map(s=>panggil('list',{sheet:s})));
  const baru=perlu.some((s,i)=>JSON.stringify(C[s])!==JSON.stringify(h[i]));
  perlu.forEach((s,i)=>C[s]=h[i]);return baru;
 };
 const gambar=()=>{
  if(!el.isConnected)return;
  const nama=r=>(C.Murid||[]).find(m=>m.MuridID===r.MuridID)?.Nama||'?';
  const judul=r=>sheet==='Jadwal'?`${nama(r)} · ${r.Hari} ${r.Jam}`:r.Nama||r.Judul;
  const info=r=>({Video:[r.Jenjang,r.Bab,'Ep. '+r.Episode],Dokumen:[r.Bab,r.Jenis],Murid:[r.Sekolah,r.Kelas],Pengumuman:[r.Isi],Jadwal:[]})[sheet].filter(Boolean).join(' · ');
  const rows=[...C[sheet]].sort((a,b)=>(info(a)+judul(a)).localeCompare(info(b)+judul(b),'id',{numeric:true}));
  const pilih=(k,o)=>`<select name="${k}" required style="min-height:44px"><option value="">Pilih ${LABEL[k]||k}</option>${o.map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</select>`;
  const isian=k=>k==='MuridID'?pilih(k,C.Murid.map(m=>[m.MuridID,m.Nama])):k==='Hari'?pilih(k,'Senin Selasa Rabu Kamis Jumat Sabtu Minggu'.split(' ').map(h=>[h,h])):`<input name="${k}" type="${k==='Jam'?'time':'text'}" placeholder="${LABEL[k]||k}" ${['Nama','Username','Judul','URL','FileID','Jam'].includes(k)?'required':''}>`;
  el.innerHTML=`<h2>${sheet}</h2>${pesan?`<p class="kartu" style="white-space:pre-line">${esc(pesan)}</p>`:''}${guru?`<form style="margin:12px 0;max-width:520px">${kolom.map(isian).join('')}<button>Simpan</button><p class="err"></p></form>`:''}${rows.map(r=>{const l=r.URL||r.FileID||'';return `<div style="padding:12px 0;border-bottom:1px solid #eee"><b>${esc(judul(r))}</b><br><small>${esc(info(r))}</small><br>${l.startsWith('https://')?`<a class="btn" href="${esc(l)}" target="_blank" rel="noopener">Buka</a> `:''}${guru?`<button data-u="${esc(r[sheet==='Pengumuman'?'Tanggal':sheet+'ID'])}">Ubah</button> <button data-h="${esc(r[sheet==='Pengumuman'?'Tanggal':sheet+'ID'])}" style="background:#b00020">Hapus</button>`:''}</div>`}).join('')||'<p>Belum ada data.</p>'}`;
  const f=el.querySelector('form');if(!f)return;
  const kunci=sheet==='Pengumuman'?'Tanggal':sheet+'ID';
  const kirim=async(a,p)=>{
   f.querySelector('button').disabled=true;
   try{const r=await panggil(a,{sheet,...p});pesan=r.akun?'Catat sekarang, PIN hanya tampil sekali:\n'+r.akun:'Tersimpan.';await muat();gambar()}
   catch(e){f.querySelector('.err').textContent=e.message;f.querySelector('button').disabled=false}
  };
  f.onsubmit=e=>{e.preventDefault();kirim('simpan',{id:f.dataset.id,data:Object.fromEntries(new FormData(f))})};
  el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{
   const r=rows.find(x=>x[kunci]===b.dataset.u);f.dataset.id=r[kunci];
   kolom.forEach(k=>{if(k==='Username'){f[k].disabled=true;f[k].required=false}else f.elements[k].value=r[k]||''});
   f.scrollIntoView();
  });
  el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{if(confirm('Hapus data ini?'))kirim('hapus',{id:b.dataset.h})});
 };
 const ada=perlu.every(s=>C[s]);
 if(ada)gambar();else el.innerHTML='<p>Memuat…</p>';
 try{if(await muat()||!ada)gambar()}catch(e){el.innerHTML=`<p class="err">${esc(e.message)}</p>`}
}

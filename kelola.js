const F={video:['Video',['Jenjang','Bab','Episode','Judul','URL']],dokumen:['Dokumen',['Bab','Jenis','Judul','FileID']],murid:['Murid',['Nama','Username','Sekolah','Kelas','Paket','WAMurid','WAOrtu','EmailOrtu']],jadwal:['Jadwal',['MuridID','Hari','Jam']],pengaturan:['Pengumuman',['Judul','Isi']],absensi:['Absensi',['MuridID','Tanggal','Status','Jurnal']],rapor:['Catatan_Rapor',['MuridID','Periode','Catatan']],tagihan:['Tagihan',['MuridID','Jenis','Periode','Jumlah','JatuhTempo','Status']]};
const ID={Video:'VideoID',Dokumen:'DokumenID',Murid:'MuridID',Jadwal:'JadwalID',Pengumuman:'Tanggal',Absensi:'AbsenID',Catatan_Rapor:'CatatanID',Tagihan:'TagihanID'};
const LABEL={URL:'Link YouTube',FileID:'Link Google Drive',MuridID:'Murid',Paket:'Paket (jumlah sesi)',JatuhTempo:'Jatuh tempo',Jumlah:'Jumlah (Rp)',Jenis:'Jenis (mis. Bulanan)'};
let C={},pesan='';
addEventListener('hashchange',()=>pesan='');
async function panggil(a,p){const r=await api(a,p);if(!r.ok){if(r.keluar)keluar();throw Error(r.pesan)}return r.data}
async function halaman(id,el){
 if(!F[id])return;
 const t=sessionStorage.getItem('token');if(C.t!==t)C={t};
 const [sheet,kolom]=F[id],guru=data.peran==='guru';
 const perlu=[sheet];
 if(guru&&kolom.includes('MuridID'))perlu.push('Murid');
 if(id==='rapor')perlu.push('Absensi');
 const muat=async()=>{
  const h=await Promise.all(perlu.map(s=>panggil('list',{sheet:s})));
  const baru=perlu.some((s,i)=>JSON.stringify(C[s])!==JSON.stringify(h[i]));
  perlu.forEach((s,i)=>C[s]=h[i]);return baru;
 };
 const gambar=()=>{
  if(!el.isConnected)return;
  const murid=r=>(C.Murid||[]).find(m=>m.MuridID===r.MuridID);
  const nama=r=>murid(r)?.Nama||'';
  const rp=n=>'Rp '+Number(n).toLocaleString('id-ID');
  const hariIni=new Date().toLocaleDateString('sv');
  const status=r=>r.Status!=='Lunas'&&r.JatuhTempo<hariIni?'Terlambat':r.Status;
  const judul=r=>({Jadwal:`${nama(r)} · ${r.Hari} ${r.Jam}`,Absensi:`${r.Tanggal} · ${r.Status} ${nama(r)}`,Catatan_Rapor:`${r.Periode} ${nama(r)}`,Tagihan:`${r.Periode} · ${rp(r.Jumlah)} ${nama(r)}`})[sheet]||r.Nama||r.Judul;
  const info=r=>({Video:[r.Jenjang,r.Bab,'Ep. '+r.Episode],Dokumen:[r.Bab,r.Jenis],Murid:[r.Sekolah,r.Kelas],Pengumuman:[r.Isi],Jadwal:[],Absensi:[r.Jurnal],Catatan_Rapor:[r.Catatan],Tagihan:[r.Jenis,status(r),'jatuh tempo '+r.JatuhTempo]})[sheet].filter(Boolean).join(' · ');
  const rows=[...C[sheet]].sort((a,b)=>(info(a)+judul(a)).localeCompare(info(b)+judul(b),'id',{numeric:true}));
  if(['Absensi','Catatan_Rapor','Tagihan'].includes(sheet))rows.sort((a,b)=>String(b.Tanggal||b.Periode).localeCompare(a.Tanggal||a.Periode));
  const pilih=(k,o)=>`<select name="${k}" required style="min-height:44px"><option value="">Pilih ${LABEL[k]||k}</option>${o.map(x=>`<option value="${esc(x[0])}">${esc(x[1])}</option>`).join('')}</select>`;
  const daftar=s=>s.split(',').map(x=>[x,x]);
  const isian=k=>{
   if(k==='MuridID')return pilih(k,[...(sheet==='Tagihan'?[['*','Semua murid aktif']]:[]),...C.Murid.map(m=>[m.MuridID,m.Nama])]);
   if(k==='Hari')return pilih(k,daftar('Senin,Selasa,Rabu,Kamis,Jumat,Sabtu,Minggu'));
   if(k==='Status')return pilih(k,daftar(sheet==='Tagihan'?'Belum Bayar,Lunas':'Hadir,Izin,Sakit,Alpha'));
   const tipe={Jam:'time',Tanggal:'date',JatuhTempo:'date',Periode:'month',Jumlah:'number'}[k]||'text';
   const wajib=!['Jenjang','Bab','Episode','Sekolah','Kelas','Paket','WAMurid','WAOrtu','EmailOrtu','Isi','Jurnal'].includes(k)&&!(sheet==='Dokumen'&&k==='Jenis');
   return `<label><small>${LABEL[k]||k}</small><br><input name="${k}" type="${tipe}" style="width:100%" ${wajib?'required':''}></label>`;
  };
  const rekap=id!=='rapor'?'':[...new Set(C.Absensi.map(a=>a.MuridID))].map(m=>`<p><b>${esc(nama({MuridID:m})||'Kehadiran')}</b>: ${['Hadir','Izin','Sakit','Alpha'].map(s=>s+' '+C.Absensi.filter(a=>a.MuridID===m&&a.Status===s).length).join(' · ')}</p>`).join('');
  const wa=r=>{const no=(murid(r)?.WAOrtu||'').replace(/\D/g,'').replace(/^0/,'62');return no&&r.Status!=='Lunas'?`<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${no}?text=${encodeURIComponent(`Yth. orang tua ${nama(r)}, tagihan les periode ${r.Periode} sebesar ${rp(r.Jumlah)} jatuh tempo ${r.JatuhTempo}. Terima kasih.`)}">Ingatkan via WA</a> `:''};
  el.innerHTML=`<h2>${id==='rapor'?'Rapor':sheet}</h2>${pesan?`<p class="kartu" style="white-space:pre-line">${esc(pesan)}</p>`:''}${guru?`<form style="margin:12px 0;max-width:520px;text-align:left">${kolom.map(isian).join('')}<button>Simpan</button><p class="err"></p></form>`:''}${rekap}${rows.map(r=>{const l=r.URL||r.FileID||'',k=esc(r[ID[sheet]]);return `<div style="padding:12px 0;border-bottom:1px solid #eee"><b>${esc(judul(r))}</b><br><small>${esc(info(r))}</small><br>${l.startsWith('https://')?`<a class="btn" href="${esc(l)}" target="_blank" rel="noopener">Buka</a> `:''}${guru?`${sheet==='Tagihan'?wa(r):''}<button data-u="${k}">Ubah</button> ${sheet==='Tagihan'&&r.Status==='Lunas'?'':`<button data-h="${k}" style="background:#b00020">Hapus</button>`}`:''}</div>`}).join('')||'<p>Belum ada data.</p>'}`;
  const f=el.querySelector('form');if(!f)return;
  const kirim=async(a,p)=>{
   f.querySelector('button').disabled=true;
   try{const r=await panggil(a,{sheet,...p});pesan=r.akun?'Catat sekarang, PIN hanya tampil sekali:\n'+r.akun:r.info||'Tersimpan.';await muat();gambar()}
   catch(e){f.querySelector('.err').textContent=e.message;f.querySelector('button').disabled=false}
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
 try{if(await muat()||!ada)gambar()}catch(e){el.innerHTML=`<p class="err">${esc(e.message)}</p>`}
}

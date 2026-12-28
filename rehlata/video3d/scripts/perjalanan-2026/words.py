"""Selaraskan naskah yang sudah dikoreksi dengan waktu kata dari whisper."""
import json,re,difflib,sys
T={2:"""Assalamualaikum warahmatullahi wabarakatuh. Pertama, kami mengucapkan banyak *terima *kasih kepada seluruh *jamaah yang telah mempercayakan keberangkatan umroh kepada *Rehlata. Kalau ditarik ke belakang di tahun *2026, alhamdulillah Rehlata terus berjalan dengan *program *unggulannya, yaitu *umroh *plus *Mesir, dengan keberangkatan *4 *kali dalam sebulan. Alhamdulillah, meskipun di tahun 2026 ini banyak sekali *tantangan yang silih berganti.""",
3:"""Di balik semua *ujian tersebut, alhamdulillah juga di tahun 2026, Rehlata mendapat banyak *keberkahan, diberkahi oleh para *kiai dan jamaah yang terus memberikan *kepercayaan kepada Rehlata. Salah satu yang memperkaya Rehlata, ada beliau *KH. *Faiz *Syukron *Makmun, ada juga Kak *Alma *Esbeye, ada juga *Bupati *Blora, Bapak Dr. Arief, ada juga guru kami, Dr. *KH. *Fadholan *Musyaffa', dan banyak sekali tokoh-tokoh yang mempercayakan keberangkatan kepada Rehlata dan memberkahi Rehlata. Tentu kami sampaikan ribuan *terima *kasih. Dan alhamdulillah juga di akhir tahun 2026, *Kementerian *Haji *dan *Umrah merilis, di antaranya ada sekitar *2.000 travel umroh *berizin yang tidak memiliki *catatan *negatif, dan alhamdulillah *Rehlata termasuk di dalamnya. Dan mudah-mudahan ini merupakan *langkah *awal bagi kami untuk terus memberikan layanan terbaik dan terus berbenah untuk dapat memberikan *khidmah *terbaik kepada jamaah. Kami mohon doa, semoga tahun 2026 ini dapat kita tutup dengan penuh *syukur dan alhamdulillah. Kemudian kita songsong tahun *2027 dengan pelayanan yang *lebih *baik, dan mudah-mudahan Rehlata dapat mendapatkan *amanah, kepercayaan daripada jamaah, untuk dapat terus berkhidmah dalam melayani siapa pun yang akan melaksanakan ibadah *umroh dan melaksanakan *ziarah ke Mesir. Kami mohon maaf atas segala kekurangan. *Terima *kasih. Wassalamualaikum warahmatullahi wabarakatuh.""",
4:"""Pertama, saat segala persiapan umroh sudah kami siapkan, di tanggal *28 *Februari *2026, terjadi *konflik *perang antara Amerika, Israel, dan Iran. Tentu membuat kami cukup kewalahan juga ini, ditambah sebagian besar penerbangan menuju *Arab *Saudi *ditutup. Namun alhamdulillahnya, karena Rehlata sebagian besar menggunakan *EgyptAir, dan EgyptAir ini tidak melewati *zona *konflik, alhamdulillah sehingga EgyptAir *tetap *terbang dan program umroh Rehlata plus Mesirnya *tetap *jalan seperti biasanya. Memasuki *18 *Mei *2026, tiba-tiba kami mendapatkan surat dari *maskapai, terutama dalam hal ini EgyptAir, mereka mengumumkan adanya *kenaikan *tarif akibat kenaikan *avtur. Ini tentu akibat dari perang yang terjadi sehingga *avtur *naik, dan ini juga berimbas pada naiknya bahan bakar maskapai, yang waktu itu jumlahnya relatif besar hingga mencapai *180 *dolar. Nah, karena tentu ini di luar dari kemampuan kami, sehingga kami sampaikan pada jamaah, kami sampaikan secara *terang *benderang. Jamaah yang waktu itu sudah mendaftar dan persiapan keberangkatan *semuanya *menerima. Dan alhamdulillah juga perjalanan *tetap kita *jalankan semuanya sebagaimana mestinya. Belum selesai *tantangan dalam perjalanan. Pada tanggal *5 *September *2026 terjadi *erupsi gunung merapi yang membuat juga hampir seluruh penerbangan *internasional, terutama dalam hal yang ke Arab Saudi, *tutup. Dan waktu itu Rehlata kebetulan ada keberangkatan umroh di tanggal *9. Jadi tanggal 5 *tutup, tanggal 9 kita ada *keberangkatan. Itu cukup membuat kita *was-was, ini bisa berangkat nggak nih, kira-kira. Namun alhamdulillahnya *Allah *masih *jaga. Erupsi sudah mulai *mereda dan penerbangan *kembali *buka. Dan alhamdulillah, di tanggal *9 *September tersebut, rombongan Rehlata bisa berjalan *berangkat sebagaimana yang dijadwalkan. Tidak sampai di situ. Di penghujung tahun 2026, di bulan *Desember, saat semua persiapan keberangkatan bulan Desember sudah kami siapkan, tiba-tiba kami menerima surat dari maskapai *EgyptAir bahwa mereka *menghentikan *sementara operasional penerbangan mereka. Waduh, semua penerbangan kan kita menggunakan EgyptAir, dan semuanya sudah kita siapkan, tiba-tiba EgyptAir *tutup. Ini cukup berat bagi kami karena hampir penerbangan yang sudah *terisi *penuh dan waktu keberangkatan *sudah *dekat, sehingga mengharuskan kami untuk mencari penerbangan *alternatif, dan tentu tidak mudah, karena di bulan Desember ini kan bulan yang *padat, banyak orang liburan, umroh juga *penuh, sehingga cukup membuat kami kewalahan untuk mencari *tiket. Namun alhamdulillah, setelah kami banyak komunikasi dengan banyak maskapai dan teman-teman, alhamdulillah, kami mendapatkan *maskapai *alternatif, meskipun menggunakan pesawat *transit ya. Karena kita menggunakan *Emirates, ada menggunakan *Etihad. Namun alhamdulillah, semuanya insya Allah berjalan dengan *lancar."""}
nz=lambda s:re.sub(r"[^a-z0-9]","",s.lower().replace("umrah","umroh").replace("ejpr","egyptair").replace("ejib","egypt"))
for i,t in T.items():
  A=[w for w in json.load(open(f"work/r{i}.json")) if nz(w[0])]
  W=[(x.lstrip("*"),x.startswith("*")) for x in t.split()]
  # alignment dinamis: biaya = 1-kemiripan
  sim=lambda a,b:difflib.SequenceMatcher(None,nz(a),nz(b)).ratio()
  n,m=len(W),len(A);D=[[0]*(m+1) for _ in range(n+1)];B={}
  for a in range(n+1):
    for b in range(m+1):
      if a==b==0:continue
      c=[]
      if a:c.append((D[a-1][b]+.62,"u"))
      if b:c.append((D[a][b-1]+.62,"l"))
      if a and b:c.append((D[a-1][b-1]+1-sim(W[a-1][0],A[b-1][0]),"d"))
      D[a][b],B[a,b]=min(c)
  a,b=n,m;M=[None]*n
  while a or b:
    k=B[a,b]
    if k=="d":a-=1;b-=1;M[a]=b
    elif k=="u":a-=1
    else:b-=1
  o=[]
  for j,(x,k) in enumerate(W):o.append(dict(text=x,start=A[M[j]][1] if M[j] is not None else None,end=A[M[j]][2] if M[j] is not None else None,key=k))
  j=0
  while j<n:
    if o[j]["start"] is None:
      e=j
      while e<n and o[e]["start"] is None:e+=1
      p=o[j-1] if j else None;q=o[e] if e<n else None
      s0=p["end"] if p else 0;s1=q["start"] if q else s0+.3*(e-j)
      if s1-s0<.12*(e-j) and p:  # pinjam waktu kata sebelumnya
        L=p["end"]-p["start"];g=e-j+1;s0=p["start"]+L/g;p["end"]=round(s0,2);s1=max(s1,s0+L*(g-1)/g)
      for z in range(j,e):o[z]["start"]=round(s0+(s1-s0)*(z-j)/(e-j),2);o[z]["end"]=round(s0+(s1-s0)*(z-j+1)/(e-j),2)
      j=e
    else:j+=1
  for u,v in zip(o,o[1:]):
    if v["start"]<u["start"]:print("urut?",i,u,v)
  json.dump(o,open(f"{sys.argv[1]}/words{i}.json","w"),ensure_ascii=False)
  print(i,n,m," ".join(f'{x["text"]}@{x["start"]}' for x in o if x["key"]))

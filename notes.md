# Panduan Belajar UAS IF2110 Algoritma & Pemrograman 2

Isi panduan ini dibuat dari PDF di folder `uas/` (09x01 sampai 12x01), PDF Pohon Biner, Graph, Multi-List, dan Relasi M-N di folder `materi/`, serta `Bundel Soal` (UAS 2025/2026).

Bundel soal UAS berisi **4 soal besar**. Peta materinya:

| Soal UAS | Materi yang dipakai |
|---|---|
| 1. List Berkait Rekursif (`findX`, `splitUnique`, `mergeZigzag`) | 10x01 ADT List Berkait, 11x01 dan 11x02 List Rekursif, 09x01 Rekursif Prosedural |
| 2. Binary Search Tree (`insertBook`, `countBookPos`, `findBookPos`) | Pohon Biner bagian 1 dan 2 (folder `materi/`) |
| 3. Graf dua list (`searchEdge`, `delNode`, ADT lengkap) | Graph, ditambah dasar list berkait |
| 4. Studi kasus Film-Studio-Penayangan | Multi-List dan Relasi M-N |

Materi 09x02 (Mesin Abstrak), 12x01 (Mesin Kata), dan 10x02 (Kompleksitas) tidak muncul di bundel. Tetap pelajari karena bisa keluar sebagai soal lain.

**Cara memakai panduan ini:** baca Bagian A (penjelasan per materi), lalu kerjakan sendiri soal di Bagian B sebelum melihat jawabannya.

> Catatan jujur: pembahasan soal UAS di Bagian B saya susun sendiri dari materi, bukan kunci resmi. Beberapa soal punya bagian yang ambigu. Ambiguitas itu saya tandai ⚠️. Di lembar jawaban, tulis asumsimu secara eksplisit.

---

# BAGIAN A. Penjelasan per materi

## A1. Peralihan ke Pemrograman Prosedural (09x01)

**Fungsional vs prosedural**

| | Fungsional | Prosedural |
|---|---|---|
| Nama | terikat ke satu nilai | menamai sebuah tempat di memori |
| Nilai | tidak berubah | bisa diganti dengan penugasan `←` |
| Urutan | tidak memengaruhi hasil | memengaruhi hasil |
| Hasil | nilai ekspresi | nilai yang dikirim, atau perubahan state |

Contoh urutan: `{x=5}` `x←x+1; x←x*2` menghasilkan 12, sedangkan `x←x*2; x←x+1` menghasilkan 11.

**Fungsi vs prosedur**
- Fungsi: hasil dikirim sebagai nilai fungsi (`→ n * factorial(n-1)`).
- Prosedur: hasil ditaruh di parameter.
  - `output`: diisi oleh prosedur.
  - `input/output`: dibaca lalu diubah, **nilai awalnya harus diinisialisasi pemanggil**.

**Analisis rekurens.** Setiap rekursi punya dua bagian:
- **Basis**: kondisi berhenti (basis-0 atau basis-1).
- **Rekurens**: memanggil diri sendiri dengan parameter yang mengecil menuju basis.

**Tiga cara menulis rekurens yang sama** (contoh faktorial):

```
{ 1. FUNGSI }
function factorial(n) → integer
   if n = 0 then → 1
   else → n * factorial(n-1)

{ 2. PROSEDUR dengan variabel lokal (temp) }
procedure factorialP1(input n, output result)
   KAMUS LOKAL  temp: integer
   if n = 0 then result ← 1
   else factorialP1(n-1, temp)
        result ← n * temp            { tiap frame punya temp sendiri }

{ 3. PROSEDUR dengan akumulator (parameter input/output) }
procedure factorialP2(input n, input/output tmpResult)   { I.S. tmpResult = 1 }
   if n = 0 then { do nothing }       { basis tidak melakukan apa-apa karena
                                        tmpResult sudah berisi elemen netral 1 }
   else factorialP2(n-1, tmpResult)
        tmpResult ← n * tmpResult
```

**Rekursi sebagai tumpukan frame.** Contoh `factorial(3)`:
- Frame bertumpuk sampai `factorial(0)`.
- Perkalian baru terjadi saat frame dilepas satu per satu: `1 → 1×1 → 2×1 → 3×2 = 6`.
- Memori rekursif O(n) frame. Iteratif hanya 1 frame. Rekursi terlalu dalam menyebabkan *stack overflow*.
- Pakai rekursi jika definisi persoalannya rekursif.

**Loop diubah jadi rekursi.** Variabel loop (`i`) dan hasil sementara (`accumulator`) dipindahkan menjadi parameter prosedur. Basis menggantikan kondisi `while`. Pemanggil wajib menginisialisasi (`i←1`, `accm←1`). Salah inisialisasi menyebabkan hasil salah.

**Bahasa C**
- Parameter `output` dan `input/output` menjadi pointer: `int *result`. Dipanggil dengan `&result`.
- *Function pointer* (padanan fungsi sebagai parameter): `typedef bool (*Pred)(int);`. Nama fungsi tanpa kurung = alamat fungsi (`filter(t, n, isEven, out)`).
- C tidak punya lambda atau closure.
- `qsort` memakai `cmp(a,b)`: negatif/nol/positif. `before(a,b)` benar ⇔ `cmp(a,b) < 0`.

**Jawaban latihan di slide**
1. `factorialP1(3,r)`: frame n=3, 2, 1, 0. Pada n=0, `result=1`. Naik: n=1 `temp=1,result=1`; n=2 `temp=1,result=2`; n=3 `temp=2,result=6`.
2. Jumlah 1+…+n: `tmpResult` diinisialisasi **0** (elemen netral penjumlahan). Basis `n=0` tidak melakukan apa-apa. Rekurens: `sumP(n-1,tmp); tmp ← n + tmp`.
3. `countIf`:
```c
int countIf(const int t[], int n, Pred p){
    int i, c = 0;
    for (i = 0; i < n; i++) if (p(t[i])) c++;
    return c;
}
```

---

## A2. Mesin Abstrak dan Kontrak (09x02)

**Mesin abstrak = state + aksi primitif.** Pemakai hanya perlu tahu kontrak (apa yang dikerjakan), bukan isi (bagaimana).

**Mesin Karakter**
- Pita berisi karakter dan diakhiri `MARK = '.'`.
- State: `cc` (current char) dan `eop` (menyala jika `cc = MARK`).
- Primitif:
  - `start`: I.S. sembarang. F.S. `cc` = karakter pertama.
  - `adv`: I.S. `cc ≠ MARK`. F.S. `cc` = karakter berikutnya.

**Skema pemrosesan dengan MARK (hafalkan):**

```
inisialisasi
start
while (cc ≠ MARK) do
    proses(cc)
    adv
{ cc = MARK }
terminasi
```

**Kontrak di file `.h`**
- `extern` = state. Prototipe = aksi primitif.
- **I.S. adalah janji pemanggil.** Memanggil `adv` saat `cc = MARK` melanggar I.S., dan kesalahan ada di pemanggil.
- **F.S. adalah janji pemasok.**
- Program pemakai tidak berubah walau realisasi `.c` diganti (file vs string). Inilah inti "kontrak".

**Latihan Hitung-LE** (pasangan `L` langsung diikuti `E`): perlu mengingat karakter sebelumnya.

```
ctr ← 0 ; prev ← ' '
start
while (cc ≠ MARK) do
    if (prev = 'L' and cc = 'E') then ctr ← ctr + 1
    prev ← cc
    adv
output(ctr)
```
Cek: `LLE LE EL.` menghasilkan 2, `ELLE.` menghasilkan 1, `.` menghasilkan 0.

---

## A3. Mesin Kata (12x01)

**Mesin kata dibangun di atas mesin karakter.** Hanya memakai `start`, `adv`, `cc`, dan `MARK`.

```
type Word: < buffer: array [0..NMAX-1] of character, length: integer >
state: endWord: boolean, currentWord: Word      { NMAX = 50, BLANK = ' ' }
```

**Primitif**
- `ignoreBlanks`: `while cc = BLANK do adv`.
- `startWord`: `start; ignoreBlanks; if cc = MARK then endWord←true else endWord←false; copyWord`.
- `advWord`: `ignoreBlanks; if cc = MARK then endWord←true else copyWord`.
- `copyWord`: menyalin karakter sampai `cc` adalah BLANK atau MARK. Hanya `NMAX` karakter pertama disimpan (`if i < NMAX`), sisanya dilewati tapi tetap dibaca.

**Skema pemakai (hafalkan):**

```
startWord
while not endWord do
    proses(currentWord)
    advWord
```

**`isWordEqual`**: panjang beda → false. Dua-duanya kosong → true. Selain itu bandingkan karakter satu per satu.

**Kasus uji batas** (diturunkan dari kontrak): pita kosong (`.`), hanya blank, satu kata satu karakter, blank di awal/tengah/akhir, kata tepat NMAX, kata NMAX+1.

**Latihan 3** (pita `__IF__A.`):

| Sesudah | cc | endWord | currentWord |
|---|---|---|---|
| startWord | BLANK | false | "IF" |
| advWord ke-1 | MARK | false | "A" |
| advWord ke-2 | MARK | true | (tidak bermakna) |

Keluaran: `2` lalu `1`.

**Latihan 2 (kata ketiga).** Satu kali baca. Simpan kata ke-1 dan ke-2 karena bisa sama dengan kata ketiga.

```
n ← 0 ; startWord
while not endWord do
    n ← n + 1
    depend on n
        n = 1: w1 ← currentWord
        n = 2: w2 ← currentWord
        n = 3: w3 ← currentWord
               cnt ← 1
               if isWordEqual(w1, w3) then cnt ← cnt + 1
               if isWordEqual(w2, w3) then cnt ← cnt + 1
        n > 3: if isWordEqual(w3, currentWord) then cnt ← cnt + 1
    advWord
if n < 3 then output("Tidak ada kata ketiga") else output(cnt)
```
Cek: `A B A C A` menghasilkan 3.

---

## A4. ADT List dengan Struktur Berkait (10x01)

**Konsep dasar**
- **Node** = `<info, next>`. `next` berisi alamat node berikutnya, atau `NIL`.
- List diacu lewat alamat elemen pertama. `l = NIL` berarti list kosong. Elemen terakhir: `last↑.next = NIL`.
- Dibanding array: memori sesuai kebutuhan, tapi tiap elemen lebih besar (info + pointer). Sisip/hapus murah, akses ke-i mahal.
- Notasi → C: `p↑.info` → `p->info`, `NIL` → `NULL`.
- ⚠️ Di PDF, simbol `≠` sering hilang saat di-copy menjadi `=`. Contoh `while (p = NIL)` sebenarnya `while (p ≠ NIL)`.

**ADT vs realisasi.**
- ADT List = model `⟨l[0],…,l[n-1]⟩` + operasi + spesifikasi.
- Realisasinya bisa tabel kontigu atau simpul berkait. Yang beda adalah biaya, bukan kontrak.

**Manajemen memori.** Setiap `newNode` harus dipasangkan dengan satu `dealokasi`.

```
function newNode(x) → Address : p ← malloc; if p≠NIL: p↑.info←x; p↑.next←NIL; → p
procedure dealokasi(p): free(p)
```

**Skema traversal (iteratif):**
```
p ← l
while (p ≠ NIL) do
    proses(p)
    p ← p↑.next
```

**Skema pencarian** (dengan boolean):
```
p ← l ; found ← false
while (p ≠ NIL) and (not found) do
    if (p↑.info = x) then found ← true else p ← p↑.next
{ found → p = alamat ; tidak ketemu → p = NIL }
```

**Operasi primitif (hafalkan polanya)**

```
insertFirst : p ← newNode(v); if p≠NIL: p↑.next ← l; l ← p
insertAfter(p, prec) : p↑.next ← prec↑.next; prec↑.next ← p
insertLast : kosong → insertFirst ; else cari last, insertAfter(p, last)
deleteFirst : p ← l; l ← p↑.next; val ← p↑.info; dealokasi(p)
deleteAfter(prec, p) : p ← prec↑.next; prec↑.next ← p↑.next; p↑.next ← NIL
deleteLast  : p ← l; prec ← NIL
              while p↑.next ≠ NIL do prec ← p; p ← p↑.next
              if prec = NIL then l ← NIL else prec↑.next ← NIL
              val ← p↑.info; dealokasi(p)
length      : traversal dengan counter
```

**Urutan penugasan pointer itu krusial.** Pada `insertAfter`, kerjakan `p↑.next ← prec↑.next` **dulu**, baru `prec↑.next ← p`. Kalau terbalik, sisa list hilang.

**Contoh latihan (iteratif)**

`sortedInsert(l, x)` untuk list terurut menaik:
```
p ← newNode(x)
if (l = NIL) or (x ≤ l↑.info) then p↑.next ← l ; l ← p
else prec ← l
     while (prec↑.next ≠ NIL) and (prec↑.next↑.info < x) do prec ← prec↑.next
     p↑.next ← prec↑.next ; prec↑.next ← p
```

`deleteNeg(l)` (hapus semua elemen < 0, tiap elemen didealokasi):
```
prec ← NIL ; p ← l
while (p ≠ NIL) do
    nxt ← p↑.next
    if (p↑.info < 0) then
        if prec = NIL then l ← nxt else prec↑.next ← nxt
        dealokasi(p)
    else prec ← p
    p ← nxt
```
`deleteUnderX` identik, kondisinya `p↑.info < x`.

`updateList(x, y, l)`: cari alamat `p` pertama yang `info = x` (skema search). Jika `p ≠ NIL` maka `p↑.info ← y`.

---

## A5. Kompleksitas Algoritma (10x02)

- **Big O**: ambil suku terbesar, buang koefisien. `c₁n² + c₂n + c₃` menjadi O(n²).
- Urutan dari kecil ke besar: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!).
- Worst/average/best. Contoh pencarian sekuensial: N / N/2 / 1 perbandingan.
- Loop bersarang dengan batas bergantung `i` (`j` dari `i` ke `n`) menjumlah `n + (n-1) + … + 1`, yaitu O(n²).
- Loop yang `i ← i*2` menghasilkan O(log n).

**Perbandingan realisasi ADT List**

| Operasi | Berkait | Kontigu (array) |
|---|---|---|
| insertFirst | O(1) | O(n) (geser semua) |
| insertLast | O(n) (cari last) | O(1) |
| deleteFirst | O(1) | O(n) |
| deleteLast | O(n) (cari prec) | O(1) |
| get(l, i) | O(n) | O(1) |
| search | O(n) | O(n) (terurut: biner O(log n)) |

Aturan praktis: pada berkait, biaya ditentukan oleh traversal (tanpa traversal O(1), dengan traversal O(n)).

**Jawaban latihan**
- Soal 1: (a) O(log n). (b) O(n²), karena n(n+1)/2. (c) O(n), karena loop konstan 100 diabaikan.
- Soal 2: (a) kontigu (jumlah tetap, akses by indeks O(1)). (b) berkait (sisip dan hapus di awal O(1)). (c) berkait dengan `first` dan `last` (masuk di akhir, layani dari awal).
- Soal 3: `length` O(n). `insertLast` O(n). `concat` memanggil `insertLast` pada `l3` yang makin panjang, jadi 1+2+…+n = **O(n²)**.
- Soal 4: simpan alamat `last` milik `l3` agar tiap penambahan O(1), sehingga total **O(n)**:
```
l3 ← NIL
untuk tiap elemen e dari l1 lalu l2:
    p ← newNode(e)
    if l3 = NIL then l3 ← p else last↑.next ← p
    last ← p
```

---

## A6. List Rekursif (11x01 + 11x02) — inti Soal UAS 1

### Representasi implisit (yang dipakai di UAS)
```
type List : Address            { menunjuk list = menunjuk elemen pertamanya }
type Node : < info: ElType, next: Address >
```
List itu sendiri adalah rekursif: **list kosong**, atau **elemen diikuti list**. Karena itu `l↑.next` bertipe `List`, dan bisa langsung dilempar ke pemanggilan rekursif.

(Representasi eksplisit `List = <first>` tidak cocok untuk rekursi, karena `l.first↑.next` adalah `Address`, bukan `List`.)

### Primitif (selalu boleh dipakai di UAS)

| Notasi | Realisasi |
|---|---|
| `makeNil` | `NIL` |
| `isEmpty(l)` | `l = NIL` |
| `isOneElmt(l)` | `l ≠ NIL and then l↑.next = NIL` |
| `head(l)` | `l↑.info` (l tidak kosong) |
| `tail(l)` | `l↑.next` (l tidak kosong, hasil mungkin kosong) |
| `konso(e,l)` / `makeCons(e,l)` | simpul baru dengan `info=e`, `next=l`. Berbagi simpul dengan `l`. |
| `kons●(l,e)` / `addLast` | tambah `e` di akhir |

### Resep rekursi list
- **Basis-0** (list boleh kosong): `if isEmpty(l) then <nilai basis> else <rekurens dengan head(l) dan tail(l)>`.
- **Basis-1** (fungsi tidak terdefinisi untuk list kosong, misal max, elemen terakhir): `if isOneElmt(l) then ... else ...`.
- Elemen netral untuk basis-0: jumlah → 0, kali → 1, banyak → 0, and → true, or → false.
- Untuk pencarian, pakai `or` yang dievaluasi bersyarat. `(l↑.info = x) or search(l↑.next, x)` berhenti begitu ketemu.

### Template fungsi (tidak mengubah list asal)
```
function length(l) → integer
    if isEmpty(l) then → 0 else → 1 + length(tail(l))

function search(l, x) → boolean
    if isEmpty(l) then → false
    else → (head(l) = x) or search(tail(l), x)

function copy(l) → List
    if isEmpty(l) then → NIL else → makeCons(head(l), copy(tail(l)))

function concat(l1, l2) → List                { salinan; aman dari sharing }
    if isEmpty(l1) then → copy(l2)
    else → makeCons(head(l1), concat(tail(l1), l2))
```
Jika basis `concat` mengembalikan `l2` (bukan `copy(l2)`), hasilnya **berbagi simpul** dengan `l2`. Mengubah `l2` mengubah hasil juga, dan dealokasi `l2` membuat hasil memegang dangling pointer.

### Template prosedur (mengubah list di tempat → parameter `input/output`)
```
procedure deleteX(input/output l, input x)
    KAMUS LOKAL p: Address
    if isEmpty(l) then { do nothing }
    else
        deleteX(l↑.next, x)            { rekursi DULU atas sisa list }
        if (l↑.info = x) then
            p ← l
            l ← l↑.next                { lewati simpul }
            dealokasi(p)               { dealokasi PALING AKHIR }

procedure insertLast(input/output l, input e)
    if isEmpty(l) then l ← newNode(e)
    else insertLast(l↑.next, e)
```

**Mengapa `l↑.next` bisa diubah lewat rekursi?**
- Parameter `input/output l` adalah *tempat* (alias). Saat memanggil `deleteX(l↑.next, x)`, parameternya adalah komponen `next` milik simpul sebelumnya.
- Mengubah `l` di dalam pemanggilan itu langsung mengubah `next` simpul sebelumnya.
- Di C: `void deleteX(List *l, ElType x)`, pemanggilan rekursif `deleteX(&((*l)->next), x)`.

### Versi prosedur: tiga bentuk
Tiga bentuk ini sama dengan A1, yaitu fungsi, prosedur dengan lokal `n1`, dan prosedur dengan akumulator `lengthAcc(l, acc, n)`:
```
procedure length1(input l, output n)  : basis n ← 0 ; rekurens length1(l↑.next, n1); n ← 1 + n1
procedure lengthAcc(input l, input acc, output n) : basis n ← acc ; rekurens lengthAcc(l↑.next, acc+1, n)
```
Bug klasik (`factorialSalah1/2`): hasil rekursif ditimpa atau tidak dipakai, sehingga hasil akhir cuma nilai basis.

### Memori (sering jadi bahan "temukan kesalahan")

| Masalah | Penyebab |
|---|---|
| Dangling pointer | `dealokasi(p)` lalu `output(p↑.info)` |
| Memory leak | `l ← l↑.next` tanpa dealokasi simpul lama |
| Dealokasi ganda | `q ← p; dealokasi(p); dealokasi(q)` |
| Akses NIL | `p↑.next` saat `p = NIL` |

Urutan benar menghapus simpul pertama: `p ← l; l ← l↑.next; dealokasi(p)`.
- `dealokasi(l)` dulu lalu `l ← l↑.next`: mengakses simpul yang sudah dibebaskan.
- `l ← l↑.next` lalu `dealokasi(l)`: yang dibebaskan simpul yang salah.

### Sharing simpul
- `makeCons` membuat 1 simpul baru dan **berbagi** sisanya dengan `l`.
- `addLast` (fungsi) membuat n+1 simpul baru dan tidak mengubah `l`.
- `insertLast` (prosedur) mengubah `l` dan hanya membuat 1 simpul baru.
- `concatCopy`: menyalin l2. `concatMove`: memindahkan l2 (setelahnya `l2 = ⟨⟩`). F.S. pada kontrak menyatakan mana yang berlaku.

### Jawaban latihan di slide

```
function countPos(l) → integer
    if isEmpty(l) then → 0
    else if head(l) > 0 then → 1 + countPos(tail(l))
    else → countPos(tail(l))

function sumPos(l) → integer                 { sama, tapi head(l) + ... }

function isEqual(l1, l2) → boolean
    if isEmpty(l1) and isEmpty(l2) then → true
    else if isEmpty(l1) or isEmpty(l2) then → false
    else → (head(l1) = head(l2)) and isEqual(tail(l1), tail(l2))

procedure extremes(input l, output min, max)   { basis-1 }
    if isOneElmt(l) then min ← head(l) ; max ← head(l)
    else extremes(tail(l), minT, maxT)
         min ← (head(l) < minT ? head(l) : minT)   { tulis dengan if }
         max ← (head(l) > maxT ? head(l) : maxT)

procedure deleteNeg(input/output l)
    if not isEmpty(l) then
        deleteNeg(l↑.next)
        if l↑.info < 0 then p ← l ; l ← l↑.next ; dealokasi(p)

procedure deleteAll(input/output l)
    if not isEmpty(l) then
        deleteAll(l↑.next)         { sesudah ini l↑.next = NIL }
        dealokasi(l)
        l ← NIL

procedure listPlus(input l1, l2, output l3)
    if isEmpty(l1) then l3 ← NIL
    else listPlus(tail(l1), tail(l2), lTemp)
         l3 ← makeCons(head(l1) + head(l2), lTemp)

function reverseOnto(l, acc) → List
    if isEmpty(l) then → acc
    else → reverseOnto(tail(l), makeCons(head(l), acc))
```
- `reverseOnto`: hasilnya **berbagi simpul dengan `acc`** (ekornya adalah `acc`) dan **tidak** berbagi dengan `l` (simpul dibuat baru).
- `concatMove(l1, l2)`:
```
if isEmpty(l1) then l1 ← l2 ; l2 ← NIL else concatMove(l1↑.next, l2)
```
  Biayanya O(length(l1)) tanpa pointer `last`.

**Membaca kode (soal "tebak fungsi")**
- `p(l)`: menjumlahkan semua elemen (`sum`), basis-0.
- `q(l)`: elemen terakhir list (`last`). Basis-1 karena elemen terakhir tidak terdefinisi untuk list kosong. Jika basis-0, rekursi akhirnya memanggil `head(NIL)` dan crash.
- `s(l)`: hapus duplikat yang berurutan (`removeAdjacentDuplicates`). `⟨1,1,2,2,2,1⟩` menjadi `⟨1,2,1⟩`. Jika `s(l↑.next)` dipanggil sesudah `if`, kelompok duplikat 3 atau lebih tidak terkompresi penuh, misal `⟨1,1,1⟩` menjadi `⟨1,1⟩`.

**Soal gambar memori** (`l1=⟨1,2⟩`, `l2=⟨8,9⟩`): `l3 ← concat` (4 simpul baru, tidak berbagi). `l4 ← makeCons(0,l1)` (1 simpul baru, berbagi dengan l1). `insertLast(l1,3)` menambah simpul `3` di ujung `l1`, dan karena `l4` berbagi, `l4` ikut menjadi `⟨0,1,2,3⟩`. `l3` tetap `⟨1,2,8,9⟩`. Total simpul = 2 + 2 + 4 + 1 + 1 = **10**.

---

## A7. Pohon Biner dan BST (folder `materi/`) — inti Soal UAS 2

### Definisi
**Pohon biner** adalah himpunan yang kosong, atau terdiri atas *akar* + *subpohon kiri* + *subpohon kanan*, yang keduanya juga pohon biner.

Istilah: ayah/anak/saudara, daun (derajat 0), tingkat (level), kedalaman (depth), derajat.

```
type TreeNode : < info: ElType, left: BinTree, right: BinTree >
type BinTree  : Address        { pohon kosong = NIL }
```

### Predikat (dipakai di soal 2)
```
isTreeEmpty(p)  = (p = NIL)
isOneElmt(p)    = not isTreeEmpty(p) and left=NIL and right=NIL
isUnerLeft(p)   = hanya punya subpohon kiri
isUnerRight(p)  = hanya punya subpohon kanan
isBiner(p)      = punya kiri dan kanan
```

### Dua pola rekursi pohon
- **Basis-0**: `if isTreeEmpty(p) then <basis> else <proses akar + rekursi kiri + rekursi kanan>`.
- **Basis-1**: `if isOneElmt(p) then ... else depend on p: isUnerLeft / isUnerRight / isBiner`. Dipakai untuk pohon yang dijamin tidak kosong, supaya tidak memproses `NIL`.

### Traversal
- Preorder: akar → kiri → kanan.
- Inorder: kiri → akar → kanan.
- Postorder: kiri → kanan → akar.

Contoh pohon di slide: preorder A-B-C-D-E-F-G, inorder C-B-D-A-F-E-G, postorder C-D-B-F-G-E-A.

### Fungsi dasar
```
function nbElmt(p) → integer
    if isTreeEmpty(p) then → 0
    else → 1 + nbElmt(left(p)) + nbElmt(right(p))

function depth(p) → integer
    if isTreeEmpty(p) then → 0
    else → 1 + max(depth(left(p)), depth(right(p)))

function nbLeaf1(p) → integer                 { p tidak kosong, basis-1 }
    if isOneElmt(p) then → 1
    else depend on p:
        isUnerLeft(p):  → nbLeaf1(left(p))
        isUnerRight(p): → nbLeaf1(right(p))
        isBiner(p):     → nbLeaf1(left(p)) + nbLeaf1(right(p))
```

### Binary Search Tree (BST)
- Sifat: semua simpul subpohon kiri **<** akar, semua subpohon kanan **>** akar (di slide `>=`, tapi pada bab ini key dibuat unik dan duplikat dicatat di field `count`).
- Subpohon kiri dan kanan juga BST.
- **Traversal inorder BST menghasilkan urutan terurut menaik.** Ini kunci Soal 2 (`findBookPos`).
- `ElType = <key, count>`.
- Mencari: bandingkan dengan akar, lalu ke kiri jika lebih kecil, ke kanan jika lebih besar. Karena pohon dipangkas separuh, rata-rata O(log n), terburuk (pohon condong) O(n).

**Insert (selalu menjadi daun):**
```
procedure insSearchTree(input x, input/output p)
    if isTreeEmpty(p) then CreateTree(x, NIL, NIL, p)
    else depend on x.key, p↑.info.key
        x.key = p↑.info.key : p↑.info.count ← p↑.info.count + 1
        x.key < p↑.info.key : insSearchTree(x, p↑.left)
        x.key > p↑.info.key : insSearchTree(x, p↑.right)
```

**Delete.** Setelah menemukan simpul `q`:
- Daun: `p ← NIL`.
- Uner-left: `p ← q↑.left`. Uner-right: `p ← q↑.right`.
- Biner: ganti isi `q` dengan simpul **terkanan dari subpohon kiri** (predesesor inorder) lewat `delNode`, lalu hapus simpul terkanan itu. Anak kirinya "naik".
- Dealokasi simpul yang dibuang.

### Pohon seimbang dan membangun dari pita
- Pohon seimbang: selisih tinggi atau jumlah simpul kiri-kanan ≤ 1. Bangun dengan `nL ← n div 2; nR ← n - nL - 1`.
- Membangun dari pita `(A(B()())(C()()))`: butuh mesin *couple* (C1, CC). Huruf = buat simpul. `(` = mulai subpohon, `)` = naik ke ayah. Struktur butuh pointer `parent`.

---

## A8. Graph (folder `materi/`) — inti Soal UAS 3

**Definisi.** `G = (V, E)`. V (simpul) tidak boleh kosong. E (busur) boleh kosong.

**Istilah**
- *Adjacent* (bertetangga): dua simpul dihubungkan busur.
- *Incident*: simpul dan busur yang menyentuhnya.
- *Degree*: jumlah busur pada simpul.

**Variasi:** weighted, directed (busur punya arah, ada predecessor dan successor), simple, regular, complete, empty.

**Operasi fungsional:** CreateGraph, IsEmpty, Adjacent, Incident, Neighbors, AddV, DeleteV (hapus juga busur yang incident), AddE, DeleteE.

**Lima representasi**
1. **Adjacency matrix**: matriks n×n, `M[i][j]` = jumlah busur i–j.
2. **Adjacency list**: tiap simpul punya list tetangganya.
3. **Incidence matrix**: baris = simpul, kolom = busur.
4. **Incidence list**: tiap simpul menyimpan list busurnya.
5. **Edge list**: tabel pasangan simpul per busur.

**Graph berarah sebagai multilist (latihan di slide)**
```
type Node     : < id, nPred, trail: AdrSuccNode, next: AdrNode >   { leader list }
type SuccNode : < succ: AdrNode, next: AdrSuccNode >                { trailer list }
type Graph    : < first: AdrNode >
```
- `nPred` = jumlah busur masuk.
- `trail` = list successor simpul itu.
- Menghapus simpul harus: (1) menghapus simpul itu dari trailer milik predecessor-nya, (2) mengurangi `nPred` milik semua successor-nya, (3) mendealokasi trailer-nya sendiri, (4) melepas dari leader list, (5) dealokasi.
- Tiap operasi mensyaratkan `searchNode` lebih dulu.

**Soal UAS 3 memakai struktur berbeda:** *dua list terpisah*, list node dan list edge. Edge menyimpan `nodeAsal` dan `nodeTujuan` sebagai **alamat node**. Jadi edge adalah elemen relasi, mirip list relasi pada M-N (A9).

---

## A9. Multi-List dan Relasi M-N (folder `materi/`) — inti Soal UAS 4

### Multi-list (kasus pegawai-anak)
Satu simpul induk punya list anak.

**Alternatif 1:** tiap pegawai punya pointer `firstAnak` ke list anaknya sendiri.
- Daftar anak per pegawai: langsung.
- Mencari orang tua dari nama anak: harus telusuri tiap pegawai lalu tiap anaknya.

**Alternatif 2:** satu list semua anak, tiap anak punya pointer `father` ke pegawai.
- Mencari orang tua dari anak: cari anak, lalu `father`.
- Daftar anak per pegawai: telusuri **seluruh** list anak dan saring `father = pegawai`.
- Daftar anak < 18 tahun: cukup satu loop list anak.

Pola penting:
- Traversal bersarang: `repeat` pegawai, di dalamnya `repeat` anak.
- Tangani kasus kosong dua kali (tidak ada pegawai, pegawai tanpa anak).
- Menambah anak = cari pegawai dulu, baru insert first di list anaknya.

### Relasi M-N (dosen–mata kuliah)
Satu dosen mengajar banyak MK, satu MK diajar banyak dosen.

| Alternatif | Struktur | Cepat untuk | Lambat untuk |
|---|---|---|---|
| 1. "Mengajar" | tiap dosen punya list MK | MK yang diajar dosen X | dosen yang mengajar MK Y (telusuri semua) |
| 2. "Diajar oleh" | tiap MK punya list dosen | dosen pengajar MK Y | MK per dosen |
| 3. List relasi terpisah | list `<dosen, MK>`, tiap elemen menunjuk dosen dan MK | simetris, mudah menambah atribut relasi | kedua query harus menyaring seluruh list relasi |

`AddRel(D, MK)`: tambahkan D jika belum ada. Tambahkan MK jika belum ada. Pastikan pasangan `<D,MK>` belum ada (unik), baru insert.

---

# BAGIAN B. Pembahasan Soal Bundel UAS 2025/2026

Gunakan sebagai bahan latihan. **Kerjakan dulu sendiri.**

## Soal 1 — List Berkait Rekursif

Representasi implisit, primitif `isEmpty, isOneElmt, head, tail, konso, kons●` boleh dipakai.

### 1a. `findX`
```
function findX(l: List, x: ElType) → boolean
{ true jika x ada di l (boleh kosong) }
ALGORITMA
    if isEmpty(l) then              { Basis-0 }
        → false
    else                            { Rekurens }
        → (head(l) = x) or findX(tail(l), x)
```

### 1b. `splitUnique`
Aturan dari contoh: `L = {1,2,2,3,4,4}` menghasilkan `L1 = {1,3}` (muncul **tepat sekali**) dan `L2 = {2,4}` (nilai yang berulang, **dicatat sekali saja**).

Ide: telusuri dari depan. Untuk tiap `h = head(L)`:
- Jika `h` sudah ada di `L2`: lewati (kemunculan berulang berikutnya).
- Jika belum, tapi `h` masih muncul di `tail(L)`: ini kemunculan pertama dari nilai yang berulang, masukkan ke `L2`.
- Jika tidak keduanya: `h` unik, masukkan ke `L1`.

Prosedur utama hanya menginisialisasi lalu memanggil prosedur bantu.

```
procedure splitUnique(input L: List, output L1, L2: List)
ALGORITMA
    L1 ← NIL
    L2 ← NIL
    splitUniqueRec(L, L1, L2)

procedure splitUniqueRec(input L: List, input/output L1, L2: List)
{ I.S. L1 dan L2 sudah diinisialisasi (boleh kosong) }
KAMUS LOKAL
    h: ElType
ALGORITMA
    if isEmpty(L) then                       { Basis-0 }
        { do nothing }
    else                                     { Rekurens }
        h ← head(L)
        if findX(L2, h) then
            { sudah tercatat sebagai duplikat: lewati }
        else if findX(tail(L), h) then
            L2 ← kons●(L2, h)                { kemunculan pertama dari nilai berulang }
        else
            L1 ← kons●(L1, h)                { unik }
        splitUniqueRec(tail(L), L1, L2)
```
Penelusuran `{1,2,2,3,4,4}`: `1` → L1; `2` → L2; `2` (sudah di L2) lewati; `3` → L1; `4` → L2; `4` lewati. Hasil `L1 = {1,3}`, `L2 = {2,4}`. ✔

Catatan: `kons●` menyimpan urutan kemunculan. Jika dosen mengizinkan versi iteratif atau tanpa prosedur bantu, logika yang sama dapat dipakai dengan loop `while`.

### 1c. `mergeZigzag`
Trik: ambil `head(L1)`, lalu tukar peran `L1` dan `L2` pada pemanggilan rekursif.

```
function mergeZigzag(L1, L2: List) → List
ALGORITMA
    if isEmpty(L1) then                      { Basis-0: sisa L2 }
        → L2
    else
        → konso(head(L1), mergeZigzag(L2, tail(L1)))
```
Penelusuran `L1={1,2,3,4,5}`, `L2={6,7,8}`: `1 : mz({6,7,8},{2,3,4,5})` → `6 : mz({2,3,4,5},{7,8})` → … → `4 : mz({}, {5})` → `{5}`.
Hasil `{1,6,2,7,3,8,4,5}`. ✔

Jika L1 habis lebih dulu, sisa L2 ikut. Jika L2 habis lebih dulu, pemanggilan menukar peran sehingga sisa L1 ikut. Cek `L1={1}`, `L2={}`: `konso(1, mz({}, {}))` = `{1}`. ✔

⚠️ Basis mengembalikan `L2` apa adanya, sehingga ekor hasil **berbagi simpul** dengan `L2` (lihat bab sharing di A6). Jika soal menuntut hasil independen, ganti `→ L2` dengan `→ copy(L2)`.

---

## Soal 2 — Binary Search Tree

Selektor: `Id(P)`, `Count(P)`, `Left(P)`, `Right(P)`. Memori: asumsikan `newTreeNode(x)` menghasilkan simpul dengan `info = x` dan `Left = Right = NIL`.

### 2a. `insertBook`
```
procedure insertBook(input/output P: BSTree, input newBook: Infotype)
ALGORITMA
    if IsTreeEmpty(P) then                              { Basis-0 }
        P ← newTreeNode(newBook)
    else
        depend on newBook.id, Id(P)
            newBook.id = Id(P) : Count(P) ← Count(P) + newBook.count
            newBook.id < Id(P) : insertBook(Left(P), newBook)
            newBook.id > Id(P) : insertBook(Right(P), newBook)
```
`P` harus `input/output` karena pada basis `P` dibuat dari `NIL`, dan di cabang kiri/kanan `Left(P)` diubah lewat parameter.

⚠️ Jika `newBook.count` selalu 1, `Count(P) + newBook.count` sama dengan `+ 1`.

### 2b. `countBookPos`
Memanfaatkan sifat BST agar tidak menelusuri subpohon yang pasti di luar rentang:

```
function countBookPos(P: BSTree, idMin, idMax: integer) → integer
ALGORITMA
    if IsTreeEmpty(P) then                              { Basis-0 }
        → 0
    else
        depend on Id(P)
            Id(P) < idMin : → countBookPos(Right(P), idMin, idMax)   { kiri pasti terlalu kecil }
            Id(P) > idMax : → countBookPos(Left(P),  idMin, idMax)   { kanan pasti terlalu besar }
            else          : → 1 + countBookPos(Left(P),  idMin, idMax)
                                + countBookPos(Right(P), idMin, idMax)
```
⚠️ **"Jumlah buku" ambigu.** Versi di atas menghitung *judul unik* (simpul), konsisten dengan `findBookPos` yang berbasis simpul. Jika maksudnya total eksemplar, ganti `1 +` menjadi `Count(P) +`. Tulis asumsimu di jawaban.

### 2c. `findBookPos`
Posisi inorder (mulai dari 1) = banyak simpul yang lebih kecil + 1. Butuh `nbElmt`.

```
function findBookPos(P: BSTree, bookId: integer) → integer
KAMUS LOKAL
    r: integer
ALGORITMA
    if IsTreeEmpty(P) then                              { tidak ketemu }
        → 0
    else
        depend on bookId, Id(P)
            bookId < Id(P) : → findBookPos(Left(P), bookId)
            bookId = Id(P) : → nbElmt(Left(P)) + 1
            bookId > Id(P) :
                r ← findBookPos(Right(P), bookId)
                if r = 0 then → 0                       { jangan ditambah jika tidak ada }
                else → nbElmt(Left(P)) + 1 + r

function nbElmt(P: BSTree) → integer
    if IsTreeEmpty(P) then → 0
    else → 1 + nbElmt(Left(P)) + nbElmt(Right(P))
```
Penting: pada cabang kanan, `r = 0` harus diperiksa agar "tidak ada" tidak berubah menjadi angka positif.

---

## Soal 3 — Graf (dua list: node dan edge)

### 3a. ADT lengkap

**Definisi tipe** (directed karena ada `nodeAsal` dan `nodeTujuan`):
```
constant NIL : ...
type InfoNode : ...                   { misal integer atau string, terdefinisi }
type InfoEdge : ...                   { misal bobot, terdefinisi }
type AdrNode  : pointer to Node
type AdrEdge  : pointer to Edge
type Node  : < info: InfoNode, next: AdrNode >
type Edge  : < info: InfoEdge, next: AdrEdge, nodeAsal: AdrNode, nodeTujuan: AdrNode >
type Graph : < firstNode: AdrNode, firstEdge: AdrEdge >
```

**Konstruktor**
```
procedure CreateGraph(output G: Graph)
{ I.S. sembarang ; F.S. G kosong }
    G.firstNode ← NIL ; G.firstEdge ← NIL
```

**Manajemen memori**
```
function newNode(x: InfoNode) → AdrNode
{ alokasi; sukses: p↑.info = x, p↑.next = NIL; gagal: NIL }
procedure dealocNode(input p: AdrNode)            { I.S. p ≠ NIL ; F.S. p dikembalikan ke sistem }
function newEdge(inf: InfoEdge, asal, tujuan: AdrNode) → AdrEdge
{ sukses: info=inf, nodeAsal=asal, nodeTujuan=tujuan, next=NIL; gagal: NIL }
procedure dealocEdge(input p: AdrEdge)
```

**Pencarian** (mengembalikan *address*, bukan boolean)
```
function searchNode(G: Graph, x: InfoNode) → AdrNode
{ address node berinfo x ; NIL jika tidak ada }
function searchEdge(G: Graph, asal, tujuan: InfoNode) → AdrEdge
{ address edge dari node 'asal' ke node 'tujuan' ; NIL jika tidak ada }
```

**Penambahan**
```
procedure insertNode(input/output G: Graph, input x: InfoNode)
{ I.S. x belum ada di G ; F.S. node x menjadi elemen pertama list node (jika alokasi sukses) }
    p ← newNode(x)
    if p ≠ NIL then p↑.next ← G.firstNode ; G.firstNode ← p

procedure insertEdge(input/output G: Graph, input asal, tujuan: InfoNode, input inf: InfoEdge)
{ I.S. node asal dan tujuan sudah ada di G, edge belum ada ; F.S. edge ditambahkan di depan list edge }
    pa ← searchNode(G, asal) ; pt ← searchNode(G, tujuan)
    if (pa ≠ NIL) and (pt ≠ NIL) and (searchEdge(G, asal, tujuan) = NIL) then
        pe ← newEdge(inf, pa, pt)
        if pe ≠ NIL then pe↑.next ← G.firstEdge ; G.firstEdge ← pe
```

**Penghapusan:** `delEdge` dan `delNode` (di bawah).

### 3b. `searchEdge`
```
function searchEdge(G: Graph, asal, tujuan: InfoNode) → AdrEdge
KAMUS LOKAL
    pe: AdrEdge ; found: boolean
ALGORITMA
    pe ← G.firstEdge ; found ← false
    while (pe ≠ NIL) and (not found) do
        if (pe↑.nodeAsal↑.info = asal) and (pe↑.nodeTujuan↑.info = tujuan) then
            found ← true
        else
            pe ← pe↑.next
    → pe          { alamat edge jika ketemu, NIL jika tidak }
```
⚠️ Parameter pencarian bisa berupa info node (seperti di atas) atau address node. Jika soal memakai address, bandingkan `pe↑.nodeAsal = asal` tanpa `↑.info`.

### 3c. `delNode`
Hapus node `x` beserta **semua edge yang masuk atau keluar** dari node itu. Urutan penting: hapus edge dulu, baru node, supaya tidak ada edge yang menunjuk node yang sudah didealokasi.

```
procedure delNode(input/output G: Graph, input x: InfoNode)
KAMUS LOKAL
    pn, prevN: AdrNode
    pe, prevE, nextE: AdrEdge
ALGORITMA
    pn ← searchNode(G, x)
    if pn ≠ NIL then
        { 1. hapus semua edge yang incident dengan pn }
        pe ← G.firstEdge ; prevE ← NIL
        while pe ≠ NIL do
            nextE ← pe↑.next                         { simpan SEBELUM dealokasi }
            if (pe↑.nodeAsal = pn) or (pe↑.nodeTujuan = pn) then
                if prevE = NIL then G.firstEdge ← nextE
                else prevE↑.next ← nextE
                dealocEdge(pe)
            else
                prevE ← pe
            pe ← nextE
        { 2. lepas pn dari list node }
        if G.firstNode = pn then
            G.firstNode ← pn↑.next
        else
            prevN ← G.firstNode
            while prevN↑.next ≠ pn do prevN ← prevN↑.next
            prevN↑.next ← pn↑.next
        dealocNode(pn)
```
Poin yang dinilai:
1. `nextE` disimpan sebelum `dealocEdge`, agar tidak mengakses memori yang sudah dibebaskan.
2. `prevE` tidak maju saat edge dihapus.
3. Kasus penghapusan elemen pertama ditangani terpisah (`firstEdge`, `firstNode`).
4. Edge dibandingkan dengan address node (`= pn`).

---

## Soal 4 — Studi Kasus Film, Studio, Penayangan

Ini relasi **M-N** (film bisa tayang di banyak studio, studio menayangkan banyak film). `Penayangan` adalah **list relasi terpisah** (Alternatif 3): tiap elemen menunjuk satu film dan satu studio, plus atribut `jamTayang`.

### Helper (diberikan di soal, ini hanya gambaran realisasinya)
```
function countFilmInPenayangan(nama: string, LPenayangan: ListPenayangan) → integer
    p ← LPenayangan ; c ← 0
    while p ≠ NIL do
        if p↑.film↑.nama = nama then c ← c + 1
        p ← p↑.next
    → c
```
Perhatikan: nama film diakses lewat pointer `p↑.film↑.nama`.

### 4a. `tampilJamTayang`
```
procedure tampilJamTayang(input nama: string, input LPenayangan: ListPenayangan, input LFilm: ListFilm)
KAMUS LOKAL
    p: AdrPenayangan ; ada: boolean
ALGORITMA
    ada ← false
    p ← LPenayangan
    while p ≠ NIL do
        if p↑.film↑.nama = nama then
            output(p↑.jamTayang)
            ada ← true
        p ← p↑.next
    if not ada then output("Film tidak sedang ditayangkan")
```
`LFilm` tidak wajib dipakai untuk logika dasar. Jika ingin lebih ketat, periksa dulu apakah film ada di `LFilm`.

### 4b. `minPenayanganFilm`
Film yang **paling jarang** tayang. Telusuri **`LFilm`** (bukan `LPenayangan`), karena film yang belum pernah tayang (0 kali) tidak muncul di `LPenayangan`. Itu alasan `LFilm` dijadikan parameter. Gunakan `countFilmInPenayangan`.

```
function minPenayanganFilm(LPenayangan: ListPenayangan, LFilm: ListFilm) → AdrFilm
KAMUS LOKAL
    pf, minF: AdrFilm ; c, minC: integer
ALGORITMA
    if LFilm = NIL then
        → NIL
    else
        minF ← LFilm
        minC ← countFilmInPenayangan(LFilm↑.nama, LPenayangan)
        pf ← LFilm↑.next
        while pf ≠ NIL do
            c ← countFilmInPenayangan(pf↑.nama, LPenayangan)
            if c < minC then
                minC ← c ; minF ← pf
            pf ← pf↑.next
        → minF
```
Jika ada seri, yang ditemukan pertama dipertahankan (pakai `<`, bukan `≤`).

### 4c. `makeNewStudio`
Langkah: (1) hitung film terjarang **sebelum** menambah penayangan, (2) buat studio baru dan tambahkan ke `LStudio`, (3) buat penayangan baru (film terjarang, studio baru, `"08:00"`) dan tambahkan ke `LPenayangan`.

```
procedure makeNewStudio(input/output LStudio: ListStudio,
                        input/output LPenayangan: ListPenayangan,
                        input LFilm: ListFilm)
KAMUS LOKAL
    namaStudio: string
    ps: AdrStudio ; pp: AdrPenayangan ; f: AdrFilm
ALGORITMA
    input(namaStudio)                         { ⚠️ soal tidak memberi nama studio }
    ps ← newStudioNode(namaStudio)
    if ps ≠ NIL then
        ps↑.next ← LStudio                    { insertFirst ke list studio }
        LStudio ← ps
        f ← minPenayanganFilm(LPenayangan, LFilm)
        if f ≠ NIL then
            pp ← newPenayanganNode(f, ps, "08:00")
            if pp ≠ NIL then
                pp↑.next ← LPenayangan        { insertFirst ke list penayangan }
                LPenayangan ← pp
```
⚠️ Soal tidak menyebut nama studio baru. Alternatifnya nama dibangkitkan otomatis, misalnya "Studio " + (jumlah studio + 1). Tulis asumsimu.

---

# BAGIAN C. Checklist sebelum menulis jawaban

1. **Tulis KAMUS LOKAL dan ALGORITMA.** Pakai notasi `←` dan `→`.
2. **Tentukan basis dulu.** Basis-0 (boleh kosong) atau basis-1 (tidak boleh kosong)? Elemen netralnya apa?
3. **Fungsi atau prosedur?** Jika struktur diubah, berarti prosedur dengan parameter `input/output`.
4. **Jangan akses `NIL`.** Periksa `isEmpty` atau `≠ NIL` sebelum `l↑.info`, `l↑.next`, atau `isOneElmt(l)` yang butuh `l ≠ NIL`.
5. **Urutan pointer.** Simpan `next` sebelum dealokasi. Sambungkan simpul baru ke sisa list sebelum mengubah penyambung.
6. **Dealokasi** setiap simpul yang dibuang (kata kunci "harus didealokasi" pada soal). Tidak ada akses sesudah dealokasi.
7. **Pakai primitif/fungsi yang disediakan soal** (`findX`, `countFilmInPenayangan`, `nbElmt`). Kalau perlu helper baru, tulis spesifikasinya singkat.
8. **Pohon:** gunakan sifat BST (kiri < akar < kanan) untuk memangkas pencarian. Inorder = urutan terurut.
9. **Graf dan relasi:** edge/penayangan menyimpan **address** simpul/entitas. Akses info lewat pointer ganda (`pe↑.nodeAsal↑.info`).
10. **Tulis asumsi** di jawaban untuk bagian soal yang ambigu (ditandai ⚠️ di atas).
11. **Cek dengan contoh kecil**: list kosong, 1 elemen, banyak elemen.

---

# BAGIAN D. Latihan tambahan untuk dicoba sendiri

1. Tulis `isSorted(l)` (menaik) secara rekursif dengan basis-1.
2. Tulis `removeDuplicates(l)` yang menghapus semua duplikat (bukan hanya yang berurutan) secara rekursif.
3. BST: tulis `searchBST`, `minBST` (terkiri), `maxBST` (terkanan), dan `printInorder`.
4. BST: tulis `sumCountInRange(P, idMin, idMax)` yang menjumlahkan `Count` pada rentang.
5. Graf (dua list): tulis `delEdge(G, asal, tujuan)`, `outDegree(G, x)`, dan `isAdjacent(G, a, b)`.
6. Film: tulis `filmTerbanyak(LPenayangan, LFilm)` (kebalikan `minPenayanganFilm`) dan `hapusStudio(LStudio, LPenayangan, nama)` (hapus studio berikut semua penayangannya).
7. Rekursi: ubah `countPos` menjadi bentuk prosedur dengan akumulator.
8. Kompleksitas: tentukan Big O dari `splitUnique` dan `mergeZigzag` pada jawabanmu (petunjuk: `findX` O(n) dipanggil sebanyak n kali; `kons●` O(n) per pemanggilan).

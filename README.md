# Belajar UAS AP2 (IF2110)

Ringkasan materi dan visualisasi interaktif untuk persiapan UAS Algoritma dan Pemrograman 2:
list berkait rekursif, binary search tree, graf, dan relasi M-N.

## Cara membuka situs
Buka **https://1smam.github.io/ap2-belajar-uas/** di browser mana pun (laptop atau HP). Tidak perlu login atau instal apa pun, hanya perlu internet.

Di HP, agar mudah dibuka lagi:
- **Chrome Android:** menu ⋮ → *Tambahkan ke layar utama*.
- **Safari iPhone:** tombol Bagikan → *Tambah ke Layar Utama*.

Di layar kecil, ketuk tombol **☰** di kiri atas untuk membuka daftar tab.

## Unduh PPT
[AP2_Ringkasan_UAS.pptx](AP2_Ringkasan_UAS.pptx) berisi ringkasan 26 slide: dasar rekursi, list, pohon, graf, relasi M-N, dan pembahasan 4 soal UAS. Buka halaman file di GitHub lalu klik *Download raw file*, atau langsung dari https://1smam.github.io/ap2-belajar-uas/AP2_Ringkasan_UAS.pptx.

## Isi
- **Panduan materi**: penjelasan tiap bab, pola yang perlu dihafal, dan pembahasan 4 soal latihan (jawaban disembunyikan agar bisa dicoba dulu). Sumber: `notes.md`.
- **Tumpukan rekursi**: telusuri frame factorial, length, sum, last langkah demi langkah.
- **Lab list rekursif**: `findX`, `splitUnique`, `mergeZigzag`, `deleteX`, `reverseOnto` dengan jejak rekursi.
- **Lab BST**: `insertBook`, `countBookPos`, `findBookPos`, inorder, dengan simpul yang dikunjungi disorot.
- **Lab graf**: dua list (node dan edge), `searchEdge`, `delNode`.
- **Kuis**: 12 soal dengan penjelasan.

## Menjalankan lokal
```bash
python3 -m http.server 8000
```
Lalu buka http://localhost:8000. Situs ini statis (HTML, CSS, JS), tanpa build.

## Catatan
Pembahasan soal disusun sendiri, bukan kunci resmi. Bagian yang ambigu ditandai ⚠️ di panduan.

/* EZWOXELF — Pustaka template (isi asli buatan EZWOXELF, disesuaikan per jurusan / prodi / topik) */
(function () {
  const T = (EZ.Templates = {});
  const YEAR = new Date().getFullYear();
  const esc = EZ.esc;

  // ============ DATA ============
  // [nama jurusan, singkatan, bidang, tempat PKL, kompetensi (|), alat]
  const SMK = [
    ['Teknik Komputer dan Jaringan', 'TKJ', 'jaringan komputer dan infrastruktur TI', 'ISP, kantor dinas, perusahaan IT, warnet', 'Instalasi dan konfigurasi jaringan LAN|Perakitan dan perawatan komputer|Konfigurasi router dan access point|Crimping kabel UTP straight dan cross|Troubleshooting jaringan', 'tang crimping, LAN tester, router, switch, kabel UTP'],
    ['Rekayasa Perangkat Lunak', 'RPL', 'pengembangan perangkat lunak dan aplikasi', 'software house, startup, divisi IT perusahaan', 'Membuat halaman web dengan HTML, CSS, dan JavaScript|Mengelola basis data MySQL|Membuat aplikasi CRUD|Menguji dan memperbaiki bug aplikasi|Dokumentasi program', 'komputer, code editor, XAMPP, Git'],
    ['Desain Komunikasi Visual', 'DKV', 'desain grafis dan komunikasi visual', 'percetakan, agensi kreatif, studio desain', 'Membuat desain poster dan banner|Mendesain logo dan identitas visual|Mengedit foto produk|Menyiapkan file siap cetak|Membuat konten media sosial', 'komputer desain, pen tablet, printer, aplikasi desain'],
    ['Multimedia', 'MM', 'produksi multimedia', 'studio foto, rumah produksi, percetakan', 'Fotografi produk|Editing video|Desain grafis promosi|Pembuatan animasi sederhana|Pengelolaan konten digital', 'kamera, lighting, komputer editing'],
    ['Animasi', 'ANM', 'animasi 2D dan 3D', 'studio animasi, rumah produksi', 'Membuat storyboard|Animasi 2D frame by frame|Modeling 3D sederhana|Rendering dan compositing', 'pen tablet, komputer, aplikasi animasi'],
    ['Broadcasting dan Perfilman', 'BCF', 'penyiaran dan produksi film', 'stasiun TV, radio, rumah produksi', 'Mengoperasikan kamera video|Menata audio dan lighting|Editing program siaran|Menyusun naskah dan rundown', 'kamera video, mixer audio, lighting'],
    ['Sistem Informasi Jaringan dan Aplikasi', 'SIJA', 'sistem informasi, jaringan, dan aplikasi', 'perusahaan IT, data center, ISP', 'Administrasi server Linux|Layanan cloud dan virtualisasi|Keamanan jaringan|Pengembangan aplikasi IoT', 'server, switch, komputer, perangkat IoT'],
    ['Teknik Elektronika Industri', 'TEI', 'elektronika industri dan otomasi', 'pabrik, bengkel elektronika', 'Merangkai rangkaian elektronika|Memprogram mikrokontroler|Perawatan panel kontrol|Pengukuran dengan multimeter dan osiloskop', 'multimeter, osiloskop, solder, mikrokontroler'],
    ['Teknik Audio Video', 'TAV', 'perbaikan peralatan audio video', 'service center elektronik, toko elektronik', 'Perbaikan televisi|Perbaikan sistem audio|Instalasi sound system|Pengukuran komponen elektronika', 'solder, multimeter, osiloskop'],
    ['Teknik Instalasi Tenaga Listrik', 'TITL', 'instalasi tenaga listrik', 'PLN, kontraktor listrik, pabrik', 'Instalasi listrik penerangan|Instalasi panel distribusi|Perawatan motor listrik|Pengukuran tahanan isolasi dan pembumian', 'tang ampere, megger, obeng, tespen'],
    ['Teknik Otomasi Industri', 'TOI', 'otomasi industri', 'pabrik manufaktur, perusahaan otomasi', 'Pemrograman PLC|Instalasi sensor dan aktuator|Perawatan sistem pneumatik|Perancangan panel kontrol', 'PLC, sensor, pneumatik, laptop'],
    ['Teknik Pendinginan dan Tata Udara', 'TPTU', 'sistem pendingin dan tata udara', 'service AC, kontraktor HVAC, pabrik', 'Instalasi AC split|Perawatan dan cuci AC|Pengisian freon|Troubleshooting sistem refrigerasi', 'manifold gauge, pompa vakum, flaring tool'],
    ['Teknik Kendaraan Ringan', 'TKR', 'otomotif kendaraan ringan', 'bengkel resmi, dealer mobil, bengkel umum', 'Servis berkala kendaraan|Perawatan sistem rem|Tune up mesin bensin|Perbaikan sistem kelistrikan bodi|Pemeriksaan sistem suspensi', 'kunci-kunci, scanner OBD, jack, kompresor'],
    ['Teknik Sepeda Motor', 'TSM', 'otomotif sepeda motor', 'bengkel resmi AHASS/Yamaha, bengkel umum', 'Servis berkala sepeda motor|Perawatan sistem injeksi|Perbaikan sistem rem dan kopling|Penggantian oli dan busi', 'kunci-kunci, scanner injeksi, kompresor'],
    ['Teknik Alat Berat', 'TAB', 'perawatan alat berat', 'perusahaan tambang, kontraktor, dealer alat berat', 'Perawatan engine alat berat|Pemeriksaan sistem hidrolik|Perawatan undercarriage|Inspeksi harian unit', 'kunci torsi, pressure gauge, multimeter'],
    ['Teknik Bodi Otomotif', 'TBO', 'perbaikan dan pengecatan bodi kendaraan', 'bengkel body repair, dealer', 'Perbaikan panel bodi|Pendempulan|Pengecatan kendaraan|Poles dan finishing', 'spray gun, kompresor, amplas, dempul'],
    ['Teknik Pemesinan', 'TPM', 'pemesinan logam', 'pabrik manufaktur, bengkel bubut', 'Membubut benda kerja|Mengoperasikan mesin frais|Membaca gambar teknik|Pengukuran dengan jangka sorong dan mikrometer', 'mesin bubut, mesin frais, jangka sorong'],
    ['Teknik Pengelasan', 'TPL', 'pengelasan dan fabrikasi logam', 'bengkel las, galangan kapal, konstruksi baja', 'Pengelasan SMAW|Pengelasan GMAW/MIG|Membaca simbol las|Pemeriksaan hasil las', 'mesin las, APD las, gerinda'],
    ['Teknik Mekatronika', 'MKT', 'mekatronika', 'pabrik otomasi, perusahaan manufaktur', 'Perakitan sistem mekatronika|Pemrograman PLC dan mikrokontroler|Perawatan sistem pneumatik dan hidrolik|Troubleshooting mesin otomatis', 'PLC, sensor, motor servo, multimeter'],
    ['Teknik Konstruksi dan Perumahan', 'TKP', 'konstruksi bangunan', 'kontraktor, konsultan, dinas PUPR', 'Membaca gambar kerja|Menghitung rencana anggaran biaya|Pengawasan pekerjaan lapangan|Pengukuran dengan waterpass', 'waterpass, meteran, theodolit'],
    ['Desain Pemodelan dan Informasi Bangunan', 'DPIB', 'desain dan gambar bangunan', 'konsultan arsitek, kontraktor, dinas PUPR', 'Menggambar denah dengan CAD|Membuat model 3D bangunan|Menghitung RAB|Survei lapangan', 'komputer CAD, meteran, printer plotter'],
    ['Teknik Geomatika', 'GEO', 'survei dan pemetaan', 'BPN, konsultan pemetaan', 'Pengukuran dengan total station|Pengolahan data GPS|Pembuatan peta digital|Penggambaran situasi', 'total station, GPS, komputer GIS'],
    ['Teknik Kimia Industri', 'TKI', 'kimia industri', 'pabrik kimia, laboratorium industri', 'Pengoperasian unit proses|Analisis kualitas produk|Pengendalian proses produksi|Keselamatan kerja laboratorium', 'peralatan gelas, spektrofotometer, pH meter'],
    ['Kimia Analisis', 'KA', 'analisis kimia', 'laboratorium pengujian, industri, BPOM', 'Analisis volumetri (titrasi)|Analisis gravimetri|Analisis instrumen|Pengelolaan sampel', 'buret, neraca analitik, spektrofotometer'],
    ['Farmasi Klinis dan Komunitas', 'FKK', 'pelayanan kefarmasian', 'apotek, puskesmas, rumah sakit', 'Pelayanan resep|Penyimpanan dan penataan obat|Peracikan obat|Pencatatan stok obat', 'timbangan, mortir, etiket'],
    ['Layanan Kesehatan (Keperawatan)', 'KEP', 'layanan kesehatan', 'rumah sakit, puskesmas, klinik', 'Pengukuran tanda-tanda vital|Membantu kebutuhan dasar pasien|Pencegahan infeksi|Administrasi pasien', 'tensimeter, termometer, stetoskop'],
    ['Teknologi Laboratorium Medik', 'TLM', 'laboratorium medik', 'laboratorium klinik, rumah sakit', 'Pengambilan sampel darah|Pemeriksaan hematologi|Pemeriksaan urine|Pengelolaan alat laboratorium', 'mikroskop, sentrifus, hematology analyzer'],
    ['Akuntansi dan Keuangan Lembaga', 'AKL', 'akuntansi dan keuangan', 'kantor akuntan, bank, koperasi, perusahaan', 'Mencatat transaksi ke jurnal umum|Posting ke buku besar|Menyusun laporan keuangan|Mengelola kas kecil|Mengoperasikan aplikasi akuntansi', 'komputer, aplikasi akuntansi, kalkulator'],
    ['Perbankan dan Keuangan Mikro', 'PKM', 'perbankan', 'bank, BPR, koperasi simpan pinjam', 'Pelayanan nasabah|Administrasi tabungan|Pengolahan data kredit|Pengarsipan dokumen bank', 'komputer, mesin hitung uang, printer'],
    ['Manajemen Perkantoran dan Layanan Bisnis', 'MPLB', 'administrasi perkantoran', 'kantor pemerintah, perusahaan, sekolah', 'Mengelola surat masuk dan keluar|Pengarsipan dokumen|Melayani tamu dan telepon|Mengetik dan menyusun dokumen kantor', 'komputer, printer, mesin fotokopi'],
    ['Bisnis Digital', 'BD', 'pemasaran digital', 'toko online, UMKM, agensi digital', 'Mengelola toko online|Membuat konten pemasaran|Mengelola media sosial bisnis|Melayani pelanggan secara daring', 'komputer, kamera HP, aplikasi marketplace'],
    ['Bisnis Retail', 'BR', 'ritel dan penjualan', 'minimarket, supermarket, toko', 'Penataan barang (display)|Pelayanan kasir|Pengecekan stok|Pelayanan pelanggan', 'mesin kasir, barcode scanner'],
    ['Logistik', 'LOG', 'logistik dan pergudangan', 'perusahaan ekspedisi, gudang, pelabuhan', 'Penerimaan barang|Penyimpanan dan penataan gudang|Pengiriman barang|Administrasi logistik', 'hand pallet, barcode scanner, komputer'],
    ['Perhotelan', 'PH', 'perhotelan', 'hotel, resort, penginapan', 'Pelayanan front office|Housekeeping kamar|Pelayanan food and beverage|Penanganan reservasi', 'komputer reservasi, troli housekeeping'],
    ['Usaha Layanan Wisata', 'ULW', 'pariwisata', 'biro perjalanan, objek wisata, dinas pariwisata', 'Menyusun paket wisata|Pemanduan wisata|Reservasi tiket|Pelayanan informasi wisata', 'komputer, brosur, peta wisata'],
    ['Kuliner (Tata Boga)', 'KUL', 'pengolahan makanan', 'restoran, hotel, katering, bakery', 'Persiapan bahan makanan (mise en place)|Pengolahan hidangan kontinental dan Indonesia|Pembuatan kue dan roti|Sanitasi dan higiene dapur', 'peralatan dapur, oven, mixer'],
    ['Tata Busana', 'TB', 'tata busana', 'butik, konveksi, garmen', 'Membuat pola busana|Menjahit busana|Finishing busana|Merancang desain busana', 'mesin jahit, pita ukur, gunting kain'],
    ['Tata Kecantikan Kulit dan Rambut', 'TKKR', 'kecantikan', 'salon, klinik kecantikan, spa', 'Perawatan wajah|Perawatan dan penataan rambut|Tata rias|Perawatan tangan dan kaki', 'peralatan salon, hair dryer, kosmetik'],
    ['Seni Musik', 'SM', 'seni musik', 'studio musik, sanggar, event organizer', 'Bermain alat musik|Aransemen musik|Rekaman audio|Pertunjukan musik', 'alat musik, mixer, mikrofon'],
    ['Seni Tari', 'ST', 'seni tari', 'sanggar tari, dinas kebudayaan', 'Latihan tari tradisional|Penciptaan koreografi|Tata rias dan busana tari|Pementasan', 'kostum, sound system'],
    ['Kriya Kreatif Kayu dan Rotan', 'KKR', 'kriya kayu dan rotan', 'industri mebel, pengrajin', 'Membuat desain kriya|Pengolahan bahan kayu|Perakitan produk|Finishing produk kriya', 'pahat, gergaji, mesin bubut kayu'],
    ['Agribisnis Tanaman Pangan dan Hortikultura', 'ATPH', 'pertanian tanaman pangan dan hortikultura', 'balai benih, kebun, perusahaan agribisnis', 'Pembibitan tanaman|Pemeliharaan tanaman|Pengendalian hama dan penyakit|Panen dan pascapanen', 'cangkul, sprayer, alat ukur pH tanah'],
    ['Agribisnis Ternak Ruminansia', 'ATR', 'peternakan ruminansia', 'peternakan sapi dan kambing, dinas peternakan', 'Pemberian pakan ternak|Perawatan kesehatan ternak|Pembersihan kandang|Pencatatan produksi', 'sekop, timbangan ternak'],
    ['Agribisnis Ternak Unggas', 'ATU', 'peternakan unggas', 'peternakan ayam, perusahaan pakan', 'Manajemen pemeliharaan ayam|Vaksinasi unggas|Pemberian pakan|Pemanenan telur', 'tempat pakan, alat vaksin'],
    ['Agribisnis Pengolahan Hasil Pertanian', 'APHP', 'pengolahan hasil pertanian', 'industri pangan, UMKM olahan', 'Pengolahan hasil pertanian|Pengemasan produk|Pengujian mutu produk|Sanitasi produksi', 'peralatan pengolahan, sealer'],
    ['Agribisnis Perikanan Air Tawar', 'APAT', 'budidaya perikanan', 'balai benih ikan, tambak, dinas perikanan', 'Pembenihan ikan|Pemberian pakan|Pengelolaan kualitas air|Panen ikan', 'jaring, aerator, pH meter'],
    ['Nautika Kapal Niaga', 'NKN', 'pelayaran niaga', 'perusahaan pelayaran, pelabuhan', 'Navigasi kapal|Tugas jaga di anjungan|Keselamatan pelayaran|Penanganan muatan', 'kompas, peta laut, radar'],
    ['Teknika Kapal Niaga', 'TKN', 'permesinan kapal', 'perusahaan pelayaran, galangan kapal', 'Perawatan mesin induk kapal|Tugas jaga kamar mesin|Perawatan pompa dan kompresor|Keselamatan kerja di kapal', 'kunci-kunci, alat ukur'],
    ['Teknik Pesawat Udara', 'TPU', 'perawatan pesawat udara', 'perusahaan MRO, bandara, maskapai', 'Pemeriksaan rutin pesawat|Perawatan struktur pesawat|Pembacaan manual perawatan|Penanganan tools dan K3', 'torque wrench, tools set'],
    ['Teknik Grafika (Percetakan)', 'TG', 'grafika dan percetakan', 'percetakan, penerbit', 'Pra-cetak dan tata letak|Mengoperasikan mesin cetak|Finishing cetak|Kontrol kualitas cetak', 'mesin cetak offset, mesin potong'],
    ['Teknik Produksi Tekstil', 'TPT', 'produksi tekstil', 'pabrik tekstil, garmen', 'Proses pemintalan|Proses pertenunan|Pengendalian mutu kain|Perawatan mesin tekstil', 'mesin tenun, alat uji kain'],
    ['Teknik Energi Terbarukan', 'TET', 'energi terbarukan', 'perusahaan energi surya, PLN, dinas ESDM', 'Instalasi panel surya|Perawatan sistem PLTS|Pengukuran energi|Perancangan sistem energi', 'multimeter, panel surya, inverter'],
    ['Teknik Pengeboran Minyak dan Gas', 'TPMG', 'pengeboran migas', 'perusahaan migas, kontraktor pengeboran', 'Pengenalan peralatan pengeboran|Keselamatan kerja migas|Perawatan peralatan|Pencatatan data pengeboran', 'peralatan rig, APD'],
    ['Geologi Pertambangan', 'GP', 'geologi dan pertambangan', 'perusahaan tambang, dinas ESDM', 'Pemetaan geologi|Pengambilan sampel batuan|Analisis data eksplorasi|K3 pertambangan', 'kompas geologi, palu geologi, GPS'],
    ['Teknik Elektronika Komunikasi', 'TEK', 'elektronika komunikasi', 'perusahaan telekomunikasi, provider', 'Instalasi perangkat telekomunikasi|Pemasangan fiber optik|Pengukuran sinyal|Perawatan BTS', 'OTDR, splicer, spectrum analyzer'],
    ['Produksi dan Siaran Program Televisi', 'PSPT', 'produksi siaran televisi', 'stasiun TV, rumah produksi', 'Produksi program TV|Pengambilan gambar|Editing dan mixing|Penyusunan naskah', 'kamera, switcher, software editing'],
  ];
  // [prodi, fakultas, topik penelitian, contoh judul, metode]
  const PRODI = [
    ['Teknik Informatika', 'Fakultas Teknik', 'sistem informasi berbasis web', 'Rancang Bangun Sistem Informasi Inventaris Barang Berbasis Web pada [Nama Instansi]', 'R&D (Waterfall)'],
    ['Sistem Informasi', 'Fakultas Ilmu Komputer', 'kualitas sistem informasi dan kepuasan pengguna', 'Analisis Kepuasan Pengguna Aplikasi [Nama Aplikasi] Menggunakan Metode EUCS', 'Kuantitatif'],
    ['Ilmu Komputer', 'Fakultas Ilmu Komputer', 'machine learning untuk klasifikasi', 'Klasifikasi Sentimen Ulasan Produk Menggunakan Algoritma Naive Bayes', 'Eksperimen'],
    ['Teknik Elektro', 'Fakultas Teknik', 'sistem kendali dan otomasi', 'Rancang Bangun Sistem Monitoring Daya Listrik Berbasis IoT', 'R&D'],
    ['Teknik Mesin', 'Fakultas Teknik', 'perancangan dan efisiensi mesin', 'Analisis Efisiensi Mesin Pengering Gabah Tenaga Surya', 'Eksperimen'],
    ['Teknik Sipil', 'Fakultas Teknik', 'struktur dan manajemen konstruksi', 'Analisis Faktor Penyebab Keterlambatan Proyek Konstruksi Gedung di [Kota]', 'Kuantitatif'],
    ['Teknik Industri', 'Fakultas Teknik', 'pengendalian kualitas produksi', 'Pengendalian Kualitas Produk Menggunakan Metode Six Sigma pada [Nama Perusahaan]', 'Kuantitatif'],
    ['Arsitektur', 'Fakultas Teknik', 'perancangan bangunan berkelanjutan', 'Perancangan Pusat Kreatif Anak Muda dengan Pendekatan Arsitektur Hijau di [Kota]', 'Kualitatif'],
    ['Teknik Kimia', 'Fakultas Teknik', 'proses dan pengolahan bahan', 'Pembuatan Bioplastik dari Pati Singkong dengan Penambahan Gliserol', 'Eksperimen'],
    ['Teknik Lingkungan', 'Fakultas Teknik', 'pengelolaan limbah', 'Efektivitas Pengolahan Limbah Cair Tahu Menggunakan Metode Fitoremediasi', 'Eksperimen'],
    ['Manajemen', 'Fakultas Ekonomi dan Bisnis', 'pemasaran dan perilaku konsumen', 'Pengaruh Kualitas Produk dan Harga terhadap Keputusan Pembelian pada [Nama Usaha]', 'Kuantitatif'],
    ['Akuntansi', 'Fakultas Ekonomi dan Bisnis', 'akuntansi keuangan dan perpajakan', 'Pengaruh Profitabilitas dan Ukuran Perusahaan terhadap Nilai Perusahaan Manufaktur di BEI', 'Kuantitatif'],
    ['Ekonomi Pembangunan', 'Fakultas Ekonomi dan Bisnis', 'pertumbuhan ekonomi daerah', 'Analisis Pengaruh Investasi dan Tenaga Kerja terhadap Pertumbuhan Ekonomi [Provinsi]', 'Kuantitatif'],
    ['Ekonomi Syariah', 'Fakultas Ekonomi dan Bisnis Islam', 'keuangan syariah', 'Pengaruh Literasi Keuangan Syariah terhadap Minat Menabung di Bank Syariah', 'Kuantitatif'],
    ['Perbankan Syariah', 'Fakultas Ekonomi dan Bisnis Islam', 'produk perbankan syariah', 'Analisis Penerapan Akad Murabahah pada Pembiayaan di [Nama Bank]', 'Kualitatif'],
    ['Administrasi Bisnis', 'Fakultas Ilmu Administrasi', 'manajemen bisnis', 'Pengaruh Disiplin Kerja terhadap Kinerja Karyawan pada [Nama Perusahaan]', 'Kuantitatif'],
    ['Administrasi Publik', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'pelayanan publik', 'Kualitas Pelayanan Publik di Kantor [Nama Instansi]', 'Kualitatif'],
    ['Ilmu Komunikasi', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'media dan komunikasi', 'Strategi Komunikasi Pemasaran Digital [Nama Brand] melalui Instagram', 'Kualitatif'],
    ['Hubungan Internasional', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'diplomasi dan kerja sama internasional', 'Diplomasi Budaya Indonesia melalui Kuliner di Kawasan Asia Tenggara', 'Kualitatif'],
    ['Ilmu Pemerintahan', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'tata kelola pemerintahan', 'Implementasi Kebijakan Pemerintahan Desa Berbasis Digital di [Nama Desa]', 'Kualitatif'],
    ['Sosiologi', 'Fakultas Ilmu Sosial dan Ilmu Politik', 'perubahan sosial masyarakat', 'Dampak Media Sosial terhadap Interaksi Sosial Remaja di [Kota]', 'Kualitatif'],
    ['Psikologi', 'Fakultas Psikologi', 'kesejahteraan psikologis', 'Hubungan Dukungan Sosial dengan Stres Akademik pada Mahasiswa Tingkat Akhir', 'Kuantitatif'],
    ['Ilmu Hukum', 'Fakultas Hukum', 'perlindungan hukum', 'Perlindungan Hukum terhadap Konsumen dalam Transaksi Jual Beli Online', 'Yuridis Normatif'],
    ['Hukum Keluarga Islam', 'Fakultas Syariah', 'hukum keluarga', 'Tinjauan Hukum Islam terhadap Praktik Pembagian Harta Warisan di [Nama Daerah]', 'Kualitatif'],
    ['Pendidikan Guru Sekolah Dasar', 'Fakultas Keguruan dan Ilmu Pendidikan', 'model pembelajaran di SD', 'Penerapan Model Problem Based Learning untuk Meningkatkan Hasil Belajar Matematika Siswa Kelas IV', 'PTK'],
    ['Pendidikan Matematika', 'Fakultas Keguruan dan Ilmu Pendidikan', 'pembelajaran matematika', 'Pengaruh Media Pembelajaran Interaktif terhadap Pemahaman Konsep Matematika Siswa SMP', 'Kuantitatif'],
    ['Pendidikan Bahasa Indonesia', 'Fakultas Keguruan dan Ilmu Pendidikan', 'keterampilan berbahasa', 'Peningkatan Keterampilan Menulis Teks Eksposisi melalui Metode Mind Mapping', 'PTK'],
    ['Pendidikan Bahasa Inggris', 'Fakultas Keguruan dan Ilmu Pendidikan', 'English language teaching', 'The Effectiveness of Using Podcasts to Improve Students’ Listening Skills', 'Kuantitatif'],
    ['Pendidikan Biologi', 'Fakultas Keguruan dan Ilmu Pendidikan', 'pembelajaran biologi', 'Pengembangan Modul Biologi Berbasis Inkuiri pada Materi Ekosistem', 'R&D (ADDIE)'],
    ['Pendidikan Fisika', 'Fakultas Keguruan dan Ilmu Pendidikan', 'pembelajaran fisika', 'Pengaruh Praktikum Virtual terhadap Keterampilan Proses Sains Siswa', 'Kuantitatif'],
    ['Pendidikan Kimia', 'Fakultas Keguruan dan Ilmu Pendidikan', 'pembelajaran kimia', 'Pengembangan E-Modul Kimia Berbasis Kontekstual pada Materi Larutan', 'R&D'],
    ['Pendidikan Agama Islam', 'Fakultas Tarbiyah', 'pendidikan karakter', 'Peran Guru PAI dalam Pembentukan Karakter Religius Siswa di [Nama Sekolah]', 'Kualitatif'],
    ['Pendidikan Anak Usia Dini', 'Fakultas Keguruan dan Ilmu Pendidikan', 'perkembangan anak usia dini', 'Meningkatkan Kemampuan Motorik Halus Anak melalui Kegiatan Kolase', 'PTK'],
    ['Bimbingan dan Konseling', 'Fakultas Keguruan dan Ilmu Pendidikan', 'layanan konseling', 'Efektivitas Konseling Kelompok untuk Meningkatkan Kepercayaan Diri Siswa', 'Eksperimen'],
    ['Pendidikan Jasmani', 'Fakultas Ilmu Keolahragaan', 'pembelajaran olahraga', 'Pengaruh Latihan Plyometric terhadap Daya Ledak Otot Tungkai Atlet Bola Voli', 'Eksperimen'],
    ['Kedokteran', 'Fakultas Kedokteran', 'kesehatan masyarakat dan klinis', 'Hubungan Pola Makan dengan Kejadian Gastritis pada Mahasiswa', 'Kuantitatif'],
    ['Keperawatan', 'Fakultas Ilmu Kesehatan', 'asuhan keperawatan', 'Hubungan Tingkat Pengetahuan dengan Kepatuhan Minum Obat Pasien Hipertensi', 'Kuantitatif'],
    ['Kebidanan', 'Fakultas Ilmu Kesehatan', 'kesehatan ibu dan anak', 'Hubungan Pengetahuan Ibu tentang Gizi dengan Status Gizi Balita', 'Kuantitatif'],
    ['Farmasi', 'Fakultas Farmasi', 'farmakologi dan bahan alam', 'Uji Aktivitas Antibakteri Ekstrak Daun Sirih terhadap Bakteri Staphylococcus aureus', 'Eksperimen'],
    ['Kesehatan Masyarakat', 'Fakultas Kesehatan Masyarakat', 'promosi kesehatan', 'Faktor-faktor yang Berhubungan dengan Perilaku Merokok pada Remaja', 'Kuantitatif'],
    ['Gizi', 'Fakultas Ilmu Kesehatan', 'gizi masyarakat', 'Hubungan Asupan Zat Besi dengan Kejadian Anemia pada Remaja Putri', 'Kuantitatif'],
    ['Agroteknologi', 'Fakultas Pertanian', 'budidaya tanaman', 'Pengaruh Pemberian Pupuk Organik Cair terhadap Pertumbuhan Tanaman Cabai', 'Eksperimen'],
    ['Agribisnis', 'Fakultas Pertanian', 'usaha tani', 'Analisis Pendapatan dan Kelayakan Usaha Tani Padi di [Nama Desa]', 'Kuantitatif'],
    ['Peternakan', 'Fakultas Peternakan', 'produksi ternak', 'Pengaruh Penambahan Probiotik dalam Pakan terhadap Pertambahan Bobot Ayam Broiler', 'Eksperimen'],
    ['Ilmu Perikanan', 'Fakultas Perikanan dan Kelautan', 'budidaya perikanan', 'Pengaruh Padat Tebar terhadap Pertumbuhan Ikan Nila pada Sistem Bioflok', 'Eksperimen'],
    ['Desain Komunikasi Visual', 'Fakultas Seni dan Desain', 'desain dan identitas visual', 'Perancangan Identitas Visual UMKM [Nama Usaha] sebagai Upaya Meningkatkan Brand Awareness', 'Kualitatif'],
    ['Sastra Inggris', 'Fakultas Ilmu Budaya', 'analisis karya sastra', 'An Analysis of Moral Values in the Novel [Judul Novel]', 'Kualitatif'],
    ['Sastra Indonesia', 'Fakultas Ilmu Budaya', 'kajian sastra', 'Nilai-nilai Pendidikan Karakter dalam Novel [Judul Novel]', 'Kualitatif'],
    ['Pariwisata', 'Fakultas Pariwisata', 'pengembangan destinasi wisata', 'Strategi Pengembangan Desa Wisata [Nama Desa] Berbasis Masyarakat', 'Kualitatif'],
    ['Statistika', 'Fakultas MIPA', 'pemodelan statistik', 'Pemodelan Faktor yang Memengaruhi Kemiskinan Menggunakan Regresi Logistik', 'Kuantitatif'],
    ['Matematika', 'Fakultas MIPA', 'matematika terapan', 'Penerapan Algoritma Dijkstra dalam Penentuan Rute Terpendek Distribusi Barang', 'Studi Literatur & Terapan'],
    ['Biologi', 'Fakultas MIPA', 'keanekaragaman hayati', 'Keanekaragaman Jenis Kupu-kupu di Kawasan [Nama Taman/Hutan]', 'Deskriptif Eksploratif'],
  ];
  const MAKALAH = [
    ['Pendidikan Pancasila', ['Pancasila sebagai Dasar Negara', 'Nilai-nilai Pancasila dalam Kehidupan Sehari-hari', 'Sejarah Lahirnya Pancasila', 'Pancasila sebagai Ideologi Terbuka', 'Bhinneka Tunggal Ika', 'Hak dan Kewajiban Warga Negara', 'Demokrasi di Indonesia', 'Otonomi Daerah']],
    ['Bahasa Indonesia', ['Ejaan Bahasa Indonesia (EYD)', 'Teks Eksposisi', 'Kalimat Efektif', 'Karya Tulis Ilmiah', 'Teks Negosiasi', 'Majas dan Gaya Bahasa', 'Sejarah Bahasa Indonesia']],
    ['Sejarah', ['Proklamasi Kemerdekaan Indonesia', 'Kerajaan Majapahit', 'Kerajaan Sriwijaya', 'Masa Penjajahan Belanda', 'Sumpah Pemuda', 'Reformasi 1998', 'Pertempuran 10 November', 'Kerajaan Islam di Indonesia']],
    ['Biologi', ['Sistem Pencernaan Manusia', 'Sel dan Struktur Sel', 'Ekosistem', 'Fotosintesis', 'Sistem Peredaran Darah', 'Pencemaran Lingkungan', 'Bioteknologi', 'Virus dan Bakteri', 'Sistem Reproduksi Tumbuhan']],
    ['Kimia', ['Ikatan Kimia', 'Larutan Asam dan Basa', 'Sistem Periodik Unsur', 'Reaksi Redoks', 'Hidrokarbon dan Minyak Bumi', 'Laju Reaksi']],
    ['Fisika', ['Hukum Newton tentang Gerak', 'Energi Terbarukan', 'Listrik Dinamis', 'Gelombang dan Bunyi', 'Optik dan Cahaya', 'Pemanasan Global']],
    ['Ekonomi', ['Inflasi di Indonesia', 'Pasar dan Mekanisme Harga', 'Koperasi Indonesia', 'Kebijakan Moneter dan Fiskal', 'Perdagangan Internasional', 'Ekonomi Kreatif', 'UMKM dan Perekonomian Nasional']],
    ['Geografi', ['Bencana Alam di Indonesia', 'Mitigasi Bencana', 'Sumber Daya Alam', 'Dinamika Penduduk', 'Perubahan Iklim']],
    ['Sosiologi', ['Interaksi Sosial', 'Perubahan Sosial', 'Konflik Sosial', 'Kenakalan Remaja', 'Mobilitas Sosial']],
    ['Pendidikan Agama Islam', ['Akhlak Terpuji', 'Rukun Iman', 'Zakat, Infak, dan Sedekah', 'Sejarah Dakwah Nabi Muhammad SAW', 'Toleransi Antarumat Beragama', 'Etos Kerja dalam Islam']],
    ['Informatika', ['Kecerdasan Buatan (Artificial Intelligence)', 'Keamanan Siber', 'Internet of Things', 'Etika Bermedia Sosial', 'Algoritma dan Pemrograman', 'Big Data', 'Jaringan Komputer']],
    ['Kesehatan', ['Bahaya Narkoba bagi Remaja', 'Pola Hidup Sehat', 'Stunting di Indonesia', 'Kesehatan Mental Remaja', 'Bahaya Merokok', 'Gizi Seimbang']],
    ['Kewirausahaan', ['Peluang Usaha di Era Digital', 'Strategi Pemasaran Online', 'Menyusun Rencana Bisnis', 'Etika Bisnis', 'Manajemen Keuangan Usaha Kecil']],
    ['Manajemen', ['Manajemen Sumber Daya Manusia', 'Kepemimpinan dalam Organisasi', 'Motivasi Kerja', 'Manajemen Strategik', 'Perilaku Organisasi']],
    ['Hukum', ['Hukum Pidana di Indonesia', 'Hak Asasi Manusia', 'Hukum Perdata', 'Perlindungan Konsumen', 'Korupsi dan Pencegahannya']],
    ['Lingkungan', ['Pengelolaan Sampah Plastik', 'Deforestasi dan Dampaknya', 'Pencemaran Air', 'Daur Ulang Sampah', 'Konservasi Alam']],
  ];
  const PRAKTIKUM = [
    ['Kimia', 'Titrasi Asam Basa', 'buret, statif, erlenmeyer, pipet volume', 'NaOH 0,1 M, HCl, indikator fenolftalein'], ['Kimia', 'Uji Daya Hantar Listrik Larutan', 'alat uji elektrolit, gelas kimia', 'larutan garam, gula, cuka, air'], ['Kimia', 'Laju Reaksi', 'gelas kimia, stopwatch, termometer', 'Na2S2O3, HCl'], ['Kimia', 'Pembuatan Sabun', 'gelas kimia, pengaduk, pemanas', 'minyak kelapa, NaOH'], ['Kimia', 'Uji Asam Basa dengan Indikator Alami', 'tabung reaksi, mortar', 'kunyit, kubis ungu, larutan uji'], ['Kimia', 'Reaksi Eksoterm dan Endoterm', 'termometer, gelas kimia', 'NaOH, NH4Cl, air'],
    ['Biologi', 'Pengamatan Sel Tumbuhan', 'mikroskop, kaca preparat', 'bawang merah, aquades'], ['Biologi', 'Uji Kandungan Makanan', 'tabung reaksi, pipet', 'reagen Benedict, Biuret, lugol'], ['Biologi', 'Fotosintesis pada Hydrilla', 'gelas kimia, corong, tabung reaksi', 'Hydrilla, air, NaHCO3'], ['Biologi', 'Pengamatan Mikroorganisme', 'mikroskop, cawan petri', 'air kolam, media agar'], ['Biologi', 'Osmosis pada Kentang', 'pisau, gelas, timbangan', 'kentang, larutan garam'], ['Biologi', 'Pertumbuhan Kecambah', 'pot, penggaris', 'biji kacang hijau, kapas, air'],
    ['Fisika', 'Gerak Lurus Berubah Beraturan', 'ticker timer, troli, papan luncur', 'pita kertas'], ['Fisika', 'Hukum Ohm', 'multimeter, resistor, catu daya', 'kabel penghubung'], ['Fisika', 'Bandul Sederhana', 'statif, benang, beban, stopwatch', '-'], ['Fisika', 'Hukum Hooke pada Pegas', 'statif, pegas, beban, mistar', '-'], ['Fisika', 'Pembiasan Cahaya', 'kaca plan paralel, laser, busur', 'kertas'], ['Fisika', 'Kalor Jenis Zat', 'kalorimeter, termometer, pemanas', 'air, logam'],
    ['Komputer', 'Instalasi Sistem Operasi', 'komputer, flashdisk bootable', 'file ISO'], ['Komputer', 'Pemrograman Dasar Percabangan', 'komputer, code editor', '-'], ['Komputer', 'Konfigurasi Jaringan Sederhana', 'komputer, switch, kabel UTP', '-'], ['Komputer', 'Basis Data dengan SQL', 'komputer, DBMS', '-'],
    ['Elektronika', 'Rangkaian Seri dan Paralel', 'multimeter, project board', 'resistor, LED, baterai'], ['Elektronika', 'Karakteristik Dioda', 'multimeter, catu daya', 'dioda, resistor'], ['Elektronika', 'Arduino: Lampu Lalu Lintas', 'Arduino Uno, breadboard', 'LED, resistor, kabel jumper'],
    ['Tata Boga', 'Pembuatan Roti Manis', 'mixer, oven, loyang', 'tepung terigu, ragi, gula, telur, mentega'], ['Tata Boga', 'Pengolahan Hidangan Nusantara', 'kompor, wajan, panci', 'bahan sesuai resep'],
    ['Akuntansi', 'Siklus Akuntansi Perusahaan Jasa', 'komputer, kalkulator', 'data transaksi'], ['Akuntansi', 'Rekonsiliasi Bank', 'komputer, kalkulator', 'rekening koran, buku kas'],
    ['Otomotif', 'Servis Berkala Sepeda Motor', 'kunci set, obeng, feeler gauge', 'oli, busi'], ['Otomotif', 'Pemeriksaan Sistem Rem', 'kunci set, jangka sorong', 'minyak rem'],
    ['Teknik Sipil', 'Uji Kuat Tekan Beton', 'mesin uji tekan, cetakan silinder', 'semen, pasir, kerikil, air'], ['Teknik Sipil', 'Pengukuran dengan Waterpass', 'waterpass, rambu ukur, statif', '-'],
    ['Farmasi', 'Pembuatan Salep', 'mortir, stamper, timbangan', 'vaselin, zat aktif'], ['Mikrobiologi', 'Pewarnaan Gram', 'mikroskop, ose, bunsen', 'kristal violet, lugol, safranin'],
  ];
  const USAHA = ['Toko Kelontong', 'Warung Makan', 'Kafe & Kopi', 'Laundry', 'Bengkel Motor', 'Konveksi', 'Toko Online', 'Salon Kecantikan', 'Percetakan', 'Katering', 'Toko Bangunan', 'Jasa Service HP', 'Bimbingan Belajar', 'Rental Mobil', 'Apotek', 'Toko Kue', 'Peternakan Ayam', 'Pertanian Sayur', 'Minimarket', 'Fotokopi & ATK', 'Barbershop', 'Distro Pakaian', 'Jasa Desain', 'Toko Elektronik', 'Koperasi Sekolah', 'Kantin Sekolah', 'Usaha Frozen Food', 'Toko Bunga', 'Jasa Ekspedisi', 'Homestay'];
  const MAPEL = ['Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 'IPA', 'IPS', 'Fisika', 'Kimia', 'Biologi', 'Ekonomi', 'Sejarah', 'Geografi', 'Sosiologi', 'PPKn', 'Pendidikan Agama', 'PJOK', 'Seni Budaya', 'Informatika', 'Prakarya', 'Bahasa Jawa', 'Bahasa Sunda', 'Kejuruan', 'Matematika Wajib', 'Produk Kreatif & Kewirausahaan', 'Bahasa Arab', 'Akuntansi'];
  const POSISI = ['Admin Kantor', 'Staf Gudang', 'Kasir', 'Operator Produksi', 'Teknisi Komputer', 'Programmer', 'Desainer Grafis', 'Staf Keuangan', 'Sales / Marketing', 'Customer Service', 'Mekanik', 'Guru', 'Perawat', 'Barista', 'Driver'];
  const KEGIATAN = ['Peringatan HUT RI ke-' + (YEAR - 1945), 'Pentas Seni Sekolah', 'Bazar Kewirausahaan', 'Seminar Motivasi', 'Bakti Sosial', 'Lomba Kebersihan Kelas', 'Class Meeting', 'Pelatihan Jurnalistik', 'Studi Tour', 'Donor Darah', 'Peringatan Maulid Nabi', 'Pesantren Kilat Ramadan', 'Turnamen Futsal', 'Pelatihan Desain Grafis', 'Workshop Kewirausahaan', 'Penanaman Pohon', 'Lomba Cerdas Cermat', 'Pengajian Akbar', 'Festival Budaya', 'Pelatihan Public Speaking', 'Pelantikan OSIS', 'MPLS Siswa Baru', 'Perpisahan Kelas XII', 'Webinar Teknologi', 'Pembukaan Usaha (UMKM)'];
  const SURAT = [
    ['Surat Izin Tidak Masuk Sekolah', 'izin'], ['Surat Izin Tidak Masuk Kerja', 'izinkerja'], ['Surat Undangan Rapat', 'undangan'], ['Surat Undangan Acara', 'undanganacara'], ['Surat Pernyataan', 'pernyataan'], ['Surat Kuasa', 'kuasa'],
    ['Surat Pengunduran Diri', 'resign'], ['Surat Keterangan Aktif', 'keterangan'], ['Surat Rekomendasi', 'rekomendasi'], ['Surat Permohonan Sponsor', 'sponsor'], ['Surat Peminjaman Tempat', 'pinjam'], ['Surat Pemberitahuan', 'pemberitahuan'],
    ['Surat Keterangan Domisili', 'domisili'], ['Surat Perjanjian Jual Beli', 'jualbeli'], ['Surat Perjanjian Sewa Rumah', 'sewa'], ['Surat Tugas', 'tugas'], ['Berita Acara', 'beritaacara'], ['Surat Keterangan Selesai PKL', 'selesaipkl'], ['Surat Balasan Penerimaan PKL', 'balasanpkl'], ['Surat Permohonan Izin Penelitian', 'penelitian'],
  ];

  // ============ PEMBANTU HTML ============
  const P = (t, st = '') => `<p${st ? ` style="${st}"` : ''}>${t}</p>`;
  const C = (t, size, bold = true, extra = '') => `<p style="text-align:center;text-indent:0;${extra}">${bold ? '<b>' : ''}${size ? `<span style="font-size:${size}pt">` : ''}${t}${size ? '</span>' : ''}${bold ? '</b>' : ''}</p>`;
  const NI = (t, extra = '') => `<p style="text-indent:0;${extra}">${t}</p>`;
  const H1 = (t, nonum) => `<h1${nonum ? ' data-nonum=""' : ''}>${t}</h1>`;
  const H2 = (t) => `<h2>${t}</h2>`, H3 = (t) => `<h3>${t}</h3>`;
  const UL = (a) => '<ul>' + a.map((x) => `<li>${x}</li>`).join('') + '</ul>';
  const OL = (a) => '<ol>' + a.map((x) => `<li>${x}</li>`).join('') + '</ol>';
  const BR = '<p><br></p>';
  const TABLE = (head, rows, cls = 'gray') => `<table class="ez-table t-${cls}"><tbody>${head ? '<tr>' + head.map((x) => `<th>${x}</th>`).join('') + '</tr>' : ''}${rows.map((r) => '<tr>' + r.map((x) => `<td>${x === '' ? '<br>' : x}</td>`).join('') + '</tr>').join('')}</tbody></table>`;
  const KV = (pairs) => `<table class="ez-table t-none"><tbody>${pairs.map(([k, v]) => `<tr><td style="width:38%">${k}</td><td>: ${v}</td></tr>`).join('')}</tbody></table>`;
  const CAP = (t, kind = 'tabel') => `<p class="ez-caption" data-cap="${kind}">${t}</p>`;
  const SIGN2 = (l1, n1, l2, n2, place = true) => `<table class="ez-sign"><tbody><tr><td>${l1}<br><br><br><br><br><u><b>${n1}</b></u><br>NIP. ....................</td><td>${place ? '[Kota], [Tanggal Bulan Tahun]<br>' : ''}${l2}<br><br><br><br><br><u><b>${n2}</b></u><br>${/Siswa|Penulis|Penyusun|Mahasiswa|Pemohon|Hormat/.test(l2) ? 'NIS/NIM. ....................' : 'NIP. ....................'}</td></tr></tbody></table>`;
  const SIGN1R = (l, n) => `<table class="ez-sign"><tbody><tr><td></td><td>[Kota], [Tanggal Bulan Tahun]<br>${l}<br><br><br><br><br><u><b>${n}</b></u></td></tr></tbody></table>`;
  const TOC = '<div class="ez-toc-head" contenteditable="false">DAFTAR ISI</div>';
  let logoUrl = null;
  function logo(label = 'LOGO') {
    if (logoUrl) return `<p class="ez-img" style="text-align:center"><img src="${logoUrl}" style="width:30%"></p>`;
    const c = document.createElement('canvas'); c.width = c.height = 400; const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 400); g.strokeStyle = '#1e3a8a'; g.lineWidth = 14; g.beginPath(); g.arc(200, 200, 180, 0, 7); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.arc(200, 200, 150, 0, 7); g.stroke(); g.fillStyle = '#1e3a8a'; g.font = 'bold 54px Arial'; g.textAlign = 'center'; g.fillText(label, 200, 190); g.font = '26px Arial'; g.fillText('ganti dengan', 200, 235); g.fillText('logo sekolah', 200, 268);
    logoUrl = c.toDataURL('image/png'); return logo(label);
  }
  // pembuat halaman: setiap page() = halaman baru (pemisah halaman)
  function Book() { const pages = []; let cur = null; return { page() { cur = { hard: pages.length > 0, html: '' }; pages.push(cur); return this; }, add(...h) { if (!cur) this.page(); cur.html += h.join(''); return this; }, pages }; }
  const REPORT = (extra = {}) => ({ ...EZ.Doc.defaults(), ...EZ.clone(EZ.Doc.STANDARD), numbering: 'bab', h1NewPage: true, footer: { ...EZ.Doc.defaults().footer, pageNum: true, numAlign: 'center', roman: -1, hideFirst: true, on: false }, ...extra });
  const KP = (who = 'penulis') => [P(`Puji syukur ${who} panjatkan ke hadirat Tuhan Yang Maha Esa karena atas rahmat dan karunia-Nya ${who} dapat menyelesaikan karya tulis ini tepat pada waktunya.`), P(`Dalam penyusunan karya tulis ini, ${who} mendapat banyak bantuan, bimbingan, dan dukungan dari berbagai pihak. Oleh karena itu, ${who} mengucapkan terima kasih kepada:`), OL(['[Nama], selaku Kepala Sekolah / Dekan.', '[Nama], selaku pembimbing yang telah memberikan arahan.', '[Nama], selaku pembimbing lapangan / penguji.', 'Orang tua dan keluarga yang selalu memberikan doa dan dukungan.', 'Teman-teman serta semua pihak yang telah membantu.']), P(`${who[0].toUpperCase() + who.slice(1)} menyadari bahwa karya tulis ini masih jauh dari sempurna. Oleh karena itu, kritik dan saran yang membangun sangat ${who} harapkan. Semoga karya tulis ini bermanfaat bagi pembaca.`), SIGN1R('', 'Penulis')].join('');

  // ============ GENERATOR DOKUMEN ============
  function cover(b, lines, by, footer) {
    b.page().add(BR, ...lines, BR, logo(), BR, C('Disusun oleh:', 12, false), KV(by).replace('t-none"', 't-none" style="width:70%;margin:0 auto"'), BR, ...footer);
  }
  function lapPkl(m) {
    const [jur, sg, bid, tmp, kom, alat] = m; const ks = kom.split('|');
    const b = Book();
    cover(b, [C('LAPORAN PRAKTIK KERJA LAPANGAN (PKL)', 16), C('DI [NAMA PERUSAHAAN / INSTANSI]', 14), C('Disusun untuk memenuhi salah satu syarat kelulusan<br>Program Keahlian ' + jur, 12, false)],
      [['Nama', '[Nama Siswa]'], ['NIS / NISN', '[Nomor Induk]'], ['Kelas', 'XII ' + sg + ' [1]']],
      [C('PROGRAM KEAHLIAN ' + jur.toUpperCase(), 13), C('SMK [NAMA SEKOLAH]', 14), C('[KOTA / KABUPATEN]', 13), C('TAHUN ' + YEAR, 13)]);
    b.page().add(H1('LEMBAR PENGESAHAN', true), P(`Laporan Praktik Kerja Lapangan (PKL) yang dilaksanakan di [Nama Perusahaan] mulai tanggal [tanggal mulai] sampai dengan [tanggal selesai] telah diperiksa dan disahkan oleh:`), KV([['Nama', '[Nama Siswa]'], ['NIS', '[Nomor Induk]'], ['Program Keahlian', jur], ['Tempat PKL', '[Nama Perusahaan]']]), SIGN2('Pembimbing Sekolah', '[Nama Guru Pembimbing]', 'Pembimbing Industri', '[Nama Pembimbing Industri]'), C('Mengetahui,<br>Kepala SMK [Nama Sekolah]<br><br><br><br><br><u>[Nama Kepala Sekolah]</u><br>NIP. ....................', 0, false));
    b.add(H1('KATA PENGANTAR', true), KP());
    b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'),
      P(`Praktik Kerja Lapangan (PKL) merupakan bagian dari kurikulum Sekolah Menengah Kejuruan (SMK) yang wajib diikuti oleh setiap peserta didik. Melalui PKL, siswa memperoleh pengalaman kerja nyata di dunia usaha dan dunia industri (DUDI) sesuai dengan program keahlian yang dipelajari di sekolah.`),
      P(`Program Keahlian ${jur} menyiapkan lulusan yang kompeten di bidang ${bid}. Kebutuhan dunia kerja terhadap tenaga terampil di bidang ini terus meningkat, sehingga siswa perlu dibekali pengalaman langsung di tempat kerja seperti ${tmp}. Oleh karena itu, penulis melaksanakan PKL di [Nama Perusahaan] untuk menerapkan dan mengembangkan keterampilan yang telah dipelajari.`),
      H2('Tujuan PKL'), UL([`Menerapkan ilmu dan keterampilan ${bid} yang diperoleh di sekolah.`, 'Mengenal dan beradaptasi dengan lingkungan dunia kerja.', 'Menumbuhkan sikap disiplin, tanggung jawab, dan etos kerja profesional.', 'Memperoleh pengalaman kerja sebagai bekal memasuki dunia kerja.']),
      H2('Manfaat PKL'), H3('Bagi Siswa'), P('Siswa memperoleh pengalaman kerja nyata, meningkatkan kompetensi, serta membangun relasi dengan dunia industri.'), H3('Bagi Sekolah'), P('Sekolah dapat menjalin kerja sama dengan dunia usaha dan industri serta mengevaluasi kesesuaian kurikulum dengan kebutuhan kerja.'), H3('Bagi Perusahaan'), P('Perusahaan mendapat bantuan tenaga kerja serta berkesempatan menilai calon tenaga kerja yang potensial.'),
      H2('Waktu dan Tempat Pelaksanaan'), KV([['Nama Perusahaan', '[Nama Perusahaan / Instansi]'], ['Alamat', '[Alamat lengkap]'], ['Waktu Pelaksanaan', '[Tanggal mulai] s.d. [Tanggal selesai]'], ['Jam Kerja', '[08.00 – 16.00 WIB]']]));
    b.add(H1('PROFIL PERUSAHAAN'), H2('Sejarah Singkat Perusahaan'), P('[Nama Perusahaan] didirikan pada tahun [tahun] oleh [nama pendiri]. Perusahaan ini bergerak di bidang ' + bid + ' dan telah melayani banyak pelanggan di wilayah [kota/daerah]. Seiring berjalannya waktu, perusahaan terus berkembang dengan menambah layanan dan tenaga kerja.'),
      H2('Visi dan Misi'), H3('Visi'), P('“[Tuliskan visi perusahaan]”'), H3('Misi'), OL(['[Misi pertama]', '[Misi kedua]', '[Misi ketiga]']),
      H2('Struktur Organisasi'), P('Struktur organisasi [Nama Perusahaan] adalah sebagai berikut:'), TABLE(['Jabatan', 'Nama'], [['Pimpinan / Direktur', '[Nama]'], ['Manajer / Kepala Bagian', '[Nama]'], ['Supervisor', '[Nama]'], ['Staf / Teknisi', '[Nama]']]), CAP('Struktur organisasi perusahaan'),
      H2('Bidang Usaha'), P(`[Nama Perusahaan] bergerak di bidang ${bid}. Layanan utama yang diberikan meliputi [sebutkan layanan/produk utama].`));
    b.add(H1('KEGIATAN PKL'), H2('Kegiatan yang Dilaksanakan'), P('Selama melaksanakan PKL, penulis mengerjakan berbagai kegiatan. Ringkasan kegiatan dapat dilihat pada tabel berikut.'), CAP('Ringkasan kegiatan PKL'),
      TABLE(['No', 'Minggu ke-', 'Kegiatan'], ks.map((k, i) => [i + 1, i + 1, k]).concat([[ks.length + 1, ks.length + 1, '[Kegiatan lainnya]']])),
      H2('Uraian Kompetensi yang Dipelajari'),
      ...ks.map((k) => H3(k) + P(`Kegiatan ${k.toLowerCase()} dilakukan di bawah bimbingan pembimbing industri. Alat yang digunakan antara lain ${alat}. Langkah kerja yang dilakukan:`) + OL(['Menyiapkan alat, bahan, dan alat pelindung diri (APD).', 'Memeriksa kondisi awal sesuai prosedur.', `Melaksanakan pekerjaan ${k.toLowerCase()} sesuai standar operasional prosedur (SOP).`, 'Memeriksa hasil kerja dan melaporkan kepada pembimbing.', 'Merapikan kembali alat dan tempat kerja.'])),
      H2('Kendala dan Solusi'), TABLE(['No', 'Kendala', 'Solusi'], [['1', '[Kendala yang dihadapi]', '[Solusi yang dilakukan]'], ['2', 'Belum terbiasa dengan peralatan di tempat kerja', 'Bertanya kepada pembimbing dan banyak berlatih'], ['3', '[Kendala lain]', '[Solusi]']]));
    b.add(H1('PENUTUP'), H2('Kesimpulan'), P(`Berdasarkan kegiatan PKL yang telah dilaksanakan di [Nama Perusahaan], penulis dapat menyimpulkan bahwa PKL sangat bermanfaat untuk meningkatkan kompetensi di bidang ${bid}. Penulis memperoleh pengalaman kerja nyata, memahami budaya kerja, dan menerapkan ilmu yang didapat di sekolah.`),
      H2('Saran'), H3('Bagi Sekolah'), P('Sekolah diharapkan terus menjalin kerja sama dengan dunia usaha dan dunia industri serta menyesuaikan materi praktik dengan kebutuhan industri.'), H3('Bagi Perusahaan'), P('Perusahaan diharapkan terus memberikan bimbingan dan kesempatan kepada siswa PKL untuk belajar.'), H3('Bagi Siswa'), P('Siswa PKL berikutnya diharapkan mempersiapkan diri dengan baik, disiplin, dan aktif bertanya.'));
    b.add(H1('DAFTAR PUSTAKA', true), NI('[Nama Penulis]. ([Tahun]). <i>[Judul Buku]</i>. [Kota]: [Penerbit].'), NI('[Nama Perusahaan]. ([Tahun]). <i>Profil Perusahaan</i>. Diakses dari [alamat situs].'), NI('Kementerian Pendidikan dan Kebudayaan. (' + (YEAR - 2) + '). <i>Panduan Pelaksanaan Praktik Kerja Lapangan</i>. Jakarta: Kemendikbud.'));
    b.add(H1('LAMPIRAN', true), OL(['Surat keterangan selesai PKL', 'Jurnal kegiatan harian', 'Daftar hadir PKL', 'Dokumentasi kegiatan (foto)', 'Lembar penilaian dari perusahaan']), CAP('Jurnal kegiatan harian PKL'), TABLE(['No', 'Hari / Tanggal', 'Uraian Kegiatan', 'Paraf'], Array.from({ length: 10 }, (_, i) => [i + 1, '', '', ''])));
    return { type: 'doc', title: 'Laporan PKL ' + sg + ' — ' + jur, settings: REPORT(), pages: b.pages };
  }
  function propPkl(m) {
    const [jur, sg, bid, tmp] = m; const b = Book();
    cover(b, [C('PROPOSAL PRAKTIK KERJA LAPANGAN (PKL)', 16), C('PROGRAM KEAHLIAN ' + jur.toUpperCase(), 13)], [['Nama', '[Nama Siswa / Kelompok]'], ['Kelas', 'XI ' + sg], ['Tahun Pelajaran', `${YEAR}/${YEAR + 1}`]], [C('SMK [NAMA SEKOLAH]', 14), C('TAHUN ' + YEAR, 13)]);
    b.add(H1('LEMBAR PENGESAHAN', true), P('Proposal PKL ini telah disetujui dan disahkan oleh:'), SIGN2('Ketua Program Keahlian', '[Nama]', 'Wakasek Hubungan Industri', '[Nama]'));
    b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`Praktik Kerja Lapangan merupakan program wajib bagi siswa SMK Program Keahlian ${jur}. Kegiatan ini bertujuan agar siswa memperoleh pengalaman langsung di bidang ${bid} sehingga siap memasuki dunia kerja.`), H2('Tujuan'), UL(['Meningkatkan kompetensi siswa sesuai standar industri.', 'Memberikan pengalaman kerja nyata.', 'Menjalin kerja sama sekolah dengan dunia usaha dan industri.']), H2('Manfaat'), UL(['Bagi siswa: menambah wawasan dan keterampilan.', 'Bagi sekolah: mendekatkan kurikulum dengan kebutuhan industri.', 'Bagi perusahaan: memperoleh bantuan tenaga kerja dan calon karyawan.']));
    b.add(H1('RENCANA KEGIATAN'), H2('Waktu dan Tempat'), KV([['Tempat', '[Nama Perusahaan] (' + tmp + ')'], ['Alamat', '[Alamat]'], ['Waktu', '[Tanggal mulai] s.d. [Tanggal selesai]']]), H2('Peserta'), TABLE(['No', 'Nama', 'NIS', 'Kelas'], [[1, '[Nama]', '', 'XI ' + sg], [2, '[Nama]', '', 'XI ' + sg], [3, '[Nama]', '', 'XI ' + sg]]), H2('Materi yang Diharapkan'), UL(m[4].split('|')));
    b.add(H1('PENUTUP'), P('Demikian proposal ini kami susun. Besar harapan kami agar [Nama Perusahaan] berkenan menerima siswa kami untuk melaksanakan PKL. Atas perhatian dan kerja samanya kami ucapkan terima kasih.'), SIGN2('Kepala Sekolah', '[Nama Kepala Sekolah]', 'Pemohon', '[Nama Siswa]'));
    return { type: 'doc', title: 'Proposal PKL ' + sg + ' — ' + jur, settings: REPORT(), pages: b.pages };
  }
  function jurnalPkl(m) {
    const [jur, sg] = m; const b = Book();
    b.add(C('JURNAL KEGIATAN HARIAN', 14), C('PRAKTIK KERJA LAPANGAN (PKL)', 14), C('Program Keahlian ' + jur, 12, false), BR, KV([['Nama Siswa', '[Nama]'], ['NIS / Kelas', '[NIS] / XII ' + sg], ['Tempat PKL', '[Nama Perusahaan]'], ['Pembimbing Industri', '[Nama]']]), BR,
      TABLE(['No', 'Hari / Tanggal', 'Uraian Kegiatan', 'Jam', 'Paraf Pembimbing'], Array.from({ length: 22 }, (_, i) => [i + 1, '', '', '', ''])), SIGN2('Pembimbing Sekolah', '[Nama]', 'Pembimbing Industri', '[Nama]'));
    return { type: 'doc', title: 'Jurnal Harian PKL ' + sg, settings: { ...EZ.Doc.defaults(), font: 'Times New Roman', fontSize: 11, lineHeight: 1.15, numbering: 'none', footer: { ...EZ.Doc.defaults().footer, pageNum: true, numAlign: 'right' } }, pages: b.pages };
  }
  function ukk(m) {
    const [jur, sg, bid, , kom, alat] = m; const ks = kom.split('|'); const b = Book();
    cover(b, [C('LAPORAN UJI KOMPETENSI KEAHLIAN (UKK)', 16), C(ks[0].toUpperCase(), 13)], [['Nama', '[Nama Siswa]'], ['No. Peserta', '[Nomor]'], ['Kelas', 'XII ' + sg]], [C('PROGRAM KEAHLIAN ' + jur.toUpperCase(), 13), C('SMK [NAMA SEKOLAH]', 14), C('TAHUN ' + YEAR, 13)]);
    b.add(H1('KATA PENGANTAR', true), KP()); b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`Uji Kompetensi Keahlian (UKK) adalah penilaian untuk mengukur pencapaian kompetensi siswa ${jur} pada level tertentu sesuai standar dunia kerja di bidang ${bid}.`), H2('Tujuan'), UL(['Mengukur kompetensi siswa sesuai standar industri.', 'Memberikan pengakuan kompetensi melalui sertifikat.']), H2('Ruang Lingkup'), P('Paket soal yang dikerjakan: <b>' + ks[0] + '</b>.'));
    b.add(H1('LANDASAN TEORI'), ...ks.slice(0, 3).map((k) => H2(k) + P(`${k} merupakan salah satu kompetensi inti di bidang ${bid}. [Jelaskan pengertian, fungsi, dan prinsip kerjanya berdasarkan referensi].`)));
    b.add(H1('PELAKSANAAN'), H2('Alat dan Bahan'), TABLE(['No', 'Nama Alat / Bahan', 'Jumlah', 'Keterangan'], alat.split(', ').map((a, i) => [i + 1, a, '1', 'Baik'])), H2('Langkah Kerja'), OL(['Menyiapkan alat, bahan, dan APD.', 'Membaca soal dan merencanakan pekerjaan.', `Melaksanakan ${ks[0].toLowerCase()} sesuai SOP.`, 'Melakukan pengujian / pemeriksaan hasil.', 'Membuat laporan hasil kerja.']), H2('Hasil'), P('[Uraikan hasil pekerjaan, data pengukuran, dan gambar hasil kerja].'));
    b.add(H1('PENUTUP'), H2('Kesimpulan'), P('Uji kompetensi telah dilaksanakan dengan baik sesuai waktu yang ditentukan. [Tuliskan kesimpulan].'), H2('Saran'), P('[Tuliskan saran].'));
    return { type: 'doc', title: 'Laporan UKK ' + sg + ' — ' + jur, settings: REPORT(), pages: b.pages };
  }
  function suratPkl(m) {
    const [jur, sg, bid] = m; const b = Book();
    b.add(C('PEMERINTAH PROVINSI [NAMA PROVINSI]<br>DINAS PENDIDIKAN', 12), C('SMK [NAMA SEKOLAH]', 16), C('[Alamat sekolah] • Telp. [nomor] • Email: [email sekolah]', 10, false, 'border-bottom:3px double #000;padding-bottom:6px'), BR,
      KV([['Nomor', '[nomor surat]'], ['Lampiran', '1 (satu) berkas'], ['Perihal', '<b>Permohonan Tempat PKL</b>']]), BR, NI('Kepada Yth.<br>Pimpinan [Nama Perusahaan]<br>di [Tempat]'), BR, NI('Dengan hormat,'),
      P(`Sehubungan dengan pelaksanaan program Praktik Kerja Lapangan (PKL) bagi siswa SMK [Nama Sekolah] Program Keahlian ${jur} tahun pelajaran ${YEAR}/${YEAR + 1}, kami bermaksud mengajukan permohonan agar siswa kami dapat melaksanakan PKL di perusahaan yang Bapak/Ibu pimpin, khususnya di bidang ${bid}.`),
      P('Adapun data siswa yang kami ajukan adalah sebagai berikut:'), TABLE(['No', 'Nama Siswa', 'NIS', 'Kelas'], [[1, '[Nama]', '', 'XI ' + sg], [2, '[Nama]', '', 'XI ' + sg]]),
      P('Pelaksanaan PKL direncanakan mulai tanggal [tanggal mulai] sampai dengan [tanggal selesai]. Demikian surat permohonan ini kami sampaikan. Atas perhatian dan kerja sama Bapak/Ibu, kami ucapkan terima kasih.'), SIGN1R('Kepala SMK [Nama Sekolah]', '[Nama Kepala Sekolah]'));
    return { type: 'doc', title: 'Surat Permohonan PKL ' + sg, settings: { ...EZ.Doc.defaults(), fontSize: 12, lineHeight: 1.15, numbering: 'none', footer: { ...EZ.Doc.defaults().footer, pageNum: false } }, pages: b.pages };
  }
  function skripsi(pr, proposalOnly) {
    const [prodi, fak, topik, judul, metode] = pr; const b = Book(); const kuan = /Kuantitatif|Eksperimen/.test(metode); const rnd = /R&D/.test(metode);
    cover(b, [C((proposalOnly ? 'PROPOSAL SKRIPSI' : 'SKRIPSI'), 16), C(judul.toUpperCase(), 14), C('Diajukan untuk memenuhi salah satu syarat memperoleh gelar Sarjana<br>pada Program Studi ' + prodi, 12, false)], [['Disusun oleh', '[Nama Mahasiswa]'], ['NIM', '[Nomor Induk Mahasiswa]']], [C('PROGRAM STUDI ' + prodi.toUpperCase(), 13), C(fak.toUpperCase(), 13), C('UNIVERSITAS [NAMA UNIVERSITAS]', 14), C('[KOTA]', 13), C(String(YEAR), 13)]);
    b.add(H1('LEMBAR PERSETUJUAN', true), P(`${proposalOnly ? 'Proposal skripsi' : 'Skripsi'} dengan judul “${judul}” yang disusun oleh [Nama Mahasiswa], NIM [NIM], telah disetujui untuk diajukan dalam ${proposalOnly ? 'seminar proposal' : 'sidang skripsi'}.`), SIGN2('Pembimbing I', '[Nama Dosen Pembimbing I]', 'Pembimbing II', '[Nama Dosen Pembimbing II]'));
    if (!proposalOnly) {
      b.add(H1('LEMBAR PERNYATAAN KEASLIAN', true), P('Saya yang bertanda tangan di bawah ini menyatakan bahwa skripsi ini adalah hasil karya saya sendiri dan bukan merupakan jiplakan atau plagiat dari karya orang lain. Apabila di kemudian hari terbukti terdapat pelanggaran, saya bersedia menerima sanksi sesuai peraturan yang berlaku.'), SIGN1R('Yang membuat pernyataan,', '[Nama Mahasiswa]'));
      b.add(H1('ABSTRAK', true), P(`Penelitian ini bertujuan untuk [tujuan penelitian] terkait ${topik}. Metode yang digunakan adalah ${metode}. [Uraikan subjek/sampel, teknik pengumpulan data, dan teknik analisis]. Hasil penelitian menunjukkan bahwa [hasil utama]. Berdasarkan hasil tersebut, disimpulkan bahwa [kesimpulan singkat].`), NI('<b>Kata kunci:</b> [kata kunci 1], [kata kunci 2], [kata kunci 3]'));
      b.add(H1('ABSTRACT', true), P('<i>This study aims to [research objective]. The method used is [method]. The results show that [main findings]. It can be concluded that [conclusion].</i>'), NI('<b><i>Keywords:</i></b> <i>[keyword 1], [keyword 2], [keyword 3]</i>'));
    }
    b.add(H1('KATA PENGANTAR', true), KP()); b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang Masalah'), P(`Perkembangan ${topik} saat ini menjadi perhatian penting dalam bidang ${prodi.toLowerCase()}. [Uraikan kondisi ideal berdasarkan teori atau aturan yang berlaku, dilengkapi rujukan].`), P('[Uraikan kondisi nyata di lapangan berdasarkan data awal, observasi, atau penelitian sebelumnya, sehingga terlihat kesenjangan (gap) yang menjadi masalah].'), P(`Berdasarkan uraian di atas, penulis tertarik untuk melakukan penelitian dengan judul “${judul}”.`),
      H2('Identifikasi Masalah'), OL(['[Masalah pertama yang ditemukan]', '[Masalah kedua]', '[Masalah ketiga]']), H2('Batasan Masalah'), P('Agar penelitian lebih terarah, penelitian ini dibatasi pada [batasan subjek, lokasi, waktu, dan variabel].'),
      H2('Rumusan Masalah'), OL([kuan ? 'Apakah terdapat pengaruh/hubungan [variabel X] terhadap [variabel Y]?' : rnd ? 'Bagaimana merancang [produk/sistem] yang sesuai kebutuhan pengguna?' : 'Bagaimana [fenomena yang diteliti] di [lokasi penelitian]?', 'Seberapa besar [aspek yang diteliti]?']),
      H2('Tujuan Penelitian'), OL(['Untuk mengetahui [jawaban rumusan masalah pertama].', 'Untuk mengetahui [jawaban rumusan masalah kedua].']), H2('Manfaat Penelitian'), H3('Manfaat Teoretis'), P(`Penelitian ini diharapkan dapat menambah khazanah keilmuan di bidang ${prodi.toLowerCase()}, khususnya mengenai ${topik}.`), H3('Manfaat Praktis'), P('Hasil penelitian diharapkan dapat menjadi bahan pertimbangan bagi [pihak terkait] dalam [pengambilan keputusan/perbaikan].'),
      H2('Sistematika Penulisan'), P('BAB I berisi pendahuluan; BAB II berisi tinjauan pustaka; BAB III berisi metode penelitian' + (proposalOnly ? '.' : '; BAB IV berisi hasil penelitian dan pembahasan; BAB V berisi kesimpulan dan saran.')));
    b.add(H1('TINJAUAN PUSTAKA'), H2('Landasan Teori'), H3('[Teori / Variabel Pertama]'), P('[Definisi menurut para ahli, indikator, dan penjelasan, disertai kutipan (Nama, Tahun)].'), H3('[Teori / Variabel Kedua]'), P('[Definisi, indikator, dan penjelasan].'), H2('Penelitian Terdahulu'), CAP('Penelitian terdahulu yang relevan'), TABLE(['No', 'Peneliti (Tahun)', 'Judul', 'Hasil', 'Perbedaan'], [[1, '[Nama] (' + (YEAR - 3) + ')', '[Judul]', '[Hasil]', '[Perbedaan]'], [2, '[Nama] (' + (YEAR - 2) + ')', '[Judul]', '[Hasil]', '[Perbedaan]'], [3, '[Nama] (' + (YEAR - 1) + ')', '[Judul]', '[Hasil]', '[Perbedaan]']]), H2('Kerangka Pemikiran'), P('[Gambarkan alur berpikir penelitian dan hubungan antarvariabel].'), ...(kuan ? [H2('Hipotesis'), P('H<sub>0</sub>: Tidak terdapat pengaruh [X] terhadap [Y].<br>H<sub>a</sub>: Terdapat pengaruh [X] terhadap [Y].')] : []));
    b.add(H1('METODE PENELITIAN'), H2('Jenis Penelitian'), P(`Penelitian ini menggunakan metode ${metode}. [Jelaskan alasan pemilihan metode].`), H2('Tempat dan Waktu Penelitian'), KV([['Tempat', '[Lokasi penelitian]'], ['Waktu', '[Bulan] s.d. [Bulan] ' + YEAR]]),
      H2(kuan ? 'Populasi dan Sampel' : rnd ? 'Model Pengembangan' : 'Subjek dan Informan Penelitian'), P(kuan ? 'Populasi penelitian adalah [populasi]. Sampel diambil sebanyak [jumlah] responden menggunakan teknik [teknik sampling].' : rnd ? 'Model pengembangan yang digunakan meliputi tahap analisis, desain, pengembangan/implementasi, pengujian, dan evaluasi.' : 'Informan penelitian dipilih menggunakan teknik purposive, yaitu [kriteria informan].'),
      H2('Teknik Pengumpulan Data'), UL(kuan ? ['Kuesioner (angket) dengan skala Likert', 'Dokumentasi', 'Studi pustaka'] : ['Observasi', 'Wawancara mendalam', 'Dokumentasi']), H2('Teknik Analisis Data'), P(kuan ? 'Data dianalisis menggunakan uji validitas, uji reliabilitas, uji asumsi klasik, dan analisis regresi dengan bantuan aplikasi statistik.' : rnd ? 'Data hasil uji coba dianalisis secara deskriptif kuantitatif untuk menilai kelayakan produk (black-box testing / angket kelayakan).' : 'Data dianalisis melalui tahap reduksi data, penyajian data, dan penarikan kesimpulan (Miles & Huberman).'));
    if (!proposalOnly) {
      b.add(H1('HASIL DAN PEMBAHASAN'), H2('Gambaran Umum Objek Penelitian'), P('[Deskripsi lokasi/objek penelitian].'), H2('Hasil Penelitian'), P('[Sajikan data hasil penelitian dalam bentuk tabel/grafik].'), CAP('Hasil penelitian'), TABLE(['No', 'Indikator', 'Nilai', 'Kategori'], [[1, '[Indikator]', '', ''], [2, '[Indikator]', '', ''], [3, '[Indikator]', '', '']]), H2('Pembahasan'), P('[Interpretasikan hasil dan kaitkan dengan teori serta penelitian terdahulu].'));
      b.add(H1('PENUTUP'), H2('Kesimpulan'), P('[Jawaban singkat atas setiap rumusan masalah].'), H2('Saran'), UL(['Bagi [pihak terkait]: [saran].', 'Bagi peneliti selanjutnya: [saran].']));
    }
    b.add(H1('DAFTAR PUSTAKA', true), NI('[Nama Belakang, Inisial]. ([Tahun]). <i>[Judul Buku]</i>. [Kota]: [Penerbit].'), NI('[Nama Belakang, Inisial]. ([Tahun]). [Judul Artikel]. <i>[Nama Jurnal]</i>, [Volume]([Nomor]), [Halaman].'), NI('[Nama Lembaga]. ([Tahun]). <i>[Judul Dokumen]</i>. Diakses dari [URL].'));
    if (!proposalOnly) b.add(H1('LAMPIRAN', true), OL(['Instrumen penelitian', 'Data mentah penelitian', 'Hasil olah data', 'Surat izin penelitian', 'Dokumentasi']));
    return { type: 'doc', title: (proposalOnly ? 'Proposal Skripsi ' : 'Skripsi ') + prodi, settings: REPORT(), pages: b.pages };
  }
  function magang(pr) {
    const [prodi, fak] = pr; const b = Book();
    cover(b, [C('LAPORAN MAGANG / KERJA PRAKTIK', 16), C('DI [NAMA PERUSAHAAN / INSTANSI]', 14)], [['Nama', '[Nama Mahasiswa]'], ['NIM', '[NIM]']], [C('PROGRAM STUDI ' + prodi.toUpperCase(), 13), C(fak.toUpperCase(), 13), C('UNIVERSITAS [NAMA UNIVERSITAS]', 14), C(String(YEAR), 13)]);
    b.add(H1('LEMBAR PENGESAHAN', true), P('Laporan magang ini telah diperiksa dan disetujui oleh:'), SIGN2('Dosen Pembimbing', '[Nama]', 'Pembimbing Lapangan', '[Nama]'));
    b.add(H1('KATA PENGANTAR', true), KP()); b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`Program magang merupakan sarana bagi mahasiswa Program Studi ${prodi} untuk menerapkan teori perkuliahan dalam dunia kerja profesional.`), H2('Tujuan Magang'), UL(['Menerapkan ilmu yang diperoleh selama perkuliahan.', 'Memperoleh pengalaman kerja profesional.', 'Mengembangkan soft skill dan jejaring profesional.']), H2('Waktu dan Tempat'), KV([['Instansi', '[Nama Perusahaan]'], ['Divisi', '[Divisi]'], ['Waktu', '[Tanggal] s.d. [Tanggal]']]));
    b.add(H1('PROFIL INSTANSI'), H2('Sejarah Singkat'), P('[Sejarah perusahaan].'), H2('Visi dan Misi'), P('[Visi dan misi].'), H2('Struktur Organisasi'), P('[Struktur organisasi].'));
    b.add(H1('PELAKSANAAN MAGANG'), H2('Deskripsi Pekerjaan'), P('[Tugas dan tanggung jawab selama magang].'), H2('Kegiatan Mingguan'), TABLE(['Minggu', 'Kegiatan', 'Hasil'], Array.from({ length: 8 }, (_, i) => [i + 1, '', ''])), H2('Kaitan dengan Perkuliahan'), P('[Hubungkan pekerjaan dengan mata kuliah].'), H2('Kendala dan Solusi'), P('[Kendala dan solusi].'));
    b.add(H1('PENUTUP'), H2('Kesimpulan'), P('[Kesimpulan].'), H2('Saran'), P('[Saran].'));
    b.add(H1('DAFTAR PUSTAKA', true), NI('[Referensi].'));
    return { type: 'doc', title: 'Laporan Magang ' + prodi, settings: REPORT(), pages: b.pages };
  }
  function makalah(mapel, topik) {
    const b = Book();
    cover(b, [C('MAKALAH', 16), C(topik.toUpperCase(), 14), C('Disusun untuk memenuhi tugas mata pelajaran / mata kuliah ' + mapel, 12, false)], [['Nama', '[Nama / Kelompok]'], ['Kelas / NIM', '[Kelas]'], ['Guru / Dosen', '[Nama Pengampu]']], [C('[NAMA SEKOLAH / UNIVERSITAS]', 14), C(String(YEAR), 13)]);
    b.add(H1('KATA PENGANTAR', true), KP()); b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`${topik} merupakan salah satu pokok bahasan penting dalam ${mapel}. Pemahaman yang baik mengenai ${topik.toLowerCase()} akan membantu kita memahami persoalan di sekitar kita dan menerapkannya dalam kehidupan sehari-hari.`), P('[Tambahkan fakta, data, atau fenomena terkini yang berhubungan dengan topik].'),
      H2('Rumusan Masalah'), OL([`Apa yang dimaksud dengan ${topik.toLowerCase()}?`, `Apa saja jenis atau unsur-unsur ${topik.toLowerCase()}?`, `Bagaimana penerapan atau dampak ${topik.toLowerCase()} dalam kehidupan?`]), H2('Tujuan'), OL([`Mengetahui pengertian ${topik.toLowerCase()}.`, `Mengetahui jenis atau unsur-unsur ${topik.toLowerCase()}.`, `Memahami penerapan atau dampak ${topik.toLowerCase()}.`]), H2('Manfaat'), P('Makalah ini diharapkan menambah wawasan pembaca dan menjadi referensi belajar.'));
    b.add(H1('PEMBAHASAN'), H2('Pengertian ' + topik), P(`Menurut [nama ahli] (tahun), ${topik.toLowerCase()} adalah [definisi]. Sementara itu, [ahli lain] berpendapat bahwa [definisi lain]. Dari pendapat tersebut dapat disimpulkan bahwa [kesimpulan pengertian].`), H2('Jenis / Unsur ' + topik), UL(['[Jenis/unsur pertama]: [penjelasan]', '[Jenis/unsur kedua]: [penjelasan]', '[Jenis/unsur ketiga]: [penjelasan]']), H2('Penerapan dan Dampak'), P('[Uraikan penerapan, contoh nyata, dampak positif dan negatif, serta upaya yang dapat dilakukan].'));
    b.add(H1('PENUTUP'), H2('Kesimpulan'), P(`Berdasarkan pembahasan, dapat disimpulkan bahwa ${topik.toLowerCase()} [rangkuman jawaban rumusan masalah].`), H2('Saran'), P('[Saran untuk pembaca dan penulis berikutnya].'));
    b.add(H1('DAFTAR PUSTAKA', true), NI('[Nama Penulis]. ([Tahun]). <i>[Judul Buku]</i>. [Kota]: [Penerbit].'), NI('[Nama Penulis]. ([Tahun]). [Judul Artikel]. Diakses dari [URL].'));
    return { type: 'doc', title: 'Makalah ' + topik, settings: REPORT(), pages: b.pages };
  }
  function praktikum(x) {
    const [mp, judul, alat, bahan] = x; const b = Book();
    cover(b, [C('LAPORAN PRAKTIKUM ' + mp.toUpperCase(), 16), C(judul.toUpperCase(), 14)], [['Nama', '[Nama]'], ['Kelas / NIM', '[Kelas]'], ['Kelompok', '[Nomor Kelompok]'], ['Tanggal Praktikum', '[Tanggal]']], [C('[NAMA SEKOLAH / UNIVERSITAS]', 14), C(String(YEAR), 13)]);
    b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`Praktikum ${judul.toLowerCase()} dilakukan untuk membuktikan konsep yang telah dipelajari secara teori dalam ${mp}.`), H2('Tujuan Praktikum'), OL([`Mengetahui prinsip ${judul.toLowerCase()}.`, 'Melatih keterampilan menggunakan alat praktikum.', 'Menganalisis data hasil pengamatan.']));
    b.add(H1('DASAR TEORI'), P(`[Uraikan teori yang mendasari praktikum ${judul.toLowerCase()} beserta rumus yang digunakan, lengkap dengan rujukan].`));
    b.add(H1('METODOLOGI'), H2('Waktu dan Tempat'), KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Tempat', 'Laboratorium [nama]']]), H2('Alat dan Bahan'), CAP('Alat dan bahan'), TABLE(['No', 'Alat', 'Bahan'], (() => { const a = alat.split(', '), bh = bahan.split(', '); return Array.from({ length: Math.max(a.length, bh.length) }, (_, i) => [i + 1, a[i] || '', bh[i] || '']); })()), H2('Langkah Kerja'), OL(['Menyiapkan alat dan bahan.', '[Langkah kedua]', '[Langkah ketiga]', 'Mencatat hasil pengamatan ke tabel data.', 'Membersihkan dan mengembalikan alat.']));
    b.add(H1('HASIL DAN PEMBAHASAN'), H2('Data Hasil Pengamatan'), CAP('Data hasil pengamatan'), TABLE(['No', 'Perlakuan', 'Hasil Pengamatan', 'Keterangan'], [[1, '', '', ''], [2, '', '', ''], [3, '', '', '']]), H2('Pembahasan'), P('[Analisis data dan bandingkan dengan teori. Jelaskan faktor penyebab perbedaan jika ada].'));
    b.add(H1('KESIMPULAN'), P('[Jawaban atas tujuan praktikum].'));
    b.add(H1('DAFTAR PUSTAKA', true), NI('[Referensi].'));
    return { type: 'doc', title: 'Laporan Praktikum ' + mp + ' — ' + judul, settings: REPORT(), pages: b.pages };
  }
  function jurnal(pr) {
    const [prodi, , topik, judul] = pr; const b = Book();
    b.add(C(judul, 14), C('[Nama Penulis Pertama]<sup>1</sup>, [Nama Penulis Kedua]<sup>2</sup>', 11, false), C('<sup>1,2</sup>Program Studi ' + prodi + ', Universitas [Nama]<br>e-mail: [email@domain]', 10, false), BR,
      NI('<b>Abstrak</b>'), P(`<i>Penelitian ini membahas ${topik}. [Tujuan, metode, hasil utama, dan kesimpulan dalam 150–250 kata].</i>`, 'text-indent:0'), NI('<b>Kata kunci:</b> [kata kunci 1]; [kata kunci 2]; [kata kunci 3]'), BR,
      H2('PENDAHULUAN'), P('[Latar belakang, kajian pustaka singkat, kesenjangan penelitian, dan tujuan].'), H2('METODE'), P('[Desain penelitian, subjek, instrumen, prosedur, dan analisis data].'), H2('HASIL DAN PEMBAHASAN'), P('[Hasil penelitian disertai tabel/gambar dan pembahasan].'), CAP('Hasil analisis data'), TABLE(['Variabel', 'Mean', 'SD', 'Keterangan'], [['[X]', '', '', ''], ['[Y]', '', '', '']]), H2('KESIMPULAN'), P('[Kesimpulan dan saran].'), H2('DAFTAR PUSTAKA'), NI('[Penulis]. ([Tahun]). [Judul]. <i>[Jurnal]</i>, [Vol]([No]), [hal].'));
    return { type: 'doc', title: 'Jurnal Ilmiah ' + prodi, settings: { ...EZ.Doc.defaults(), font: 'Times New Roman', fontSize: 11, lineHeight: 1.15, numbering: 'none', indent: true, justify: true, margin: { t: 2.5, b: 2.5, l: 2.5, r: 2.5 }, footer: { ...EZ.Doc.defaults().footer, pageNum: true, numAlign: 'right' } }, pages: b.pages };
  }
  function lapKeu(u) {
    const b = Book();
    b.add(C('LAPORAN KEUANGAN', 16), C(u.toUpperCase() + ' [NAMA USAHA]', 14), C('Periode [Bulan] ' + YEAR, 12, false), BR,
      H2('Laporan Laba Rugi'), TABLE(['Keterangan', 'Jumlah (Rp)'], [['<b>Pendapatan</b>', ''], ['Penjualan / pendapatan jasa', '[0]'], ['Pendapatan lain-lain', '[0]'], ['<b>Total Pendapatan</b>', '<b>[0]</b>'], ['<b>Beban</b>', ''], ['Harga pokok / bahan baku', '[0]'], ['Gaji karyawan', '[0]'], ['Sewa tempat', '[0]'], ['Listrik, air, internet', '[0]'], ['Beban lain-lain', '[0]'], ['<b>Total Beban</b>', '<b>[0]</b>'], ['<b>LABA (RUGI) BERSIH</b>', '<b>[0]</b>']]),
      H2('Neraca'), TABLE(['Aset', 'Rp', 'Kewajiban & Modal', 'Rp'], [['Kas', '[0]', 'Utang usaha', '[0]'], ['Piutang', '[0]', 'Utang bank', '[0]'], ['Persediaan', '[0]', 'Modal pemilik', '[0]'], ['Peralatan', '[0]', 'Laba ditahan', '[0]'], ['<b>Total Aset</b>', '<b>[0]</b>', '<b>Total Kewajiban & Modal</b>', '<b>[0]</b>']]),
      H2('Catatan'), P('[Penjelasan penting terkait laporan keuangan, misalnya kenaikan penjualan, investasi peralatan, dan rencana bulan depan].'), SIGN2('Mengetahui,<br>Pemilik', '[Nama Pemilik]', 'Dibuat oleh,<br>Bagian Keuangan', '[Nama]'));
    return { type: 'doc', title: 'Laporan Keuangan ' + u, settings: { ...EZ.Doc.defaults(), font: 'Arial', fontSize: 11, lineHeight: 1.15, numbering: 'none' }, pages: b.pages };
  }
  function surat(s) {
    const [judul, k] = s; const b = Book(); const head = [C(judul.toUpperCase(), 14), BR];
    const body = {
      izin: [NI('Kepada Yth.<br>Bapak/Ibu Wali Kelas [Kelas]<br>[Nama Sekolah]<br>di tempat'), BR, NI('Dengan hormat,'), P('Saya yang bertanda tangan di bawah ini, orang tua/wali dari:'), KV([['Nama', '[Nama Siswa]'], ['Kelas', '[Kelas]']]), P('Memberitahukan bahwa anak kami tidak dapat mengikuti kegiatan belajar pada hari [hari, tanggal] dikarenakan [sakit / keperluan keluarga]. Demikian surat ini kami sampaikan. Atas perhatiannya kami ucapkan terima kasih.'), SIGN1R('Hormat kami,<br>Orang Tua/Wali', '[Nama Orang Tua]')],
      izinkerja: [NI('Kepada Yth.<br>[Nama Atasan]<br>[Jabatan]<br>[Nama Perusahaan]'), BR, NI('Dengan hormat,'), P('Saya yang bertanda tangan di bawah ini:'), KV([['Nama', '[Nama]'], ['Jabatan', '[Jabatan]'], ['Divisi', '[Divisi]']]), P('Bermaksud mengajukan izin tidak masuk kerja pada [tanggal] karena [alasan]. Pekerjaan saya selama izin telah saya koordinasikan dengan [nama rekan]. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.'), SIGN1R('Hormat saya,', '[Nama]')],
      undangan: [KV([['Nomor', '[nomor]'], ['Perihal', '<b>Undangan Rapat</b>']]), BR, NI('Kepada Yth.<br>[Nama/Jabatan]<br>di tempat'), BR, NI('Dengan hormat,'), P('Mengharap kehadiran Bapak/Ibu pada rapat yang akan dilaksanakan pada:'), KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Waktu', '[Jam] WIB s.d. selesai'], ['Tempat', '[Tempat]'], ['Acara', '[Agenda rapat]']]), P('Mengingat pentingnya acara tersebut, kami mohon Bapak/Ibu hadir tepat waktu. Atas perhatiannya kami ucapkan terima kasih.'), SIGN1R('[Jabatan Pengundang]', '[Nama]')],
      undanganacara: [NI('Kepada Yth.<br>Bapak/Ibu/Saudara/i [Nama]<br>di tempat'), BR, NI('Dengan hormat,'), P('Dengan mengharap rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dalam acara [nama acara] yang akan diselenggarakan pada:'), KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Waktu', '[Jam]'], ['Tempat', '[Tempat]']]), P('Merupakan suatu kehormatan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.'), SIGN2('Ketua Panitia', '[Nama]', 'Sekretaris', '[Nama]', false)],
      pernyataan: [P('Saya yang bertanda tangan di bawah ini:', 'text-indent:0'), KV([['Nama', '[Nama]'], ['Tempat, Tanggal Lahir', '[TTL]'], ['NIK', '[NIK]'], ['Alamat', '[Alamat]']]), P('Dengan ini menyatakan bahwa [isi pernyataan]. Surat pernyataan ini saya buat dengan sebenar-benarnya dalam keadaan sadar dan tanpa paksaan dari pihak mana pun.'), SIGN1R('Yang menyatakan,<br><small>(meterai 10.000)</small>', '[Nama]')],
      kuasa: [P('Yang bertanda tangan di bawah ini:', 'text-indent:0'), KV([['Nama', '[Nama Pemberi Kuasa]'], ['NIK', '[NIK]'], ['Alamat', '[Alamat]']]), NI('Selanjutnya disebut <b>PEMBERI KUASA</b>. Memberikan kuasa kepada:'), KV([['Nama', '[Nama Penerima Kuasa]'], ['NIK', '[NIK]'], ['Alamat', '[Alamat]']]), NI('Selanjutnya disebut <b>PENERIMA KUASA</b>.'), P('<b>KHUSUS</b> untuk [keperluan, misalnya mengambil dokumen / mengurus administrasi] atas nama pemberi kuasa. Demikian surat kuasa ini dibuat untuk dipergunakan sebagaimana mestinya.'), SIGN2('Penerima Kuasa', '[Nama]', 'Pemberi Kuasa<br><small>(meterai 10.000)</small>', '[Nama]')],
      resign: [NI('Kepada Yth.<br>HRD [Nama Perusahaan]<br>di tempat'), BR, NI('Dengan hormat,'), P('Melalui surat ini, saya [Nama], [Jabatan] di divisi [Divisi], bermaksud mengajukan pengunduran diri dari [Nama Perusahaan] terhitung mulai tanggal [tanggal efektif].'), P('Saya mengucapkan terima kasih atas kesempatan, pengalaman, dan bimbingan selama saya bekerja. Saya akan menyelesaikan tanggung jawab dan proses serah terima pekerjaan dengan baik.'), SIGN1R('Hormat saya,', '[Nama]')],
      keterangan: [KV([['Nomor', '[nomor]']]), P('Yang bertanda tangan di bawah ini, Kepala [Nama Sekolah/Instansi], menerangkan bahwa:', 'text-indent:0'), KV([['Nama', '[Nama]'], ['NIS/NIP', '[Nomor]'], ['Kelas/Jabatan', '[Kelas]']]), P('Adalah benar siswa/pegawai aktif di [Nama Sekolah/Instansi] pada tahun ' + YEAR + '. Surat keterangan ini dibuat untuk keperluan [keperluan].'), SIGN1R('Kepala [Instansi]', '[Nama]')],
      rekomendasi: [P('Yang bertanda tangan di bawah ini:', 'text-indent:0'), KV([['Nama', '[Nama Pemberi Rekomendasi]'], ['Jabatan', '[Jabatan]']]), P('Dengan ini merekomendasikan:', 'text-indent:0'), KV([['Nama', '[Nama]'], ['Asal', '[Sekolah/Instansi]']]), P('Yang bersangkutan selama ini dikenal sebagai pribadi yang disiplin, bertanggung jawab, dan memiliki kemampuan baik di bidang [bidang]. Kami merekomendasikan yang bersangkutan untuk [tujuan rekomendasi].'), SIGN1R('[Jabatan]', '[Nama]')],
      sponsor: [KV([['Nomor', '[nomor]'], ['Lampiran', '1 berkas proposal'], ['Perihal', '<b>Permohonan Sponsor</b>']]), BR, NI('Kepada Yth.<br>Pimpinan [Nama Perusahaan]<br>di tempat'), BR, NI('Dengan hormat,'), P('Dalam rangka [nama kegiatan] yang akan dilaksanakan pada [tanggal] di [tempat], kami bermaksud mengajukan permohonan kerja sama sponsor kepada [Nama Perusahaan]. Bentuk timbal balik yang kami tawarkan tercantum dalam proposal terlampir.'), P('Besar harapan kami agar Bapak/Ibu berkenan bekerja sama. Atas perhatiannya kami ucapkan terima kasih.'), SIGN2('Ketua Panitia', '[Nama]', 'Sekretaris', '[Nama]', false)],
      pinjam: [KV([['Perihal', '<b>Permohonan Peminjaman Tempat</b>']]), BR, NI('Kepada Yth.<br>[Pengelola Tempat]<br>di tempat'), BR, P('Dengan hormat, kami bermaksud meminjam [nama tempat/alat] untuk kegiatan [nama kegiatan] pada [hari, tanggal] pukul [jam]. Kami akan menjaga kebersihan dan keamanan selama penggunaan.'), SIGN1R('Hormat kami,', '[Nama]')],
      pemberitahuan: [KV([['Nomor', '[nomor]'], ['Perihal', '<b>Pemberitahuan</b>']]), BR, NI('Kepada Yth.<br>[Penerima]<br>di tempat'), BR, P('Dengan hormat, bersama ini kami memberitahukan bahwa [isi pemberitahuan]. Demikian pemberitahuan ini kami sampaikan untuk diketahui dan dilaksanakan.'), SIGN1R('[Jabatan]', '[Nama]')],
      domisili: [P('Yang bertanda tangan di bawah ini, Ketua RT [..] / RW [..] Kelurahan [nama], menerangkan bahwa:', 'text-indent:0'), KV([['Nama', '[Nama]'], ['NIK', '[NIK]'], ['Alamat', '[Alamat]']]), P('Adalah benar berdomisili di wilayah kami sejak [tahun]. Surat keterangan ini dibuat untuk keperluan [keperluan].'), SIGN1R('Ketua RT', '[Nama]')],
      jualbeli: [P('Pada hari ini [hari, tanggal], yang bertanda tangan di bawah ini:', 'text-indent:0'), KV([['Nama (Penjual)', '[Nama]'], ['Alamat', '[Alamat]']]), NI('selanjutnya disebut <b>PIHAK PERTAMA</b>, dan'), KV([['Nama (Pembeli)', '[Nama]'], ['Alamat', '[Alamat]']]), NI('selanjutnya disebut <b>PIHAK KEDUA</b>.'), P('Kedua pihak sepakat melakukan jual beli [nama barang] dengan harga Rp[jumlah] ([terbilang]). Pembayaran dilakukan secara [tunai/transfer] pada [tanggal]. Barang diserahkan dalam keadaan [kondisi].'), SIGN2('PIHAK PERTAMA', '[Nama]', 'PIHAK KEDUA<br><small>(meterai 10.000)</small>', '[Nama]', false)],
      sewa: [P('Yang bertanda tangan di bawah ini:', 'text-indent:0'), KV([['Pemilik', '[Nama]'], ['Penyewa', '[Nama]']]), P('Sepakat mengadakan perjanjian sewa rumah yang beralamat di [alamat] dengan ketentuan:'), OL(['Masa sewa [jangka waktu], mulai [tanggal] s.d. [tanggal].', 'Harga sewa Rp[jumlah] dibayar [di muka/bulanan].', 'Penyewa wajib menjaga dan merawat rumah.', 'Biaya listrik dan air ditanggung penyewa.']), SIGN2('Pemilik', '[Nama]', 'Penyewa', '[Nama]', false)],
      tugas: [KV([['Nomor', '[nomor]']]), P('Yang bertanda tangan di bawah ini memberikan tugas kepada:', 'text-indent:0'), TABLE(['No', 'Nama', 'Jabatan'], [[1, '[Nama]', '[Jabatan]'], [2, '[Nama]', '[Jabatan]']]), P('Untuk [uraian tugas] pada [tanggal] di [tempat]. Setelah melaksanakan tugas, wajib menyampaikan laporan.'), SIGN1R('[Jabatan Pimpinan]', '[Nama]')],
      beritaacara: [P('Pada hari ini [hari], tanggal [tanggal], bertempat di [tempat], telah dilaksanakan [nama kegiatan] dengan hasil sebagai berikut:', 'text-indent:0'), OL(['[Hasil/kejadian pertama]', '[Hasil/kejadian kedua]', '[Hasil/kejadian ketiga]']), P('Demikian berita acara ini dibuat dengan sebenarnya.'), SIGN2('Saksi', '[Nama]', 'Pembuat', '[Nama]', false)],
      selesaipkl: [KV([['Nomor', '[nomor]']]), P('Yang bertanda tangan di bawah ini, pimpinan [Nama Perusahaan], menerangkan bahwa:', 'text-indent:0'), KV([['Nama', '[Nama Siswa]'], ['NIS', '[NIS]'], ['Sekolah', 'SMK [Nama Sekolah]']]), P('Telah menyelesaikan Praktik Kerja Lapangan di perusahaan kami mulai [tanggal] s.d. [tanggal] dengan predikat [Baik/Sangat Baik].'), SIGN1R('Pimpinan', '[Nama]')],
      balasanpkl: [KV([['Nomor', '[nomor]'], ['Perihal', '<b>Balasan Permohonan PKL</b>']]), BR, NI('Kepada Yth.<br>Kepala SMK [Nama Sekolah]<br>di tempat'), BR, P('Menanggapi surat permohonan PKL nomor [nomor], dengan ini kami menyatakan <b>BERSEDIA</b> menerima siswa berikut untuk melaksanakan PKL di perusahaan kami:'), TABLE(['No', 'Nama', 'Jurusan'], [[1, '[Nama]', '[Jurusan]'], [2, '[Nama]', '[Jurusan]']]), P('Pelaksanaan PKL dimulai [tanggal] s.d. [tanggal].'), SIGN1R('Pimpinan [Perusahaan]', '[Nama]')],
      penelitian: [KV([['Perihal', '<b>Permohonan Izin Penelitian</b>']]), BR, NI('Kepada Yth.<br>Pimpinan [Instansi]<br>di tempat'), BR, P('Dengan hormat, sehubungan dengan penyusunan skripsi mahasiswa kami:'), KV([['Nama', '[Nama]'], ['NIM', '[NIM]'], ['Judul', '[Judul penelitian]']]), P('Kami mohon kesediaan Bapak/Ibu memberikan izin kepada mahasiswa tersebut untuk melakukan penelitian di instansi yang Bapak/Ibu pimpin.'), SIGN1R('Dekan', '[Nama]')],
    }[k];
    b.add(...head, ...body);
    return { type: 'doc', title: judul, settings: { ...EZ.Doc.defaults(), fontSize: 12, lineHeight: 1.15, numbering: 'none', footer: { ...EZ.Doc.defaults().footer, pageNum: false } }, pages: b.pages };
  }
  function lamaran(pos) {
    const b = Book();
    b.add(NI('[Kota], [Tanggal Bulan Tahun]', 'text-align:right'), BR, NI('Perihal: <b>Lamaran Pekerjaan sebagai ' + pos + '</b>'), BR, NI('Kepada Yth.<br>HRD [Nama Perusahaan]<br>[Alamat Perusahaan]'), BR, NI('Dengan hormat,'),
      P(`Berdasarkan informasi lowongan pekerjaan yang saya peroleh dari [sumber informasi], saya bermaksud melamar pekerjaan sebagai <b>${pos}</b> di perusahaan yang Bapak/Ibu pimpin. Berikut data diri saya:`), KV([['Nama', '[Nama Lengkap]'], ['Tempat, Tanggal Lahir', '[TTL]'], ['Pendidikan Terakhir', '[Pendidikan]'], ['Alamat', '[Alamat]'], ['No. HP', '[Nomor]'], ['Email', '[Email]']]),
      P(`Saya memiliki kemampuan dan pengalaman yang relevan dengan posisi ${pos}, di antaranya [sebutkan keahlian]. Saya terbiasa bekerja dalam tim, disiplin, dan siap bekerja di bawah tekanan.`), P('Sebagai bahan pertimbangan, saya lampirkan:'), OL(['Daftar Riwayat Hidup (CV)', 'Fotokopi ijazah dan transkrip nilai', 'Fotokopi KTP', 'Pas foto terbaru', 'Sertifikat pendukung']),
      P('Besar harapan saya untuk dapat diberikan kesempatan wawancara. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.'), SIGN1R('Hormat saya,', '[Nama Lengkap]').replace('[Kota], [Tanggal Bulan Tahun]<br>', ''));
    return { type: 'doc', title: 'Surat Lamaran Kerja — ' + pos, settings: { ...EZ.Doc.defaults(), fontSize: 12, lineHeight: 1.15, numbering: 'none', footer: { ...EZ.Doc.defaults().footer, pageNum: false } }, pages: b.pages };
  }
  function cv(pos) {
    const b = Book();
    b.add(`<p style="text-align:center;text-indent:0"><b><span style="font-size:22pt;color:#1e3a8a">[NAMA LENGKAP]</span></b></p>`, C(pos, 13, false), C('📞 [No. HP] • ✉ [Email] • 📍 [Kota] • [LinkedIn/Portofolio]', 10, false, 'border-bottom:2px solid #1e3a8a;padding-bottom:6px'), BR,
      H2('PROFIL'), P(`[Ringkasan 2–3 kalimat tentang diri Anda, keahlian utama sebagai ${pos}, dan tujuan karier].`, 'text-indent:0'),
      H2('PENDIDIKAN'), TABLE(null, [['[Tahun – Tahun]', '<b>[Nama Sekolah/Kampus]</b><br>[Jurusan] • Nilai/IPK: [..]'], ['[Tahun – Tahun]', '<b>[Nama Sekolah]</b><br>[Jurusan]']], 'none'),
      H2('PENGALAMAN'), TABLE(null, [['[Bulan Tahun – Sekarang]', `<b>${pos}</b> — [Nama Perusahaan]<br>• [Pencapaian/tugas utama]<br>• [Pencapaian/tugas utama]`], ['[Bulan Tahun – Bulan Tahun]', '<b>[Posisi / PKL / Magang]</b> — [Perusahaan]<br>• [Tugas]']], 'none'),
      H2('KEAHLIAN'), TABLE(null, [['Teknis', '[Keahlian 1], [Keahlian 2], [Keahlian 3]'], ['Komputer', 'Microsoft Office / EZWOXELF, [aplikasi lain]'], ['Bahasa', 'Indonesia (aktif), Inggris ([tingkat])']], 'none'),
      H2('SERTIFIKAT & PRESTASI'), UL(['[Nama sertifikat] — [Penerbit], [Tahun]', '[Prestasi] — [Tahun]']), H2('ORGANISASI'), UL(['[Jabatan] — [Nama Organisasi] ([Tahun])']));
    return { type: 'doc', title: 'CV — ' + pos, settings: { ...EZ.Doc.defaults(), font: 'Calibri', fontSize: 11, lineHeight: 1.15, numbering: 'none', margin: { t: 2, b: 2, l: 2, r: 2 }, footer: { ...EZ.Doc.defaults().footer, pageNum: false } }, pages: b.pages };
  }
  function proposalKeg(keg) {
    const b = Book();
    cover(b, [C('PROPOSAL KEGIATAN', 16), C(keg.toUpperCase(), 14)], [['Penyelenggara', '[Nama Organisasi / Panitia]'], ['Tanggal', '[Tanggal kegiatan]']], [C('[NAMA SEKOLAH / ORGANISASI]', 14), C(String(YEAR), 13)]);
    b.page().add(TOC);
    b.add(H1('PENDAHULUAN'), H2('Latar Belakang'), P(`${keg} merupakan kegiatan yang [tujuan umum kegiatan]. Kegiatan ini diharapkan dapat [manfaat yang ingin dicapai] bagi peserta dan masyarakat.`), H2('Nama Kegiatan'), P(keg), H2('Tema'), P('“[Tema kegiatan]”'), H2('Tujuan'), UL(['[Tujuan pertama]', '[Tujuan kedua]', '[Tujuan ketiga]']));
    b.add(H1('PELAKSANAAN'), H2('Waktu dan Tempat'), KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Waktu', '[Jam]'], ['Tempat', '[Tempat]']]), H2('Sasaran Peserta'), P('[Peserta dan perkiraan jumlah].'), H2('Susunan Acara'), TABLE(['Waktu', 'Acara', 'Penanggung Jawab'], [['08.00 – 08.30', 'Registrasi peserta', 'Sie Acara'], ['08.30 – 09.00', 'Pembukaan', 'MC'], ['09.00 – 11.30', 'Acara inti: ' + keg, 'Ketua Panitia'], ['11.30 – 12.00', 'Penutupan & dokumentasi', 'Sie Dokumentasi']]), H2('Susunan Panitia'), TABLE(['Jabatan', 'Nama'], [['Penanggung Jawab', '[Nama]'], ['Ketua', '[Nama]'], ['Sekretaris', '[Nama]'], ['Bendahara', '[Nama]'], ['Sie Acara', '[Nama]'], ['Sie Konsumsi', '[Nama]'], ['Sie Dokumentasi', '[Nama]']]));
    b.add(H1('ANGGARAN DANA'), CAP('Rencana anggaran biaya'), TABLE(['No', 'Uraian', 'Jumlah', 'Harga Satuan (Rp)', 'Total (Rp)'], [[1, 'Konsumsi', '[..]', '[..]', '[..]'], [2, 'Dekorasi & perlengkapan', '[..]', '[..]', '[..]'], [3, 'Hadiah / sertifikat', '[..]', '[..]', '[..]'], [4, 'Dokumentasi & publikasi', '[..]', '[..]', '[..]'], ['', '<b>TOTAL</b>', '', '', '<b>[..]</b>']]), P('Sumber dana: [kas organisasi / sponsor / iuran peserta].'));
    b.add(H1('PENUTUP'), P('Demikian proposal ini kami susun. Kami berharap kegiatan ini mendapat dukungan dari semua pihak. Atas perhatian dan kerja samanya kami ucapkan terima kasih.'), SIGN2('Ketua Panitia', '[Nama]', 'Sekretaris', '[Nama]'), C('Mengetahui,<br>[Pembina / Kepala Sekolah]<br><br><br><br><u>[Nama]</u>', 0, false));
    return { type: 'doc', title: 'Proposal ' + keg, settings: REPORT(), pages: b.pages };
  }
  function laporanKeg(keg) {
    const b = Book();
    b.add(C('LAPORAN PERTANGGUNGJAWABAN KEGIATAN', 15), C(keg.toUpperCase(), 13), BR, H2('Pendahuluan'), P(`Kegiatan ${keg} telah dilaksanakan dengan baik pada [tanggal] di [tempat]. Laporan ini disusun sebagai bentuk pertanggungjawaban panitia.`), H2('Pelaksanaan'), KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Tempat', '[Tempat]'], ['Jumlah Peserta', '[..] orang']]), H2('Hasil Kegiatan'), UL(['[Hasil pertama]', '[Hasil kedua]']), H2('Laporan Keuangan'), TABLE(['No', 'Uraian', 'Pemasukan (Rp)', 'Pengeluaran (Rp)'], [[1, 'Dana [sumber]', '[..]', ''], [2, 'Konsumsi', '', '[..]'], [3, 'Perlengkapan', '', '[..]'], ['', '<b>Saldo Akhir</b>', '', '<b>[..]</b>']]), H2('Evaluasi'), P('[Kelebihan, kekurangan, dan saran untuk kegiatan berikutnya].'), SIGN2('Ketua Panitia', '[Nama]', 'Bendahara', '[Nama]'));
    return { type: 'doc', title: 'LPJ ' + keg, settings: { ...EZ.Doc.defaults(), numbering: 'angka', lineHeight: 1.3 }, pages: b.pages };
  }
  function notulen() {
    const b = Book();
    b.add(C('NOTULEN RAPAT', 15), BR, KV([['Hari/Tanggal', '[Hari, tanggal]'], ['Waktu', '[Jam]'], ['Tempat', '[Tempat]'], ['Pimpinan Rapat', '[Nama]'], ['Notulis', '[Nama]'], ['Peserta', '[..] orang (daftar hadir terlampir)']]), H2('Agenda'), OL(['[Agenda 1]', '[Agenda 2]', '[Agenda 3]']), H2('Pembahasan'), TABLE(['No', 'Agenda', 'Pembahasan', 'Keputusan', 'PIC'], [[1, '', '', '', ''], [2, '', '', '', ''], [3, '', '', '', '']]), H2('Tindak Lanjut'), UL(['[Tindak lanjut] — tenggat [tanggal]']), SIGN2('Pimpinan Rapat', '[Nama]', 'Notulis', '[Nama]'));
    return { type: 'doc', title: 'Notulen Rapat', settings: { ...EZ.Doc.defaults(), numbering: 'none', lineHeight: 1.3 }, pages: b.pages };
  }

  // ============ GENERATOR LEMBAR HITUNG ============
  function Sheet(title, name = 'Lembar1') {
    const s = EZ.Sheet.newSheet(name); const d = { type: 'sheet', title, sheets: [s], active: 0 };
    const F = EZ.Formula;
    const api = {
      d, s,
      set(a, v, st) { s.cells[a] = { v: String(v), ...(st ? { s: st } : {}) }; return api; },
      row(r, c0, vals, st) { vals.forEach((v, i) => { if (v !== null && v !== undefined) api.set(F.addr(c0 + i, r), v, typeof st === 'function' ? st(i) : st); }); return api; },
      head(r, c0, vals) { return api.row(r, c0, vals, { b: true, bg: '#166534', fc: '#ffffff', al: 'center', bd: true }); },
      w(arr) { arr.forEach((w, i) => (s.colW[i] = w)); return api; },
      title(t, sub) { api.set('A1', t, { b: true }); if (sub) api.set('A2', sub, { i: true }); return api; },
      newSheet(n) { const s2 = EZ.Sheet.newSheet(n); d.sheets.push(s2); return Object.assign(Object.create(api), { s: s2, set(a, v, st) { s2.cells[a] = { v: String(v), ...(st ? { s: st } : {}) }; return this; } }); },
    };
    return api;
  }
  const BD = { bd: true }, RP = { fmt: 'rp', bd: true }, RPB = { fmt: 'rp', bd: true, b: true };
  function shLabaRugi(u) {
    const x = Sheet('Laba Rugi — ' + u).title('LAPORAN LABA RUGI — ' + u.toUpperCase() + ' [NAMA USAHA]', 'Periode: [Bulan] ' + YEAR + ' • isi angka di kolom B, total terhitung otomatis').w([300, 160]);
    x.head(3, 0, ['Keterangan', 'Jumlah (Rp)']);
    const rows = [['PENDAPATAN', null, { b: true }], ['Penjualan / pendapatan jasa', 15000000], ['Pendapatan lain-lain', 500000], ['Total Pendapatan', '=SUM(B6:B7)', { b: true }], ['BEBAN', null, { b: true }], ['Harga pokok / bahan baku', 6000000], ['Gaji karyawan', 3000000], ['Sewa tempat', 1000000], ['Listrik, air, internet', 600000], ['Transportasi', 300000], ['Beban lain-lain', 200000], ['Total Beban', '=SUM(B10:B15)', { b: true }], ['LABA (RUGI) BERSIH', '=B8-B16', { b: true, bg: '#dcfce7' }], ['Margin laba', '=IFERROR(B17/B8,0)', { fmt: 'pct' }]];
    rows.forEach(([k, v, st], i) => { const r = 5 + i; x.set('A' + r, k, { ...BD, ...(st || {}), fmt: undefined }); if (v !== null) x.set('B' + r, v, { ...RP, ...(st || {}) }); });
    return x.d;
  }
  function shNeraca(u) {
    const x = Sheet('Neraca — ' + u).title('NERACA — ' + u.toUpperCase() + ' [NAMA USAHA]', 'Per [tanggal] ' + YEAR).w([220, 140, 220, 140]);
    x.head(3, 0, ['Aset', 'Rp', 'Kewajiban & Modal', 'Rp']);
    const L = [['Kas', 5000000], ['Bank', 8000000], ['Piutang usaha', 1500000], ['Persediaan', 4000000], ['Peralatan', 6000000], ['Akum. penyusutan', -1000000]];
    const R = [['Utang usaha', 2000000], ['Utang bank', 5000000], ['Modal pemilik', 15000000], ['Laba ditahan', '=B11-SUM(D4:D6)']];
    L.forEach(([k, v], i) => { x.set('A' + (4 + i), k, BD); x.set('B' + (4 + i), v, RP); });
    R.forEach(([k, v], i) => { x.set('C' + (4 + i), k, BD); x.set('D' + (4 + i), v, RP); });
    x.set('A11', 'TOTAL ASET', { b: true, bd: true }); x.set('B11', '=SUM(B4:B9)', RPB); x.set('C11', 'TOTAL KEWAJIBAN & MODAL', { b: true, bd: true }); x.set('D11', '=SUM(D4:D9)', RPB);
    x.set('A13', 'Seimbang?', { b: true }); x.set('B13', '=IF(B11=D11,"✔ SEIMBANG","✘ BELUM SEIMBANG")', { b: true });
    return x.d;
  }
  function shKas(u) {
    const x = Sheet('Buku Kas Harian — ' + u).title('BUKU KAS HARIAN — ' + u.toUpperCase(), 'Saldo dihitung otomatis').w([110, 260, 130, 130, 140]);
    x.head(3, 0, ['Tanggal', 'Keterangan', 'Masuk (Rp)', 'Keluar (Rp)', 'Saldo (Rp)']);
    x.row(4, 0, ['01/01/' + YEAR, 'Saldo awal', 1000000, 0], (i) => (i >= 2 ? RP : BD)); x.set('E5', '=C5-D5', RPB);
    const data = [['02/01', 'Penjualan', 750000, 0], ['02/01', 'Beli bahan', 0, 300000], ['03/01', 'Penjualan', 900000, 0], ['03/01', 'Bayar listrik', 0, 250000]];
    data.forEach((d, i) => { const r = 6 + i; x.row(r - 1, 0, [d[0] + '/' + YEAR, d[1], d[2], d[3]], (j) => (j >= 2 ? RP : BD)); x.set('E' + r, `=E${r - 1}+C${r}-D${r}`, RPB); });
    for (let r = 10; r <= 30; r++) { x.set('A' + r, '', BD); x.set('B' + r, '', BD); x.set('C' + r, '', RP); x.set('D' + r, '', RP); x.set('E' + r, `=E${r - 1}+C${r}-D${r}`, RPB); }
    x.set('B32', 'TOTAL', { b: true }); x.set('C32', '=SUM(C5:C30)', RPB); x.set('D32', '=SUM(D5:D30)', RPB); x.set('E32', '=C32-D32', RPB);
    // bersihkan sel kosong bernilai '' agar tidak tampil
    for (const [a, c] of Object.entries(x.s.cells)) if (c.v === '') delete c.v;
    return x.d;
  }
  function shNilai(mp) {
    const x = Sheet('Daftar Nilai ' + mp).title('DAFTAR NILAI ' + mp.toUpperCase() + ' — KELAS [..]', 'KKM di sel L2 • Nilai Akhir = 30% rata-rata tugas + 30% UTS + 40% UAS').w([40, 80, 200, 60, 60, 60, 60, 60, 90, 70, 110]);
    x.set('K2', 'KKM:', { b: true, al: 'right' }); x.set('L2', '75', { b: true, bg: '#fef08a' });
    x.head(3, 0, ['No', 'NIS', 'Nama Siswa', 'Tugas 1', 'Tugas 2', 'Tugas 3', 'UTS', 'UAS', 'Nilai Akhir', 'Predikat', 'Keterangan']);
    for (let i = 0; i < 30; i++) {
      const r = 5 + i; x.set('A' + r, i + 1, BD); x.set('B' + r, '', BD); x.set('C' + r, i < 3 ? ['Andi Saputra', 'Bunga Lestari', 'Citra Dewi'][i] : '', BD);
      if (i < 3) [80, 85, 90, 78, 88].forEach((v, j) => x.set(String.fromCharCode(68 + j) + r, v - i * 3, BD));
      x.set('I' + r, `=IF(COUNT(D${r}:H${r})=0,"",ROUND(AVERAGE(D${r}:F${r})*0.3+G${r}*0.3+H${r}*0.4,1))`, { bd: true, b: true });
      x.set('J' + r, `=IF(I${r}="","",IF(I${r}>=90,"A",IF(I${r}>=80,"B",IF(I${r}>=$L$2,"C","D"))))`, { bd: true, al: 'center' });
      x.set('K' + r, `=IF(I${r}="","",IF(I${r}>=$L$2,"Tuntas","Remedial"))`, BD);
    }
    x.set('C36', 'Rata-rata kelas', { b: true }); x.set('I36', '=ROUND(AVERAGE(I5:I34),1)', { b: true }); x.set('C37', 'Nilai tertinggi', { b: true }); x.set('I37', '=MAX(I5:I34)', { b: true }); x.set('C38', 'Jumlah tuntas', { b: true }); x.set('I38', '=COUNTIF(K5:K34,"Tuntas")', { b: true });
    for (const c of Object.values(x.s.cells)) if (c.v === '') delete c.v;
    return x.d;
  }
  const MISC_SHEETS = {
    'Absensi Kelas Bulanan': () => { const x = Sheet('Absensi Kelas Bulanan').title('ABSENSI KELAS [..] — BULAN [..] ' + YEAR, 'Isi H (hadir), S (sakit), I (izin), A (alpa)'); const w = [40, 180]; for (let d = 0; d < 31; d++) w.push(32); w.push(40, 40, 40, 40); x.w(w); x.head(3, 0, ['No', 'Nama', ...Array.from({ length: 31 }, (_, i) => i + 1), 'H', 'S', 'I', 'A']); for (let i = 0; i < 30; i++) { const r = 5 + i; x.set('A' + r, i + 1, BD); ['AH', 'AI', 'AJ', 'AK'].forEach((c, j) => x.set(c + r, `=COUNTIF(C${r}:AG${r},"${'HSIA'[j]}")`, { bd: true, b: true, al: 'center' })); } return x.d; },
    'Daftar Gaji Karyawan': () => { const x = Sheet('Daftar Gaji Karyawan').title('DAFTAR GAJI KARYAWAN — BULAN [..] ' + YEAR).w([40, 180, 120, 120, 110, 70, 110, 110, 130]); x.head(3, 0, ['No', 'Nama', 'Jabatan', 'Gaji Pokok', 'Tunjangan', 'Lembur (jam)', 'Upah Lembur', 'Potongan', 'Gaji Bersih']); x.set('K2', 'Upah/jam lembur:', { b: true }); x.set('L2', '25000', { fmt: 'rp', bg: '#fef08a' }); [['Budi', 'Staf', 3500000, 500000, 5, 100000], ['Sari', 'Admin', 3800000, 600000, 2, 0], ['Joko', 'Teknisi', 4000000, 700000, 10, 150000]].forEach((d, i) => { const r = 5 + i; x.row(r - 1, 0, [i + 1, ...d.slice(0, 2)], BD); x.set('D' + r, d[2], RP); x.set('E' + r, d[3], RP); x.set('F' + r, d[4], BD); x.set('G' + r, `=F${r}*$L$2`, RP); x.set('H' + r, d[5], RP); x.set('I' + r, `=D${r}+E${r}+G${r}-H${r}`, RPB); }); x.set('B9', 'TOTAL', { b: true }); ['D', 'E', 'G', 'H', 'I'].forEach((c) => x.set(c + '9', `=SUM(${c}5:${c}8)`, RPB)); return x.d; },
    'Invoice / Nota Penjualan': () => { const x = Sheet('Invoice').title('INVOICE / NOTA — [NAMA USAHA]', 'No: INV-[..] • Tanggal: [..]').w([40, 260, 70, 130, 140]); x.set('A3', 'Kepada: [Nama Pelanggan]'); x.head(5, 0, ['No', 'Barang / Jasa', 'Qty', 'Harga (Rp)', 'Subtotal (Rp)']); [['Produk A', 2, 50000], ['Produk B', 1, 120000], ['Jasa pemasangan', 1, 75000]].forEach((d, i) => { const r = 7 + i; x.set('A' + r, i + 1, BD); x.set('B' + r, d[0], BD); x.set('C' + r, d[1], BD); x.set('D' + r, d[2], RP); x.set('E' + r, `=IF(C${r}="","",C${r}*D${r})`, RP); }); for (let r = 10; r <= 14; r++) x.set('E' + r, `=IF(C${r}="","",C${r}*D${r})`, RP); x.set('D16', 'Total', { b: true }); x.set('E16', '=SUM(E7:E14)', RPB); x.set('D17', 'Diskon', {}); x.set('E17', '0', RP); x.set('D18', 'PPN 11%', {}); x.set('E18', '=(E16-E17)*11%', RP); x.set('D19', 'TOTAL BAYAR', { b: true }); x.set('E19', '=E16-E17+E18', { ...RPB, bg: '#dcfce7' }); x.set('A21', 'Terbilang:', { b: true }); x.set('B21', '=TERBILANG(E19)&" rupiah"', { i: true }); return x.d; },
    'RAB (Rencana Anggaran Biaya)': () => { const x = Sheet('RAB').title('RENCANA ANGGARAN BIAYA (RAB) — [NAMA PROYEK/KEGIATAN]').w([40, 260, 70, 80, 130, 140]); x.head(3, 0, ['No', 'Uraian Pekerjaan', 'Volume', 'Satuan', 'Harga Satuan', 'Jumlah']); [['Persiapan', 1, 'ls', 500000], ['Bahan utama', 20, 'unit', 85000], ['Upah tenaga kerja', 5, 'hari', 150000], ['Transportasi', 1, 'ls', 300000]].forEach((d, i) => { const r = 5 + i; x.set('A' + r, i + 1, BD); x.set('B' + r, d[0], BD); x.set('C' + r, d[1], BD); x.set('D' + r, d[2], BD); x.set('E' + r, d[3], RP); x.set('F' + r, `=C${r}*E${r}`, RP); }); x.set('B10', 'JUMLAH', { b: true }); x.set('F10', '=SUM(F5:F9)', RPB); x.set('B11', 'Biaya tak terduga 10%', {}); x.set('F11', '=F10*10%', RP); x.set('B12', 'TOTAL RAB', { b: true }); x.set('F12', '=F10+F11', { ...RPB, bg: '#dcfce7' }); return x.d; },
    'Stok Barang Gudang': () => { const x = Sheet('Stok Barang').title('KARTU STOK BARANG').w([40, 90, 200, 90, 90, 90, 100, 120]); x.head(3, 0, ['No', 'Kode', 'Nama Barang', 'Stok Awal', 'Masuk', 'Keluar', 'Stok Akhir', 'Status']); x.set('J2', 'Batas minimum:', { b: true }); x.set('K2', '10', { bg: '#fef08a' }); for (let i = 0; i < 20; i++) { const r = 5 + i; x.set('A' + r, i + 1, BD); if (i < 3) { x.set('B' + r, 'BRG-00' + (i + 1), BD); x.set('C' + r, ['Kertas A4', 'Tinta Printer', 'Map Plastik'][i], BD); x.set('D' + r, [50, 20, 100][i], BD); x.set('E' + r, [10, 5, 0][i], BD); x.set('F' + r, [25, 18, 30][i], BD); } x.set('G' + r, `=IF(C${r}="","",D${r}+E${r}-F${r})`, { bd: true, b: true }); x.set('H' + r, `=IF(G${r}="","",IF(G${r}<=$K$2,"⚠ Segera beli","Aman"))`, BD); } return x.d; },
    'Kas Kelas / Iuran': () => { const x = Sheet('Kas Kelas').title('KAS KELAS — IURAN MINGGUAN', 'Isi nominal yang dibayar tiap minggu').w([40, 180, 90, 90, 90, 90, 110]); x.head(3, 0, ['No', 'Nama', 'Minggu 1', 'Minggu 2', 'Minggu 3', 'Minggu 4', 'Total']); for (let i = 0; i < 32; i++) { const r = 5 + i; x.set('A' + r, i + 1, BD); x.set('G' + r, `=SUM(C${r}:F${r})`, RPB); } x.set('B38', 'TOTAL KAS', { b: true }); x.set('G38', '=SUM(G5:G36)', RPB); x.set('B39', 'Pengeluaran', {}); x.set('G39', '0', RP); x.set('B40', 'SALDO', { b: true }); x.set('G40', '=G38-G39', { ...RPB, bg: '#dcfce7' }); return x.d; },
    'Anggaran Rumah Tangga Bulanan': () => { const x = Sheet('Anggaran Bulanan').title('ANGGARAN BULANAN', 'Bandingkan rencana dan realisasi').w([220, 130, 130, 130, 120]); x.head(3, 0, ['Pos', 'Rencana', 'Realisasi', 'Selisih', 'Status']); [['Pendapatan', 6000000, 6000000], ['Makan & dapur', 2000000, 2200000], ['Listrik, air, internet', 600000, 550000], ['Transportasi', 500000, 450000], ['Pendidikan', 700000, 700000], ['Cicilan', 1000000, 1000000], ['Tabungan', 800000, 600000], ['Hiburan', 300000, 400000]].forEach((d, i) => { const r = 5 + i; x.set('A' + r, d[0], { bd: true, b: i === 0 }); x.set('B' + r, d[1], RP); x.set('C' + r, d[2], RP); x.set('D' + r, `=B${r}-C${r}`, RP); if (i) x.set('E' + r, `=IF(C${r}>B${r},"Boros","Hemat")`, BD); }); x.set('A14', 'Total Pengeluaran', { b: true }); x.set('C14', '=SUM(C6:C12)', RPB); x.set('A15', 'Sisa Uang', { b: true }); x.set('C15', '=C5-C14', { ...RPB, bg: '#dcfce7' }); return x.d; },
    'Rekap Penjualan Bulanan': () => { const x = Sheet('Rekap Penjualan').title('REKAP PENJUALAN ' + YEAR, 'Blok A4:B16 lalu tekan Grafik untuk melihat grafik').w([110, 140, 140, 140]); x.head(4, 0, ['Bulan', 'Penjualan', 'Target', 'Capaian']); ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'].forEach((b, i) => { const r = 6 + i - 1; x.set('A' + r, b, BD); x.set('B' + r, 10000000 + i * 750000, RP); x.set('C' + r, 12000000, RP); x.set('D' + r, `=B${r}/C${r}`, { fmt: 'pct', bd: true }); }); x.set('A17', 'TOTAL', { b: true }); x.set('B17', '=SUM(B5:B16)', RPB); x.set('C17', '=SUM(C5:C16)', RPB); x.set('D17', '=B17/C17', { fmt: 'pct', b: true }); return x.d; },
    'Jurnal Umum Akuntansi': () => { const x = Sheet('Jurnal Umum').title('JURNAL UMUM — [NAMA PERUSAHAAN]', 'Periode [Bulan] ' + YEAR).w([100, 280, 70, 140, 140]); x.head(3, 0, ['Tanggal', 'Keterangan / Akun', 'Ref', 'Debit', 'Kredit']); [['01/01', 'Kas', '111', 10000000, ''], ['', '    Modal', '311', '', 10000000], ['02/01', 'Peralatan', '121', 2500000, ''], ['', '    Kas', '111', '', 2500000], ['05/01', 'Kas', '111', 1500000, ''], ['', '    Pendapatan jasa', '411', '', 1500000]].forEach((d, i) => { const r = 5 + i; x.row(r - 1, 0, d, (j) => (j >= 3 ? RP : BD)); }); x.set('B30', 'JUMLAH', { b: true }); x.set('D30', '=SUM(D5:D29)', RPB); x.set('E30', '=SUM(E5:E29)', RPB); x.set('B31', 'Cek seimbang', {}); x.set('D31', '=IF(D30=E30,"✔ Seimbang","✘ Tidak seimbang")', { b: true }); return x.d; },
    'Neraca Saldo': () => { const x = Sheet('Neraca Saldo').title('NERACA SALDO — [NAMA PERUSAHAAN]', 'Per [tanggal]').w([80, 240, 140, 140]); x.head(3, 0, ['No Akun', 'Nama Akun', 'Debit', 'Kredit']); [['111', 'Kas', 9000000, ''], ['112', 'Piutang Usaha', 1200000, ''], ['121', 'Peralatan', 2500000, ''], ['211', 'Utang Usaha', '', 700000], ['311', 'Modal', '', 10000000], ['411', 'Pendapatan Jasa', '', 2500000], ['511', 'Beban Gaji', 500000, '']].forEach((d, i) => x.row(4 + i, 0, d, (j) => (j >= 2 ? RP : BD))); x.set('B13', 'JUMLAH', { b: true }); x.set('C13', '=SUM(C5:C12)', RPB); x.set('D13', '=SUM(D5:D12)', RPB); return x.d; },
    'Tabungan Pribadi': () => { const x = Sheet('Tabungan').title('CATATAN TABUNGAN', 'Target di sel E2').w([110, 220, 130, 130]); x.set('D2', 'Target:', { b: true, al: 'right' }); x.set('E2', '5000000', { fmt: 'rp', bg: '#fef08a' }); x.head(3, 0, ['Tanggal', 'Keterangan', 'Setor', 'Saldo']); x.set('A5', '01/01/' + YEAR, BD); x.set('B5', 'Setoran awal', BD); x.set('C5', '500000', RP); x.set('D5', '=C5', RPB); for (let r = 6; r <= 40; r++) x.set('D' + r, `=IF(C${r}="","",D${r - 1}+C${r})`, RPB); x.set('B42', 'Progres target', { b: true }); x.set('D42', '=MAX(D5:D40)/E2', { fmt: 'pct', b: true }); return x.d; },
    'Daftar Hadir Rapat': () => { const x = Sheet('Daftar Hadir').title('DAFTAR HADIR — [NAMA KEGIATAN]', 'Hari/Tanggal: [..]').w([40, 220, 180, 160, 140]); x.head(3, 0, ['No', 'Nama', 'Jabatan / Instansi', 'No. HP', 'Tanda Tangan']); for (let i = 0; i < 40; i++) { const r = 5 + i; x.set('A' + r, i + 1, BD); } x.set('B46', 'Jumlah hadir', { b: true }); x.set('C46', '=COUNTA(B5:B44)', { b: true }); return x.d; },
    'Jadwal Pelajaran': () => { const x = Sheet('Jadwal Pelajaran').title('JADWAL PELAJARAN KELAS [..]').w([110, 140, 140, 140, 140, 140]); x.head(3, 0, ['Jam', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat']); ['07.00-07.45', '07.45-08.30', '08.30-09.15', '09.15-09.30', '09.30-10.15', '10.15-11.00', '11.00-11.45', '11.45-12.30'].forEach((j, i) => { x.set('A' + (5 + i), j, { bd: true, b: true }); if (i === 3) for (const c of 'BCDEF') x.set(c + (5 + i), 'ISTIRAHAT', { bd: true, al: 'center', bg: '#fef9c3' }); }); return x.d; },
    'Hitung Diskon & Harga Jual': () => { const x = Sheet('Diskon').title('KALKULATOR HARGA JUAL & DISKON').w([220, 120, 110, 120, 140, 140]); x.head(3, 0, ['Produk', 'Harga Modal', 'Untung %', 'Harga Jual', 'Diskon %', 'Harga Akhir']); [['Kaos', 45000, 40, 10], ['Celana', 80000, 35, 15], ['Topi', 25000, 50, 0]].forEach((d, i) => { const r = 5 + i; x.set('A' + r, d[0], BD); x.set('B' + r, d[1], RP); x.set('C' + r, d[2], BD); x.set('D' + r, `=ROUND(B${r}*(1+C${r}/100),-2)`, RP); x.set('E' + r, d[3], BD); x.set('F' + r, `=D${r}*(1-E${r}/100)`, RPB); }); return x.d; },
    'Rekap Nilai Rapor': () => { const x = Sheet('Rekap Rapor').title('REKAP NILAI RAPOR KELAS [..]').w([40, 180, 70, 70, 70, 70, 70, 70, 90, 80]); x.head(3, 0, ['No', 'Nama', 'MTK', 'B.IND', 'B.ING', 'IPA', 'IPS', 'PKN', 'Rata-rata', 'Ranking']); for (let i = 0; i < 30; i++) { const r = 5 + i; x.set('A' + r, i + 1, BD); x.set('I' + r, `=IF(COUNT(C${r}:H${r})=0,"",ROUND(AVERAGE(C${r}:H${r}),2))`, { bd: true, b: true }); x.set('J' + r, `=IF(I${r}="","",RANK(I${r},$I$5:$I$34))`, { bd: true, al: 'center' }); } return x.d; },
  };

  // ============ GENERATOR SLIDE ============
  function slidesDeck(title, sections, themeIdx) {
    const th = EZ.Slides.THEMES[themeIdx % EZ.Slides.THEMES.length];
    const L = EZ.Slides.layout; const sl = [];
    const t = L('title', th); t.els[0].html = title; Object.assign(t.els[0], { y: 100, h: 210, fs: 46 }); Object.assign(t.els[1], { y: 340 }); t.els[1].html = '[Nama Penyaji] • [Sekolah / Instansi] • ' + YEAR; t.els[0].anim = 'fadeUp'; t.els[1].anim = 'blurIn'; sl.push(t);
    const trs = ['fade', 'slideL', 'zoomIn', 'cube', 'circle', 'flip', 'wipe', 'portal', 'curtain', 'blur'];
    sections.forEach(([h, items], i) => { const s = L('content', th); s.els[0].html = h; s.els[2].html = '<ul>' + items.map((x) => `<li>${x}</li>`).join('') + '</ul>'; s.els[0].anim = 'slideL'; s.els[2].anim = 'fadeUp'; s.tr = trs[(i + themeIdx) % trs.length]; s.els.push({ id: 'n' + EZ.uid(), t: 'btn', x: 760, y: 470, w: 170, h: 46, label: 'Lanjut ▶', action: 'next', bgc: th.a, color: '#111', fs: 18 }); sl.push(s); });
    const c = L('closing', th); c.tr = 'zoomIn'; c.els[0].anim = 'pop'; sl.push(c);
    return { type: 'slides', title: title.replace(/<br>/g, ' — ').replace(/<[^>]+>/g, ''), theme: themeIdx % EZ.Slides.THEMES.length, slides: sl };
  }
  const deckPkl = (m, i) => { const ks = m[4].split('|'); return slidesDeck('Presentasi Laporan PKL<br><span style="font-size:30px">' + m[0] + '</span>', [['Profil Tempat PKL', ['Nama: [Nama Perusahaan]', 'Alamat: [Alamat]', 'Bidang: ' + m[2]]], ['Tujuan PKL', ['Menerapkan ilmu ' + m[1], 'Mengenal dunia kerja', 'Membangun etos kerja']], ['Kegiatan Selama PKL', ks.slice(0, 4)], ['Kompetensi yang Didapat', ['Keterampilan teknis: ' + ks[0].toLowerCase(), 'Disiplin & tanggung jawab', 'Komunikasi & kerja tim']], ['Kendala & Solusi', ['Kendala: [..] → Solusi: [..]', 'Kendala: [..] → Solusi: [..]']], ['Kesimpulan & Saran', ['PKL meningkatkan kompetensi di bidang ' + m[2], 'Saran: [..]']]], i); };
  const deckSidang = (p, i) => slidesDeck('Sidang Skripsi<br><span style="font-size:28px">' + p[3] + '</span>', [['Latar Belakang', ['Fenomena: [..]', 'Kesenjangan: [..]', 'Urgensi penelitian']], ['Rumusan & Tujuan', ['Rumusan masalah 1', 'Rumusan masalah 2', 'Tujuan penelitian']], ['Metode Penelitian', ['Metode: ' + p[4], 'Subjek/sampel: [..]', 'Teknik analisis: [..]']], ['Hasil Penelitian', ['Hasil 1: [..]', 'Hasil 2: [..]']], ['Pembahasan', ['Kaitan hasil dengan teori', 'Perbandingan penelitian terdahulu']], ['Kesimpulan & Saran', ['Kesimpulan: [..]', 'Saran: [..]']]], i);
  const deckMapel = (mp, i) => slidesDeck('Materi ' + mp + '<br><span style="font-size:30px">[Judul Bab]</span>', [['Tujuan Pembelajaran', ['Siswa mampu [..]', 'Siswa mampu [..]']], ['Apersepsi', ['Pertanyaan pemantik: [..]?']], ['Materi Inti', ['Konsep 1: [..]', 'Konsep 2: [..]', 'Contoh: [..]']], ['Contoh Soal', ['Soal: [..]', 'Pembahasan: [..]']], ['Latihan / Diskusi', ['Kerjakan secara berkelompok: [..]']], ['Rangkuman', ['Poin penting 1', 'Poin penting 2']]], i);
  const DECKS = {
    'Pitch Deck Bisnis / Startup': [['Masalah', ['Masalah yang dialami pelanggan: [..]']], ['Solusi', ['Produk/jasa kami: [..]']], ['Pasar', ['Target pasar: [..]', 'Ukuran pasar: [..]']], ['Model Bisnis', ['Sumber pendapatan: [..]']], ['Tim', ['[Nama] — CEO', '[Nama] — CTO']], ['Kebutuhan Dana', ['Dana: Rp[..]', 'Penggunaan: [..]']]],
    'Profil Perusahaan': [['Tentang Kami', ['Didirikan [tahun]', 'Bergerak di bidang [..]']], ['Visi & Misi', ['Visi: [..]', 'Misi: [..]']], ['Produk & Layanan', ['[Produk 1]', '[Produk 2]']], ['Klien Kami', ['[Klien 1]', '[Klien 2]']], ['Kontak', ['Alamat: [..]', 'WA: [..]', 'Email: [..]']]],
    'Presentasi Kelompok (Tugas)': [['Anggota Kelompok', ['[Nama 1]', '[Nama 2]', '[Nama 3]']], ['Pendahuluan', ['Latar belakang topik']], ['Pembahasan', ['Poin 1', 'Poin 2', 'Poin 3']], ['Kesimpulan', ['[..]']], ['Sesi Tanya Jawab', ['Silakan bertanya 🙋']]],
    'Promosi Produk': [['Kenalan dengan Produk', ['Nama produk: [..]', 'Keunggulan utama: [..]']], ['Kenapa Harus Pilih Kami?', ['Kualitas', 'Harga terjangkau', 'Layanan cepat']], ['Harga & Promo', ['Harga normal: Rp[..]', 'Promo: [..]']], ['Cara Order', ['WA: [..]', 'Marketplace: [..]']]],
    'Laporan Kegiatan Organisasi': [['Ringkasan Kegiatan', ['Nama kegiatan', 'Waktu & tempat', 'Peserta']], ['Hasil Kegiatan', ['[..]']], ['Laporan Keuangan', ['Pemasukan: Rp[..]', 'Pengeluaran: Rp[..]']], ['Evaluasi', ['Kelebihan', 'Kekurangan', 'Saran']]],
    'Seminar Proposal Penelitian': [['Latar Belakang', ['[..]']], ['Rumusan Masalah', ['[..]']], ['Tujuan & Manfaat', ['[..]']], ['Kajian Teori', ['[..]']], ['Metode Penelitian', ['[..]']], ['Jadwal Penelitian', ['[..]']]],
    'Laporan Bulanan Kantor': [['Ringkasan Bulan Ini', ['Capaian utama', 'Angka kunci']], ['Kinerja per Divisi', ['[Divisi A]: [..]', '[Divisi B]: [..]']], ['Kendala', ['[..]']], ['Rencana Bulan Depan', ['[..]']]],
    'Sosialisasi / Penyuluhan': [['Pengertian', ['[..]']], ['Bahaya / Dampak', ['[..]']], ['Pencegahan', ['[..]']], ['Ajakan', ['Mari bersama [..]!']]],
  };

  // ============ KATALOG ============
  let catalog = null;
  T.CATS = ['Semua', 'Laporan PKL SMK', 'Proposal & Jurnal PKL', 'Laporan UKK', 'Surat PKL', 'Skripsi', 'Proposal Skripsi', 'Laporan Magang', 'Makalah', 'Laporan Praktikum', 'Jurnal Ilmiah', 'Laporan Keuangan', 'Lembar Hitung', 'Surat', 'Lamaran & CV', 'Proposal Kegiatan', 'Presentasi'];
  T.list = function () {
    if (catalog) return catalog;
    const L = []; const add = (cat, title, kind, sub, fn) => L.push({ id: 't' + L.length, cat, title, kind, sub, fn });
    SMK.forEach((m, i) => add('Laporan PKL SMK', 'Laporan PKL ' + m[0], 'doc', 'SMK • ' + m[1], () => lapPkl(m)));
    SMK.forEach((m) => add('Proposal & Jurnal PKL', 'Proposal PKL ' + m[0], 'doc', 'SMK • ' + m[1], () => propPkl(m)));
    SMK.forEach((m) => add('Proposal & Jurnal PKL', 'Jurnal Harian PKL ' + m[0], 'doc', 'SMK • ' + m[1], () => jurnalPkl(m)));
    SMK.forEach((m) => add('Laporan UKK', 'Laporan UKK ' + m[0], 'doc', 'SMK • ' + m[1], () => ukk(m)));
    SMK.forEach((m) => add('Surat PKL', 'Surat Permohonan PKL ' + m[1], 'doc', m[0], () => suratPkl(m)));
    SMK.forEach((m, i) => add('Presentasi', 'Presentasi PKL ' + m[0], 'slides', 'SMK • ' + m[1], () => deckPkl(m, i)));
    PRODI.forEach((p) => add('Skripsi', 'Skripsi ' + p[0], 'doc', p[4] + ' • ' + p[1], () => skripsi(p, false)));
    PRODI.forEach((p) => add('Proposal Skripsi', 'Proposal Skripsi ' + p[0], 'doc', p[4], () => skripsi(p, true)));
    PRODI.forEach((p) => add('Laporan Magang', 'Laporan Magang/KP ' + p[0], 'doc', p[1], () => magang(p)));
    PRODI.forEach((p) => add('Jurnal Ilmiah', 'Artikel Jurnal ' + p[0], 'doc', p[2], () => jurnal(p)));
    PRODI.forEach((p, i) => add('Presentasi', 'Sidang Skripsi ' + p[0], 'slides', p[4], () => deckSidang(p, i)));
    MAKALAH.forEach(([mp, ts]) => ts.forEach((t) => add('Makalah', 'Makalah ' + t, 'doc', mp, () => makalah(mp, t))));
    PRAKTIKUM.forEach((x) => add('Laporan Praktikum', 'Praktikum ' + x[0] + ': ' + x[1], 'doc', x[0], () => praktikum(x)));
    USAHA.forEach((u) => add('Laporan Keuangan', 'Laporan Keuangan ' + u, 'doc', 'Dokumen', () => lapKeu(u)));
    USAHA.forEach((u) => add('Laporan Keuangan', 'Laba Rugi ' + u, 'sheet', 'Rumus otomatis', () => shLabaRugi(u)));
    USAHA.forEach((u) => add('Laporan Keuangan', 'Neraca ' + u, 'sheet', 'Rumus otomatis', () => shNeraca(u)));
    USAHA.forEach((u) => add('Laporan Keuangan', 'Buku Kas Harian ' + u, 'sheet', 'Saldo otomatis', () => shKas(u)));
    MAPEL.forEach((mp) => add('Lembar Hitung', 'Daftar Nilai ' + mp, 'sheet', 'Nilai akhir & predikat otomatis', () => shNilai(mp)));
    Object.keys(MISC_SHEETS).forEach((k) => add('Lembar Hitung', k, 'sheet', 'Rumus otomatis', MISC_SHEETS[k]));
    SURAT.forEach((s) => add('Surat', s[0], 'doc', 'Surat resmi', () => surat(s)));
    POSISI.forEach((p) => add('Lamaran & CV', 'Surat Lamaran ' + p, 'doc', 'Lamaran kerja', () => lamaran(p)));
    POSISI.forEach((p) => add('Lamaran & CV', 'CV ' + p, 'doc', 'Daftar riwayat hidup', () => cv(p)));
    KEGIATAN.forEach((k) => add('Proposal Kegiatan', 'Proposal ' + k, 'doc', 'Kegiatan', () => proposalKeg(k)));
    KEGIATAN.forEach((k) => add('Proposal Kegiatan', 'LPJ ' + k, 'doc', 'Laporan pertanggungjawaban', () => laporanKeg(k)));
    add('Surat', 'Notulen Rapat', 'doc', 'Rapat', notulen);
    MAPEL.forEach((mp, i) => add('Presentasi', 'Materi Pembelajaran ' + mp, 'slides', 'Guru / siswa', () => deckMapel(mp, i)));
    Object.entries(DECKS).forEach(([k, secs], i) => add('Presentasi', k, 'slides', 'Siap pakai', () => slidesDeck(k, secs, i + 3)));
    catalog = L; return L;
  };
  T.build = function (id) {
    const t = T.list().find((x) => x.id === id); if (!t) return null;
    const d = t.fn(); d.id = EZ.uid(); d.title = d.title || t.title; return d;
  };
})();

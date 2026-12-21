/**
 * ═══════════════════════════════════════════════════════════════
 *  pAIz Engine v6.0
 *  Reusable knowledge base + answer logic for the Paiz™ Corp AI.
 *  Loaded by paizcorp/pAIz.html AND by thelegendoflegiona.github.io/gov/about/
 *  from https://faizzzlol.github.io/paizcorp/assets/js/pAIz-engine.js —
 *  keep this path and the public API (window.PaizEngine) stable.
 *
 *  CHANGELOG v6.0 (2026.12.14)
 *    + FN Squad knowledge: who they are, the four leaders, website history,
 *      community links, socials, house rules, strikes & appeals, safety,
 *      FreakyNews, FN Wrapped, squad updates, contact, privacy, brand.
 *      Source: fnsquadofficial/v2 (official site, confirmed 17 Nov 2026).
 *    + FN SMP now answers with the current V2 process (Discord whitelist);
 *      the April 2026 MineKeep details are kept but clearly marked as archive.
 *    + The LoL refresh: 7 departments, Ministry of Transport, Public Works,
 *      National Farm Complex, Kawaiisho rename, TL$ ⇄ Skycoin peg, new legal
 *      document numbers, treaties, The LoL Pack, Paiz Productions slate.
 *    + Restored the 17 gallery photo sets (IMG_KB was emptied in May 2026).
 *    + Smarter matching: accents/punctuation normalised, whole-word matching
 *      (no more "end" matching "recommend"), plurals and typo tolerance.
 *    + Built-in skills: calculator, TL$/SC/KC/Diamond converter, Malaysia
 *      date & time, coin flip, dice, random pick, thanks/bye small talk.
 *    + Live Paiz Shop stock and Paiz Chicken menu (read from the same JSON
 *      files the shops use), with a static fallback when offline.
 *    + "Did you mean…" suggestions instead of a dead-end fallback.
 * ═══════════════════════════════════════════════════════════════
 */
(function () {
  'use strict';

  /* ── ROOTS ── */
  const GALLERY_ROOT = 'https://thelegendoflegiona.github.io/gallery';
  const ISC_ROOT     = 'https://thelegendoflegiona.github.io/isc';
  const FN_ROOT      = 'https://fnsquadofficial.github.io/v2';
  // Original-era archive. Its repo name is offensive and is never shown as text;
  // when the repo is renamed, change this one line (see docs/MAINTENANCE.md).
  const FN_ARCHIVE   = 'https://faizzzlol.github.io/freakyniggas';
  const FN_DISCORD   = 'https://discord.gg/ymyZtpTqdr';
  const FN_EMAIL     = 'fnsquadofficial@gmail.com';
  const FN_WA = {
    main:    'https://chat.whatsapp.com/E0Z4puJdXR8HhRcjoce3h6',
    news:    'https://whatsapp.com/channel/0029VaofEGQCcW4rLi3dgk1A',
    updates: 'https://whatsapp.com/channel/0029Vb9OKJg2Jl8JxUVwxM31',
    smp:     'https://chat.whatsapp.com/KSmYT7l78lNAZNkuFx1spC',
  };
  const LIVE_URLS = {
    shop:    'https://raw.githubusercontent.com/faizzzlol/paizcorp/main/paizshop/data/products.json',
    chicken: 'https://raw.githubusercontent.com/faizzzlol/paizcorp/main/paizchicken/data/menu.json',
  };

  /* Small HTML helpers used by the answers below. */
  const A = (url, label) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
  const esc = (t) => String(t).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  /* ── BM DETECTION ── */
  const BM_WORDS = [
    'apa','siapa','macam','camne','mana','bila','kenapa','mcm','nk','nak','tak',
    'ada','tiada','boleh','bagus','habis','dah','sapa','la','lah',
    'kan','wei','weh','eh','aiyo','aih','haah','memang','pun',
    'je','tau','tahu','cerita','kisah','sejarah','tentang','bercerita','tolong',
    'tanya','mintak','minta','bagi','buat','pergi','balik','masuk','keluar',
    'pasal','sebab','kerana','sampai','punya','kita','kami','korang','diorang',
    'dia','mereka','saya','aku','ko','awak','hang','den','wak','abang','kakak',
    'adik','tunjuk','gambar','tengok','lihat','cari','nombor','semak',
    'permohonan','warganegara','rakyat','cara','masalah',
    'laporan','kad','pengenalan','daftar',
    'takde','xde','xtau','xtahu','sbb','sebb','bab','tlg','bg',
    'bgitu','begitu','camtu','mcmtu','nape','knp','knape','knaper',
    'ke','kah','dengan','pula','benda','berapa','pukul','tarikh','hari','ini',
    'kira','tukar','peraturan','ahli','pengasas','syarikat','kerajaan','jabatan',
    'terima','kasih','selamat','jumpa','lagi','sekarang','harga','kedai','makanan',
    // standard (formal) Bahasa Melayu question words and common words
    'apakah','siapakah','bagaimana','bagaimanakah','berapakah','bilakah','mengapa',
    'manakah','adakah','sila','terangkan','jelaskan','beritahu','maklumat','ialah',
    'adalah','yang','dan','untuk','anda','bagi','kewarganegaraan','mohon','memohon',
    'tentang','mengenai','sertai','menyertai','pelayan','berlian','sape','nape'
  ];

  /* Colloquial (bahasa basahan) markers. If a BM question has none of these,
     pAIz answers in standard Bahasa Melayu (DBP); if it has any, pAIz keeps
     its friendly chat voice. "Match how the user talks" (Faiz, Dec 2026). */
  const BM_CASUAL = [
    'aku','ko','kau','korang','diorang','dorang','hang','den','wak','awak',
    'nak','nk','tak','x','takde','xde','xtau','xtahu','tau','dah','je','jer','jee',
    'la','lah','wei','weh','eh','aiyo','aih','haah','camne','camtu','mcm','mcmtu',
    'macam','sapa','pasal','kat','mintak','tengok','nape','knp','knape','knaper',
    'sbb','sebb','tlg','bg','bgitu','ni','tu','kot','gak','jugak','gi',
    'bro','sis','bang','bos','boss','geng','gila','best','ok','okay','takpe','xpe',
    'yg','dgn','utk','tgk','dlm','org','skrg','mmg','dpt','cmne','camana','sape','nape'
  ];

  const EN_LOOKALIKE = ['ok','okay','best','bro','sis','boss','bos','x','eh','gi'];
  /* Returns false for English, 'casual' or 'formal' for Bahasa Melayu.
     Both BM values are truthy, so `bm ? … : …` keeps working everywhere. */
  function detectBM(q) {
    const low = q.toLowerCase();
    const w = low.split(/[\s,.!?;:()"']+/).filter(Boolean);
    const isBM = w.some(x => BM_WORDS.includes(x) || (BM_CASUAL.includes(x) && !EN_LOOKALIKE.includes(x))) ||
      /[a-z]{3,}(lah|kan|wei|weh|pun|je|dah)$/.test(low);
    if (!isBM) return false;
    const casual = w.some(x => BM_CASUAL.includes(x));
    return casual ? 'casual' : 'formal';
  }

  /* ── FORMAL BM ──
     pAIz's BM answers are written in a casual chat voice. When the user writes
     in standard Bahasa Melayu (detectBM -> 'formal', or a caller passes true),
     formalBM() rewrites that text into standard (DBP) Bahasa Melayu. It only
     touches text, never tags, links, <code> or <kbd>. Phrases go first, then
     single words. Add a phrase here when a formal answer reads badly. */
  const FORMAL_PHRASES = [
    [/Eh, wassup! Aku /g, 'Selamat datang! Saya '],
    [/Ada apa-apa lagi nak tanya\?/g, 'Ada apa-apa lagi yang ingin anda tanyakan?'],
    [/pAIz sentiasa ada kat sini\./g, 'pAIz sentiasa sedia membantu.'],
    [/Hmm, yang tu aku belum tahu lagi\./g, 'Maaf, saya belum mempunyai maklumat tentang perkara itu.'],
    [/Aku paling pandai pasal/g, 'Saya paling arif tentang'],
    [/Maksud kau mungkin:/g, 'Adakah maksud anda:'],
    [/Masukkan ID kau di bawah untuk lihat kad kau/g, 'Masukkan ID anda untuk melihat kad anda'],
    [/Aku pun boleh kira, tukar/g, 'Saya juga boleh membuat kiraan, menukar'],
    [/bagi tarikh & masa, dan lambung syiling/g, 'memberikan tarikh dan masa, serta melambung syiling'],
    [/Aku tahu pasal/g, 'Saya tahu tentang'],
    [/Tanya je:/g, 'Tanya sahaja:'],
    [/Dia la otak di sebalik semuanya:/g, 'Beliau ialah tokoh di sebalik semuanya:'],
    [/cadang TLSRL, komisen TLCC, tubuh TL Railways & Paiz Construction, lancar Paiz Shop, lulus The LoL Movie, buka Paiz Chicken, tubuh Paiz Industries/g,
      'mencadangkan TLSRL, menugaskan pembinaan TLCC, menubuhkan TL Railways dan Paiz Construction, melancarkan Paiz Shop, meluluskan The LoL Movie, membuka Paiz Chicken dan menubuhkan Paiz Industries'],
    [/Indah gila!/g, 'Sungguh indah!'],
    [/Epic gila\./g, 'Sungguh epik.'],
    [/Chaos gila!/g, 'Sungguh huru-hara!'],
    [/aku la tu!/g, 'itulah saya!'],
    [/(\S+) gila([!.])/g, (m, w, p) => 'sangat ' + w.toLowerCase() + p],
    [/sebelum tu /g, 'sebelum itu '],
    [/dalam game/g, 'dalam permainan'],
    [/server ni/g, 'pelayan ini'],
    [/semua kesan random dapat/g, 'semua kesan rawak diperoleh'],
    [/Diorang keluar/g, 'Mereka keluar'],
    [/dah tak aktif/g, 'sudah tidak aktif'],
    [/MUNGKIN DAH LAPUK/g, 'MUNGKIN SUDAH LAPUK'],
    [/Untuk main sekarang, tanya/g, 'Untuk bermain sekarang, tanya'],
    [/Tak boleh dibaiki/g, 'Tidak boleh dibaiki'],
    [/follow up/g, 'membuat susulan'],
    [/boleh cause TPS drops/g, 'boleh menyebabkan TPS menurun'],
  ];
  const FORMAL_WORDS = {
    aku:'saya', Aku:'Saya', kau:'anda', Kau:'Anda', ko:'anda', korang:'anda semua',
    diorang:'mereka', Diorang:'Mereka', je:'sahaja', nak:'mahu', tak:'tidak', Tak:'Tidak',
    takde:'tiada', dah:'sudah', kat:'di', pasal:'tentang', camne:'bagaimana',
    tu:'itu', ni:'ini', dulu:'dahulu', cuma:'hanya', bagi:'beri', guna:'gunakan',
    Guna:'Gunakan', mcm:'seperti', macam:'seperti', dapat:'mendapat', jadi:'menjadi',
    main:'bermain', baru:'baharu', join:'sertai', Join:'Sertai', report:'laporkan',
    Report:'Laporan', server:'pelayan', game:'permainan', chest:'peti', farm:'ladang',
    username:'nama pengguna', Username:'Nama pengguna', wallet:'dompet', Wallet:'Dompet',
    staff:'kakitangan', team:'pasukan', screenshot:'tangkapan skrin', Screenshot:'Tangkapan skrin',
    link:'pautan', update:'kemas kini', group:'kumpulan', channel:'saluran',
    preview:'pratonton', Preview:'Pratonton', series:'siri', chaos:'huru-hara', Chaos:'Huru-hara',
    epic:'epik', Epic:'Epik', upgrade:'naik taraf', autumn:'musim luruh',
    Founder:'Pengasas', Owner:'Pemilik', gaming:'permainan video', tech:'teknologi',
    default:'lalai', resources:'sumber', players:'pemain', loot:'rampasan',
    Server:'Pelayan', Staff:'Kakitangan', Group:'Kumpulan', Channel:'Saluran',
    tapi:'tetapi', bila:'apabila', Bila:'Apabila', ikut:'mengikut', Ikut:'Ikuti',
    nampak:'melihat', bagitahu:'beritahu', Emel:'E-mel', emel:'e-mel', screen:'skrin',
    Order:'Pesan', post:'hantaran', Plus:'Serta',
  };
  /* Fixes on the formal text (after the word swaps): verbs get their standard
     prefixes and a few casual sentences are rewritten whole. */
  const FORMAL_AFTER = [
    [/how to sertai FN SMP/g, 'how to join FN SMP'],
    [/Reka bentuk kerajaan/g, 'Mereka bentuk kerajaan'],
    [/Beli Minecraft Java\+Bedrock/g, 'Membeli Minecraft Java+Bedrock'],
    [/Visionary\. Yang menamakan semula/g, 'Visionary. Beliaulah yang menamakan semula'],
    [/Main adil —/g, 'Bermain secara adil —'],
    [/Cara Sertai FN SMP/g, 'Cara Menyertai FN SMP'],
    [/pautan\/screenshot/g, 'pautan/tangkapan skrin'],
    [/UltraX2020 menang \(4 undi\)/g, 'UltraX2020 memenangi pilihan raya (4 undi)'],
    [/\(Nov 8, 2023\)/g, '(8 Nov 2023)'],
    [/Imii Kun namakan semula\./g, 'Imii Kun menamakannya semula.'],
    [/Faiz & Dyno kalahkan/g, 'Faiz dan Dyno mengalahkan'],
    [/Ikan \(Ajim\) sertai malam yang sama/g, 'Ikan (Ajim) menyertai The LoL pada malam yang sama'],
    [/letak jawatan/g, 'meletakkan jawatan'],
    [/Dyno beli Minecraft semula/g, 'Dyno membeli semula Minecraft'],
    [/Web ecosystem penuh/g, 'Ekosistem web penuh'],
    [/Sertai 27 Feb 2023, malam yang sama/g, 'Menyertai The LoL pada 27 Feb 2023, malam yang sama'],
    [/companion berbeza yang gunakan akaun kedua/g, 'pemain berbeza yang menggunakan akaun kedua'],
    [/wajib hormati/g, 'wajib menghormati'],
    [/Apabila diluluskan, The Black House keluarkan/g, 'Apabila diluluskan, The Black House mengeluarkan'],
    [/untuk semak status/g, 'untuk menyemak status'],
    [/untuk sahkan status/g, 'untuk mengesahkan status'],
    [/dikira auto\)/g, 'ditambah secara automatik)'],
    [/boleh dipapar dan dicetak/g, 'boleh dipaparkan dan dicetak'],
    [/Menang pilihan raya/g, 'Memenangi pilihan raya'],
    [/dan tubuh semula/g, 'dan menubuhkan semula'],
    [/dikendalikan TL Railways/g, 'dikendalikan oleh TL Railways'],
    [/hanya dunia sekeliling mendapat nama baharu/g, 'hanya dunia di sekelilingnya yang mendapat nama baharu'],
    [/Main percuma;/g, 'Percuma untuk dimainkan;'],
    [/tidak pernah jual/g, 'tidak pernah menjual'],
    [/boleh melihat nombor telefon/g, 'boleh melihat nombor telefon'],
    [/gunakan alamat yang pasukan beri/g, 'gunakan alamat yang diberikan oleh pasukan'],
    [/Laporan bug kepada kakitangan/g, 'Laporkan pepijat kepada kakitangan'],
    [/atau curi dari/g, 'atau mencuri dari'],
    [/Kakitangan tidak akan minta password/g, 'Kakitangan tidak akan meminta kata laluan'],
    [/Nak rehat untuk exam\? Minta kakitangan simpan claim\./g, 'Mahu berehat untuk peperiksaan? Minta kakitangan menyimpan claim anda.'],
    [/mahu rehat untuk exam\? Minta kakitangan simpan claim\./g, 'Mahu berehat untuk peperiksaan? Minta kakitangan menyimpan claim anda.'],
    [/declare alt kepada kakitangan/g, 'isytiharkan akaun alt kepada kakitangan'],
    [/siapa yang laporkan/g, 'siapa yang membuat laporan'],
    [/dikira langgar peraturan/g, 'dikira melanggar peraturan'],
    [/kakitangan semak log dan perlukan/g, 'kakitangan menyemak log dan memerlukan'],
    [/Black House akan semak dalam masa/g, 'Black House akan menyemaknya dalam tempoh'],
    [/The Black House terbitkan/g, 'The Black House menerbitkan'],
    [/Pandu hala tuju/g, 'Memandu hala tuju'],
    [/Ketuai identiti visual/g, 'Mengetuai identiti visual'],
    [/\(dia yang lulus aset jenama\)/g, '(beliau yang meluluskan aset jenama)'],
    [/pemimpin setuju/g, 'pemimpin bersetuju'],
    [/untuk ikut kemas kini/g, 'untuk mengikuti kemas kini'],
    [/peraturan dinilai mengikut maksud/g, 'peraturan dinilai mengikut maksud'],
    [/Kakitangan mengikut standard lebih tinggi/g, 'Kakitangan mematuhi standard yang lebih tinggi'],
    [/Orang kata stop, stop\./g, 'Jika seseorang meminta anda berhenti, berhentilah.'],
    [/yang galakkan cederakan diri/g, 'yang menggalakkan perbuatan mencederakan diri'],
    [/Jangan sebar /g, 'Jangan sebarkan '],
    [/sebelum iklan\./g, 'sebelum membuat iklan.'],
    [/alt untuk elak hukuman/g, 'akaun alt untuk mengelak hukuman'],
    [/Ikuti topik &amp; gunakan/g, 'Patuhi topik &amp; gunakan'],
    [/Ikuti topik & gunakan/g, 'Patuhi topik & gunakan'],
    [/kumpulan\/channel/g, 'kumpulan/saluran'],
    [/Lepas itu,/g, 'Selepas itu,'],
    [/— dua admin lulus/g, '— diluluskan oleh dua admin'],
    [/— admin lulus/g, '— diluluskan oleh admin'],
    [/Terus ban:/g, 'Larangan serta-merta:'],
    [/elak ban\./g, 'mengelak larangan.'],
    [/Admin lain semak/g, 'Admin lain menyemaknya'],
    [/orang dewasa hanya mesej mereka/g, 'orang dewasa hanya menghantar mesej kepada mereka'],
    [/tidak akan minta butiran/g, 'tidak akan meminta butiran'],
    [/gambar budak bawah umur/g, 'gambar kanak-kanak bawah umur'],
    [/jangan jumpa orang/g, 'jangan berjumpa orang'],
    [/secara peribadi bila-bila masa/g, 'secara peribadi pada bila-bila masa'],
    [/syarikat terlibat yang kata/g, 'kenyataan syarikat yang terlibat'],
    [/media bereputasi lapor, belum disahkan sendiri/g, 'dilaporkan oleh media bereputasi, belum disahkan sendiri'],
    [/Editor balas dalam 24 jam/g, 'Editor akan membalas dalam tempoh 24 jam'],
    [/dan mahu credit atau tidak/g, 'dan sama ada anda mahu dikreditkan'],
    [/apabila berlaku,/g, 'masa kejadian,'],
    [/ayat sendiri/g, 'ayat FreakyNews sendiri'],
    [/PM janji/g, 'Perdana Menteri berjanji mengambil'],
    [/ tayang di Malaysia/g, ' ditayangkan di Malaysia'],
    [/Verstappen menang/g, 'Verstappen memenangi'],
    [/Wrapped 2026 keluar/g, 'Wrapped 2026 dilancarkan'],
    [/GTA VI keluar/g, 'GTA VI dilancarkan pada'],
    [/sudah live:/g, 'kini tersedia:'],
    [/Tekan Start dan swipe\./g, 'Tekan Start dan leret.'],
    [/dimuatkan hanya apabila/g, 'hanya dimuatkan apabila'],
    [/sebab ia letak nama ahli sebelah stat chat/g, 'kerana ia memaparkan nama ahli di sebelah statistik sembang'],
    [/Ahli boleh minta dibuang/g, 'Ahli boleh meminta nama mereka dibuang'],
    [/laman contact buka draf e-mel/g, 'halaman Contact membuka draf e-mel'],
    [/— balas dalam 24 jam/g, '— dibalas dalam tempoh 24 jam'],
    [/mesej admin secara peribadi/g, 'hantar mesej kepada admin secara peribadi'],
    [/\(PDPA\)/g, '(APDP)'],
    [/tidak muat apa-apa/g, 'tidak memuatkan apa-apa'],
    [/WhatsApp tutup saluran/g, 'WhatsApp menutup saluran'],
    [/tidak boleh melihat atau mengikut saluran/g, 'tidak boleh melihat atau mengikuti saluran'],
    [/sedang semak hantaran lama dan ganti/g, 'sedang menyemak hantaran lama dan menggantikan'],
    [/kemas kini WhatsApp dan cuba/g, 'Kemas kini WhatsApp dan cuba'],
    [/Main tidak perlu derma/g, 'Bermain tidak memerlukan derma'],
    [/yang uruskan semua/g, 'yang menguruskan semua'],
    [/Tugaskan, selia & selenggara/g, 'Menugaskan, menyelia dan menyelenggara'],
    [/— jadikan Landen/g, '— menjadikan Landen'],
    [/, beri autonomi/g, ', memberikan autonomi'],
    [/— lantik The LoL/g, '— melantik The LoL'],
    [/ beri pihak /g, ' bagi pihak '],
    [/Minecraft import sendiri/g, 'Minecraft akan mengimportnya sendiri'],
    [/— letak dalam/g, '— letakkan dalam'],
    [/Imii Kun bina di sini/g, 'Imii Kun membina di sini'],
    [/Mula penggerak/g, 'Permulaan penggerak'],
    [/bersama lawan dragon/g, 'bersama-sama melawan naga'],
    [/Dan End Poem sendiri address/g, 'Malah End Poem sendiri menyapa'],
    [/dengan full enchants/g, 'dengan enchantment penuh'],
    [/semua kesan rawak diperoleh/g, 'semua kesan rawak diperoleh'],
  ];
  const FW_RE = new RegExp('(^|[^\\p{L}\\d_#/@.-])(' + Object.keys(FORMAL_WORDS).join('|') + ')(?=$|[^\\p{L}\\d_@-])', 'gu');
  function formalBM(html) {
    let skip = 0;
    return String(html).split(/(<[^>]+>)/).map(seg => {
      if (seg.startsWith('<')) {
        if (/^<(code|kbd)\b/i.test(seg)) skip++;
        else if (/^<\/(code|kbd)>/i.test(seg)) skip = Math.max(0, skip - 1);
        return seg;
      }
      if (skip || !seg) return seg;
      let t = seg;
      for (const [re, to] of FORMAL_PHRASES) t = t.replace(re, to);
      t = t.replace(FW_RE, (m, pre, w) => pre + FORMAL_WORDS[w]);
      for (const [re, to] of FORMAL_AFTER) t = t.replace(re, to);
      return t;
    }).join('');
  }
  const wantsFormal = (bm) => bm === 'formal' || bm === true;

  /* ── PORTALS (unchanged) ── */
  const PORTALS = [
    { tag:'NATION HOME',   name:'The Legend of Legiona',       url:'https://thelegendoflegiona.github.io/',                                  desc:'Visitor guide — destinations, history, network, founders' },
    { tag:'EXPLORE',       name:'Explore The LoL',              url:'https://thelegendoflegiona.github.io/explore/',                          desc:'Top destinations — TLCC, TLSRL, terminals, farms, Black House' },
    { tag:'VISIT',         name:'Plan Your Visit',              url:'https://thelegendoflegiona.github.io/visit/',                            desc:'How to join the server, getting around by TLSRL, FAQ' },
    { tag:'GOVERNMENT',    name:'Government Portal',            url:'https://thelegendoflegiona.github.io/gov/',                                   desc:'Proclamation, history, departments, megaprojects' },
    { tag:'BLACK HOUSE',   name:'Office of the President',      url:'https://thelegendoflegiona.github.io/gov/',                        desc:'The Black House — executive office of Faiz4224' },
    { tag:'INTELLIGENCE',  name:'ISC Portal',                   url:'https://thelegendoflegiona.github.io/isc/',                                   desc:'Internal Security Control — intelligence agency' },
    { tag:'ISC ARCHIVE',   name:'ISC National Transparency',    url:'https://thelegendoflegiona.github.io/isc/national/',                          desc:'Public records, TLIO history, operational timeline' },
    { tag:'ISC SEARCH',    name:'ISC Public Archive Search',    url:'https://thelegendoflegiona.github.io/isc/search/',                            desc:'Declassified missions, legal docs, incidents' },
    { tag:'CITIZENSHIP',   name:'Citizenship Portal',           url:'https://thelegendoflegiona.github.io/gov/systems/citizenship/',               desc:'Apply, renew, check eligibility and obligations' },
    { tag:'CITIZEN STATUS',name:'Citizenship Status Checker',   url:'https://thelegendoflegiona.github.io/gov/systems/citizenship/status',         desc:'Check application status by reference number' },
    { tag:'NIS PORTAL',    name:'National ID Portal',           url:'https://thelegendoflegiona.github.io/gov/systems/id/',                        desc:'THELOLGOV-NIS · National Identification System — ID services hub' },
    { tag:'NIS REGISTRY',  name:'Citizen Registry',             url:'https://thelegendoflegiona.github.io/gov/systems/id/registry',                desc:'Publicly verify any The LoL National ID number (THELOL-YYYY-#####)' },
    { tag:'NIS ID CARD',   name:'Digital ID Card Viewer',       url:'https://thelegendoflegiona.github.io/gov/systems/id/id-card',                 desc:'View your official digital NIC — enter your THELOL ID' },
    { tag:'LEGAL DOCS',    name:'Legal Archive',                url:'https://thelegendoflegiona.github.io/gov/systems/archives/',                  desc:'All acts, proclamations, decrees — searchable' },
    { tag:'HISTORY',       name:'About The LoL',                url:'https://thelegendoflegiona.github.io/about/',                            desc:'Full interactive national timeline — 8 chapters' },
    { tag:'GALLERY',       name:'Photo Gallery',                url:'https://thelegendoflegiona.github.io/gallery/',                               desc:'Complete photo archive 2020–2024, 8 eras' },
    { tag:'TRANSPORT',     name:'TL Railways',                  url:'https://faizzzlol.github.io/paizcorp/tlrailways/',                            desc:'4 lines, TLSRL, Monorail, LRT, HSB' },
    { tag:'TLSRL',         name:'TLSRL Project Brief',          url:'https://faizzzlol.github.io/paizcorp/paizconstruction/tlsrl',                 desc:'Paiz Construction flagship rail link, full spec sheet' },
    { tag:'TLSRL',         name:'TLSRL route documentation',          url:'https://faizzzlol.github.io/paizcorp/tlrailways/tlsrl',                 desc:'Route map, segment coordinates, stations' },
    { tag:'CONSTRUCTION',  name:'Paiz Construction',            url:'https://faizzzlol.github.io/paizcorp/paizconstruction/',                      desc:'SUB-02 · national contractor · TLSRL, TLCC, farms, roads' },
    { tag:'PAIZ CORP',     name:'Paiz™ Corp Hub',               url:'https://faizzzlol.github.io/paizcorp/',                                      desc:'7 companies in 4 divisions, ecosystem map, portfolio' },
    { tag:'RETAIL',        name:'Paiz Shop',                    url:'https://faizzzlol.github.io/paizcorp/paizshop/',                              desc:'Minecraft item store, diamond prices, order system' },
    { tag:'FOOD',          name:'Paiz Chicken',                 url:'https://faizzzlol.github.io/paizcorp/paizchicken/',                           desc:'Virtual food ordering across Skyxion' },
    { tag:'FILM STUDIO',   name:'Paiz Productions',             url:'https://faizzzlol.github.io/paizcorp/paizproductions/',                       desc:'Official film studio, 3 productions' },
    { tag:'FEATURE FILM',  name:'The LoL: The Movie',           url:'https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie',            desc:'In production — cast, synopsis, production notes' },
    { tag:'CURRENCY',      name:'TL$ Currency Converter',       url:'https://thelegendoflegiona.github.io/gov/finance/',                           desc:'TL Dollar exchange rates, EN/BM bilingual' },
    { tag:'MINISTRY',      name:'Ministry of Transport',        url:'https://thelegendoflegiona.github.io/gov/systems/transport/',                 desc:'DEPT-04 · regulates and licenses transport operators (TL Railways, MOT-TLR-001)' },
    { tag:'PUBLIC WORKS',  name:'Public Works Division',        url:'https://thelegendoflegiona.github.io/gov/systems/publicworks/',               desc:'DEPT-05 · megaprojects, roads, farms, contractor Paiz Construction' },
    { tag:'RESOURCE PACK', name:'The LoL Pack',                 url:'https://thelegendoflegiona.github.io/pack/',                             desc:'Official resource pack · v1.1.0 stable · .mcpack · MC 1.20+' },
    { tag:'DEFENCE TECH',  name:'Paiz Industries',              url:'https://faizzzlol.github.io/paizcorp/paizindustries/',                       desc:'SUB-07 · high tech & military-grade · redstone, defence, arsenal, aerospace' },
    { tag:'AI ASSISTANT',  name:'pAIz v6.0',                    url:'https://faizzzlol.github.io/paizcorp/pAIz',                                   desc:'Paiz™ Corp SUB-06 · AI assistant · slash commands · EN & BM' },
    { tag:'FN SQUAD',      name:'FN Squad — Official Website',  url:`${FN_ROOT}/`,                                                                  desc:'Independent Malaysian creator & gaming community · V2, the sole official site' },
    { tag:'FN SQUAD',      name:'FN Squad — About & Team',      url:`${FN_ROOT}/about/`,                                                            desc:'Faiz (Ares), Harkesh (Prometheus), Asyraf (Hera), Firas (Daredevil)' },
    { tag:'FN COMMUNITY',  name:'FN Squad Community',           url:`${FN_ROOT}/community/`,                                                        desc:'Official links, house rules, age & safety, reports, strikes & appeals' },
    { tag:'FREAKYNEWS',    name:'FreakyNews',                   url:`${FN_ROOT}/freakynews/`,                                                       desc:'Gaming, tech, Malaysia & culture news · every story sourced and labelled' },
    { tag:'FN SMP',        name:'FN SMP',                       url:`${FN_ROOT}/fn-smp/`,                                                           desc:'FN Squad Minecraft server · apply for the whitelist in Discord' },
    { tag:'FN WRAPPED',    name:'FN Wrapped 2025–26',           url:`${FN_ROOT}/wrapped/`,                                                          desc:'The squad’s year in the group chats · stats, awards, soundtrack' },
    { tag:'FN HELP',       name:'FN Squad Help Centre',         url:`${FN_ROOT}/help/`,                                                             desc:'Joining, FN SMP, FreakyNews tips & corrections, reports, privacy' },
    { tag:'FN CONTACT',    name:'Contact FN Squad',             url:`${FN_ROOT}/contact/`,                                                          desc:`Email ${FN_EMAIL} · general, collabs, tips, editorial, privacy` },
    { tag:'FN POLICIES',   name:'FN Squad Policies & Notices',  url:`${FN_ROOT}/legal/`,                                                            desc:'Terms, privacy, accessibility, service notices' },
    { tag:'FN DISCORD',    name:'FN Squad Discord',             url:FN_DISCORD,                                                                     desc:'Chat, moderation and FN SMP whitelist applications' },
    { tag:'FN ARCHIVE',    name:'FN Original Era Archive',      url:`${FN_ARCHIVE}/`,                                                               desc:'Historic FN website (2024–Apr 2026) · old branding, may be outdated' },
    { tag:'FN ARCHIVE',    name:'FN SMP (Original Era page)',   url:`${FN_ARCHIVE}/minecraft/fnsmp`,                                                desc:'Archived Apr 2026 FN SMP page · V1.3.3, MineKeep · may be outdated' },
  ];

  /* ── IMAGE KNOWLEDGE BASE ──
     Restored in v6.0: the 5b82153 edit replaced these entries with a placeholder,
     which silently broke every "show me …" request. Photos are hosted on i.ibb.co
     and are the same files the Gallery site uses. The four ISC photo sets were not
     restored because their files no longer exist in the ISC repository. */
  const IMG_KB = [
    {
      id:'img_neverland', cat:'images',
      kw:['neverland','show neverland','neverland 2020','gambar neverland','tunjuk neverland','era 0','pre era','before the sus','sebelum the sus','neverland photos','era neverland','show era 0'],
      era:'ERA 0 // PRE-THE-SUS // 2020',
      images:[
        `https://i.ibb.co/VYvYdGrm/by-DYNO-a-selfie-with-syaz-dyno-and-unidentified-player.jpg`,
        `https://i.ibb.co/zWsF28tk/by-DYNO-maybe-BEFORE-THE-FLOWEY-BLOODMOON-EVENT.jpg`,
        `https://i.ibb.co/VW4SSyJN/IDK.jpg`,
        `https://i.ibb.co/6hLjDgZ/sendby-DYNO.jpg`,
      ],
      r:(bm)=>bm
        ?`Ini gambar dari <strong>Era Neverland (2020)</strong> — zaman sebelum The Sus, sebelum The LoL. Server Skyxion awal. Gambar oleh Dyno.`
        :`Photos from the <strong>Neverland Era (2020)</strong> — before The Sus, before The LoL. The earliest surviving images from Skyxion's first days. Shot by Dyno.`,
    },
    {
      id:'img_sus', cat:'images',
      kw:['the sus','show the sus','sus base','first base','artificial island','asal the sus','gambar the sus','tunjuk the sus','sus island','sus era','era 1','show era 1','tunjuk era 1'],
      era:'ERA 1 // THE SUS // 2022',
      images:[
        `https://i.ibb.co/4ZD2SHxM/by-DYNO-FIRST-THE-SUS-BASE.jpg`,
      ],
      r:(bm)=>bm
        ?`<strong>Pangkalan Sus Pertama</strong> — pulau buatan di mana semuanya bermula. Faiz4224, ItzDynozz, dan Imii Kun bina di sini — farm, chest, furnace.`
        :`<strong>The First Sus Base</strong> — the artificial island where it all began. Faiz4224, ItzDynozz and Imii Kun built everything here — farms, chests, furnaces. This is the moment that started it all.`,
    },
    {
      id:'img_founded', cat:'images',
      kw:['the lol founded','penubuhan','founded','first day','hari pertama','gambar penubuhan','tunjuk penubuhan','founding day','1st day thelol','show founding','era 2','first the lol','2023 february','feb 2023'],
      era:'ERA 2 // GOLDEN ERA // FEB 2023',
      images:[
        `https://i.ibb.co/mrHzmLX8/2023-02-21-7-12-04-PM-by-Faiz4224-THE-LOL-WAS-FOUNDED.png`,
        `https://i.ibb.co/ZZVdQKh/2023-02-20-BY-Faiz4224-FIRST-SPAWN-INTO-THE-SERVER-IN-WORLD-SPAWNPOINT.png`,
        `https://i.ibb.co/WNcmFYs1/2023-02-21-OTW-TO-THE-LOL-WITH-IMII.png`,
        `https://i.ibb.co/pBrQDV83/2023-02-22-BY-Faiz4224-EARLY.png`,
      ],
      r:(bm)=>bm
        ?`<strong>The Legend of Legiona diasaskan</strong> pada 21 Februari 2023, pukul 7:12 PM. Imii Kun menamakan semula The Sus. Sejarah bermula.`
        :`<strong>The Legend of Legiona was founded</strong> on February 21, 2023 at 7:12 PM. The moment Imii Kun renamed The Sus and history began. First spawn, the journey across the ocean, the earliest settlement.`,
    },
    {
      id:'img_city', cat:'images',
      kw:['the lol city','bandar thelol','city view','pandangan bandar','gambar bandar','tunjuk bandar','show city','main road','jalan utama','golden era','city photos','lol city','show lol city','city thelol'],
      era:'ERA 2 // GOLDEN ERA // 2023',
      images:[
        `https://i.ibb.co/DDGdDZvQ/2023-04-29-4.png`,
        `https://i.ibb.co/Y9xKxXC/2023-05-12-5.png`,
        `https://i.ibb.co/nM2WjjQ1/2023-04-15-6.png`,
        `https://i.ibb.co/tpMvtZLT/2023-05-01-2.png`,
      ],
      r:(bm)=>bm
        ?`<strong>The LoL City</strong> semasa era keemasannya — jalan utama, TLCC Twin Towers, dan pokok cherry blossom. Indah gila! 🌸`
        :`<strong>The LoL City</strong> during the Golden Era — the main road with TLCC Twin Towers dominating the skyline, cherry blossom trees, and the THE LOL globe structure. The city at its most beautiful.`,
    },
    {
      id:'img_tlcc', cat:'images',
      kw:['tlcc','twin towers','menara kembar','tlcc view','top of tlcc','tlcc construction','tlcc photos','gambar tlcc','tunjuk tlcc','show tlcc','convention centre','menara'],
      era:'ERA 2 // GOLDEN ERA // 2023',
      images:[
        `https://i.ibb.co/5hTVcQGC/2023-03-03-BY-Faiz4224-THE-LOL-CITY-VIEW-FROM-TLCC.png`,
        `https://i.ibb.co/dJrw5Z81/2023-03-03-BY-Faiz4224-HIGHEST-STRUCTURED-IN-THE-LOL-AND-SKYXION.png`,
        `https://i.ibb.co/gZZCwRq8/2023-04-15-BY-Faiz4224-FIRST-ELEVATOR-INSIDE-TLCC-IN-THE-LOL.png`,
        `https://i.ibb.co/PZGtQbpZ/2023-04-29-2.png`,
      ],
      r:(bm)=>bm
        ?`<strong>TLCC Twin Towers</strong> — mercu tanda paling ikonik The LoL. Dari puncak menara (Y=320 — had ketinggian Minecraft!), lif pertama dalam TLCC, dan tapak pembinaan Menara 2.`
        :`<strong>TLCC Twin Towers</strong> — The LoL's most iconic landmark. The view from the absolute height limit (Y=320!), the first elevator inside TLCC, and Tower 2 groundbreaking. The tallest structure in all of Skyxion.`,
    },
    {
      id:'img_map', cat:'images',
      kw:['territory','map','peta','tunjuk peta','show map','gambar peta','thelol map','peta thelol','seed map','chunkbase','territory map'],
      era:'ERA 2 // GOLDEN ERA // 2023',
      images:[
        `https://i.ibb.co/4Rv4T2pJ/by-FAIZ-THE-LOL-MAP-INGAME.png`,
        `https://i.ibb.co/Lqd9CQ2/THE-LOL-MAP.png`,
        `https://i.ibb.co/Lh87B6d2/2023-04-14-3.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Peta Wilayah The LoL</strong> — peta dalam game dan peta ChunkBase rasmi (Seed 1371621129). Lokasi: The LoL City, Highlands, Hi-Tech, Outpost, Flutopia, Bandar The LoL.`
        :`<strong>The LoL Territory Maps</strong> — the in-game map and the official ChunkBase seed map (Seed 1371621129, Bedrock 1.19). Locations: The LoL City, Highlands, Hi-Tech, Outpost, Flutopia, Bandar The LoL.`,
    },
    {
      id:'img_farm', cat:'images',
      kw:['farm','iron farm','ladang','national farm','gambar farm','show farm','tunjuk farm','first farm','ikan farm'],
      era:'ERA 2 // GOLDEN ERA // APR 2023',
      images:[
        `https://i.ibb.co/0VmLfrCV/2023-04-20-BY-Faiz4224-FIRST-IRON-FARM-BY-IKAN.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Iron Farm Pertama</strong> — dibina oleh Ikan (ikanuwu). Pandangan dari atas platform air yang dikelilingi ladang buluh. Mula penggerak ekonomi The LoL!`
        :`<strong>The First Iron Farm</strong> — built by Ikan (ikanuwu). Aerial view of the water platform surrounded by bamboo farms. The beginning of The LoL's economic engine.`,
    },
    {
      id:'img_tlsrl', cat:'images',
      kw:['tlsrl','show tlsrl','railway photos','gambar kereta api','tunjuk tlsrl','railway','train','tren','rail','kereta api','track','landasan','tlsrl photos','railway images'],
      era:'ERA 5 // RESTORATION // 2024',
      images:[
        `https://i.ibb.co/7tbWqfHQ/2024-01-13-1.png`,
        `https://i.ibb.co/v4SVbcPb/2024-01-24.png`,
        `https://i.ibb.co/d08zkbm0/2024-02-04-1.png`,
        `https://i.ibb.co/fdVw3T2X/2024-01-27-1.png`,
      ],
      r:(bm)=>bm
        ?`<strong>TLSRL — The LoL–Spawn Railway Link</strong>: Binaan rel merentasi hutan autumn, stesen platform waktu malam, jambatan viadukt, dan landasan yang dibina blok demi blok. Lebih 4,800 blok! 🚂`
        :`<strong>TLSRL Railway</strong> in construction — riding through an autumn forest valley, the platform station at night lit by lanterns, viaduct bridges crossing gorges, and track laying in the rain. This is how 4,800+ blocks gets built — one block at a time.`,
    },
    {
      id:'img_terminal', cat:'images',
      kw:['terminal','terminal bersepadu spawn','spawn terminal','gambar terminal','tunjuk terminal','show terminal','station','stesen spawn','integrated terminal'],
      era:'ERA 5 // RESTORATION // APR 2024',
      images:[
        `https://i.ibb.co/XfNtsXd2/2024-04-05.png`,
        `https://i.ibb.co/wZjXP5xp/2024-04-05-1.png`,
        `https://i.ibb.co/0jWGYVvK/2024-04-05-2.png`,
        `https://i.ibb.co/6KJgSDd/2024-04-05-3.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Terminal Bersepadu Spawn</strong> — pusat TLSRL. Dewan agung dengan arah ke Platform 1&2, HSB, Kafeteria, Info, E-Chest. Bangunan dalaman paling gah dalam sejarah The LoL!`
        :`<strong>Terminal Bersepadu Spawn</strong> — TLSRL's centrepiece. The grand hall with directional signs to Platforms 1&2, HSB, Food Court, Info, E-Chest. Portrait artwork on walls. Multi-level with Level G. The most ambitious interior build in The LoL's history.`,
    },
    {
      id:'img_dragon', cat:'images',
      kw:['ender dragon','dragon','end','naga','gambar dragon','show dragon','tunjuk dragon','fight dragon','lawan dragon','the end','end poem','end poem faiz','faiz4224 end poem'],
      era:'ERA 7 // FINAL ACTIVE ERA // JUNE 2024',
      images:[
        `https://i.ibb.co/20CyTH5d/2024-06-22-3.png`,
        `https://i.ibb.co/2YcfFD81/2024-06-22-4.png`,
        `https://i.ibb.co/GvZRd3R5/2024-06-22-5.png`,
        `https://i.ibb.co/JDtGL07/2024-06-22-6.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Pertarungan Ender Dragon</strong> — Faiz4224 dan Dyno (LonelyDynozz) bersama lawan dragon. Chat: "3...2...1..." Epic gila. Dan End Poem sendiri address <strong>Faiz4224?</strong> — "Yes. Take care." Day 936. 👑`
        :`<strong>The Ender Dragon fight</strong> — Faiz4224 and LonelyDynozz (Dyno) counting down together. The dragon's HP bar. And then… the End Poem itself addresses <strong>Faiz4224?</strong> — "Yes. Take care. It has reached a higher level now." Day 936.`,
    },
    {
      id:'img_end_city', cat:'images',
      kw:['end city','elytra','purpur','gambar end city','show end city','tunjuk end city','flying elytra','end city photos'],
      era:'ERA 7 // FINAL ACTIVE ERA // JUNE 2024',
      images:[
        `https://i.ibb.co/LdWYydDn/2024-06-22-7.png`,
        `https://i.ibb.co/PZJK4dv0/2024-06-22-8.png`,
      ],
      r:(bm)=>bm
        ?`<strong>End City</strong> — gambar <em>Diamond Sword Faiz4224</em> dengan full enchants, dan Faiz4224 terbang dengan Elytra. Day 958!`
        :`<strong>End City exploration</strong> — the legendary "Diamond Sword Faiz4224" in a chest room (Fire Aspect II, Unbreaking III, Sharpness IV, Looting III, Knockback II, Mending I), and Elytra flight between End City islands. Day 958.`,
    },
    {
      id:'img_bye', cat:'images',
      kw:['bye thelol','goodbye thelol','goodbye the lol','selamat tinggal thelol','emotional photo','gambar sedih','most emotional','gambar thelol terakhir','goodbye photo','farewell photo'],
      era:'ERA 7 // FINAL ACTIVE ERA // JUNE 20, 2024',
      images:[
        `https://i.ibb.co/JRhdktc9/2024-06-20.png`,
      ],
      r:(bm)=>bm
        ?`Gambar paling sedih dalam arkib. Chat: <em>"bye thelol"</em>. Faiz4224 terbang di atas bukit cherry blossom atas strider di atas lava, melihat ke bawah pada tanah yang dibina. June 20, 2024. 💔`
        :`The most poignant image in the entire archive. Chat simply reads: <em>"bye thelol."</em> Faiz4224 flying above The LoL's cherry blossom hills on a strider over lava, looking down at the land he built. June 20, 2024.`,
    },
    {
      id:'img_lastday', cat:'images',
      kw:['last day','hari terakhir','aug 24','august 24 2024','last screenshot','gambar terakhir','final day','wyvern','dragon wyvern','show last day','tunjuk hari terakhir'],
      era:'ERA 7 // FINAL ACTIVE ERA // AUG 24, 2024',
      images:[
        `https://i.ibb.co/v6SV8hnP/2024-08-24.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Hari Terakhir</strong> — 24 Ogos 2024. Hari ke-2729. Wyvern naga terbang di langit biru cerah di atas daerah. Screenshot terakhir yang pernah diambil di server ni.`
        :`<strong>The Last Day</strong> — August 24, 2024. Day 2729. A custom wyvern dragon soars through a clear blue sky above the district. The last screenshot ever taken on this server.`,
    },
    {
      id:'img_horror', cat:'images',
      kw:['horror survival','event server','random effects','gambar event','show event','server event','horror event','chaos event game'],
      era:'ERA 7 // FINAL ACTIVE ERA // JUNE 2024',
      images:[
        `https://i.ibb.co/spVhdS4q/2024-06-23-6.png`,
        `https://i.ibb.co/233LF9Tf/2024-06-23-7.png`,
        `https://i.ibb.co/VYhPMpTw/2024-06-23-8.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Horror Survival Event</strong> — screen kemerah-merahan, semua kesan random dapat, hampir mati dengan 2 nyawa. Dyno: "bottle o enchanting ada x". Faiz: "pergh semua effect dpt". Chaos gila! 😂`
        :`<strong>Horror Survival Server Event</strong> — the screen tinted red from random status effects, barely alive with 2 hearts. LonelyDynozz: "bottle o enchanting ada x". Faiz4224: "pergh semua effect dpt". The most chaotic server event in the final era.`,
    },
    {
      id:'img_gear', cat:'images',
      kw:['pedang faiz','diamond sword faiz','netherite boots','gear faiz','weapon','senjata','show gear','gambar senjata','equipment','enchanted sword'],
      era:'ERA 7 // FINAL ACTIVE ERA // 2024',
      images:[
        `https://i.ibb.co/hJ8PbBHn/2024-06-22-1.png`,   // Diamond Sword Faiz4224 — Cave Clearing (FIXED: was wrongly 2024-06-22.png "Ocean Floor")
        `https://i.ibb.co/xq9nmZRb/2024-06-29-2.png`,   // Netherite Boots Faiz4224
        `https://i.ibb.co/zTFbvD7C/2024-06-23-3.png`,   // Terminal — Pedang Faiz4224
      ],
      r:(bm)=>bm
        ?`<strong>Senjata Legenda Faiz4224</strong>: "Diamond Sword Faiz4224" (Fire Aspect II, Unbreaking III, Sharpness IV, Looting III, Knockback II, Mending I) → upgrade ke "Pedang Faiz4224" Netherite dengan Sharpness V. Plus Netherite Boots dengan Depth Strider III, Soul Speed III, Thorns II!`
        :`<strong>The Legendary Gear</strong>: The "Diamond Sword Faiz4224" (Fire Aspect II, Unbreaking III, Sharpness IV, Looting III, Knockback II, Mending I) later upgraded to the Netherite "Pedang Faiz4224" with Sharpness V. Paired with Netherite Boots featuring Depth Strider III, Soul Speed III, Thorns II, Protection IV and more.`,
    },
    {
      id:'img_era2_all', cat:'images',
      kw:['show era 2','tunjuk era 2','golden era photos','gambar golden era','era emas','era golden','all golden era','golden era images'],
      era:'ERA 2 // GOLDEN ERA // 2023',
      images:[
        `https://i.ibb.co/zTLjH1nB/2023-02-24-BY-Faiz4224-FIRST-FUNICULAR-RAILWAY-TO-THE-LOL-HILL.png`,
        `https://i.ibb.co/sp89ZX2R/2023-03-07-BY-Faiz4224-PROGRAM-PENANAMAN-SEMULA-POKOK.png`,
        `https://i.ibb.co/k6hWTgFB/2023-04-22-1.png`,
        `https://i.ibb.co/wF9pSdkV/2023-05-01-3.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Koleksi Era Emas (2023)</strong> — funicular railway pertama ke bukit The LoL, program penanaman semula pokok, Faiz4224 meninjau dari tiang tinggi (11 hari, 16 jam masa bermain!), dan pembinaan TLCC Tower 2.`
        :`<strong>Golden Era Collection (2023)</strong> — the first funicular railway up The LoL Hill, the national tree replanting programme, Faiz4224 surveying from a pillar (11 days 16 hours playtime!), and TLCC Tower 2 under construction.`,
    },
    {
      id:'img_final', cat:'images',
      kw:['show era 7','tunjuk era 7','final era photos','gambar akhir','2024 photos','june 2024','latest photos','last server photos','show 2024'],
      era:'ERA 7 // FINAL ACTIVE ERA // 2024',
      images:[
        `https://i.ibb.co/TDmLBZ2L/2024-06-15.png`,
        `https://i.ibb.co/5ggTdWPz/2024-07-01.png`,
        `https://i.ibb.co/23xXC9KW/2024-07-06.png`,
        `https://i.ibb.co/6JLCdWzQ/2024-07-14-1.png`,
      ],
      r:(bm)=>bm
        ?`<strong>Era Aktif Terakhir (2024)</strong> — LonelyDynozz (Dyno) dalam padang, bangunan sky platform purpur, lantai Trial Chamber yang penuh dengan gold nugget dari vault, dan pandangan aerial malam dari puncak menara.`
        :`<strong>Final Active Era (2024)</strong> — LonelyDynozz (Dyno) spotted in a field, a sky platform build with purpur blocks, a Trial Chamber floor carpeted in gold nuggets from vault rewards, and a night aerial shot from atop a tall tower overlooking the new district.`,
    },
  ];

  /* ── TEXT KNOWLEDGE BASE (expanded and with new entries) ── */
  const KB = [

    // ========== EXISTING ENTRIES WITH EXPANDED KEYWORDS ==========
    // (Only the keyword arrays are extended; the rest of each object is unchanged)

    { id:'greeting', cat:'all',
      kw:['hello','hi','hey','hei','hai','hye','hewlo','helo','hola','morning','good morning','good afternoon','good evening','selamat pagi','selamat petang','selamat malam','pagi','petang','malam','salam','assalamualaikum','wslm','wsp','wassup','wasap','sup','yo','oi','aye','howdy','apa khabar','apa kabo','apa cerita','apahal','sihat','ok tak'],
      fup:['What is FN Squad?','What is The LoL?','What can you do?','Show me photos'],
      r:(bm)=>bm
        ?`Eh, wassup! Aku <strong>pAIz v6.0</strong> — AI Paiz™ Corp. 😄<br><br>Aku tahu pasal <strong>The Legend of Legiona</strong>, <strong>FN Squad</strong>, Paiz™ Corp, kerajaan, ISC, NIS, FN SMP, FreakyNews dan galeri foto. Aku pun boleh kira, tukar TL$/SC/KC, bagi tarikh & masa, dan lambung syiling.<br><br>Cuba: <kbd>/fnsquad</kbd> · <kbd>/gov</kbd> · <kbd>/search [topik]</kbd> · <kbd>/show [gambar]</kbd> · <kbd>/help</kbd>`
        :`Yo! I'm <strong>pAIz v6.0</strong> — the Paiz™ Corp AI. 🟩<br><br>I know <strong>The Legend of Legiona</strong>, <strong>FN Squad</strong>, Paiz™ Corp, the government, ISC, NIS, FN SMP, FreakyNews and the photo gallery. I can also do maths, convert TL$/SC/KC, tell the date and time, and flip a coin.<br><br>Try: <kbd>/fnsquad</kbd> · <kbd>/gov</kbd> · <kbd>/search [topic]</kbd> · <kbd>/show [photo]</kbd> · <kbd>/help</kbd>`,
    },

    { id:'help', cat:'all',
      kw:['what can you do','help','help me','boleh buat apa','apa yang kau boleh buat','capabilities','apa ko tahu','what do you know','what are you','who are you','about yourself','about paiz','what is paiz','who is paiz','how do you work','aku boleh tanya apa','nak tanya apa','new features','feature baru','apa baru','commands','slash commands','arahan'],
      fup:['What is FN Squad?','Government structure','Calculate 64*9','Show me photos'],
      r:(bm)=>bm
        ?`Aku <strong>pAIz v6.0</strong> 🎉<br><br><strong>Slash commands:</strong><br>→ <kbd>/search [topik]</kbd> — Cari semua portal & KB<br>→ <kbd>/show [topik]</kbd> — Preview gambar galeri<br>→ <kbd>/fnsquad</kbd> · <kbd>/freakynews</kbd> · <kbd>/fnsmp</kbd> — FN Squad<br>→ <kbd>/gov</kbd> · <kbd>/isc</kbd> · <kbd>/nis</kbd> — Kerajaan The LoL<br>→ <kbd>/calc [kira]</kbd> · <kbd>/time</kbd> — Kalkulator & masa<br>→ <kbd>/clear</kbd> · <kbd>/theme</kbd> · <kbd>/help</kbd><br><br><strong>📚 Tanya je:</strong> FN Squad (ahli, peraturan, komuniti, FreakyNews, Wrapped) · Sejarah The LoL · Kerajaan & jabatan · ISC · NIS · Undang-undang · Paiz™ Corp · TL Railways · Gambar galeri<br><br><strong>🧮 Skill:</strong> <em>"berapa 64*9"</em> · <em>"tukar 50 kc ke tl$"</em> · <em>"pukul berapa sekarang"</em> · <em>"lambung syiling"</em> · <em>"pilih nasi atau mee"</em>`
        :`I'm <strong>pAIz v6.0</strong> 🎉<br><br><strong>Slash commands:</strong><br>→ <kbd>/search [topic]</kbd> — Search every portal & the KB<br>→ <kbd>/show [topic]</kbd> — Preview gallery photos<br>→ <kbd>/fnsquad</kbd> · <kbd>/freakynews</kbd> · <kbd>/fnsmp</kbd> — FN Squad<br>→ <kbd>/gov</kbd> · <kbd>/isc</kbd> · <kbd>/nis</kbd> — The LoL government<br>→ <kbd>/calc [sum]</kbd> · <kbd>/time</kbd> — Calculator & clock<br>→ <kbd>/clear</kbd> · <kbd>/theme</kbd> · <kbd>/help</kbd><br><br><strong>📚 Just ask about:</strong> FN Squad (team, rules, community, FreakyNews, Wrapped) · The LoL history · Government & departments · ISC · NIS · Laws · Paiz™ Corp · TL Railways · Gallery photos<br><br><strong>🧮 Skills:</strong> <em>"what is 64*9"</em> · <em>"convert 50 kc to tl$"</em> · <em>"what time is it"</em> · <em>"flip a coin"</em> · <em>"pick pizza or burger"</em>`,
    },

    { id:'whatlol', cat:'all',
      kw:['what is the lol','apa tu the lol','the lol tu apa','apa itu the lol','what is the legend of legiona','apa tu legend of legiona','about the lol','pasal the lol','tell me about the lol','explain the lol','terangkan the lol','the lol minecraft','minecraft nation','negara minecraft','is the lol a country','what is thelol','thelol','the lol','the lol nation','legend of legiona','the legend of legiona'],
      fup:['History','Founders','Government structure','Paiz Corp'],
      r:(bm)=>bm
        ?`<strong>The Legend of Legiona (The LoL)</strong> 🟩<br><br>Negara berdaulat Minecraft di server <strong>Kawaiisho</strong> (dulu Skyxion, sebelum tu Neverland). Asalnya "The Sus" — kumpulan WhatsApp yang diasaskan 24 Dis 2021 oleh Faiz4224, ItzDynozz (Dyno) & Imii Kun.<br><br>The LoL ada:<br>— Kerajaan formal (The Black House + 7 jabatan)<br>— Agensi perisikan (ISC)<br>— Sistem ID Nasional (NIS) dengan kad digital<br>— Arkib undang-undang (Akta Kewarganegaraan, Piagam Hak, Landen Accord…)<br>— Mata wang TL$ ditambat 1:1 dengan Skycoin<br>— Rangkaian rel 4 laluan (TL Railways) & TLSRL<br>— Konglomerat nasional Paiz™ Corp<br>— Galeri foto 2020–2024 & resource pack rasmi`
        :`<strong>The Legend of Legiona (The LoL)</strong> 🟩<br><br>A sovereign Minecraft nation on the <strong>Kawaiisho</strong> server (formerly Skyxion, and before that Neverland). It began as "The Sus" — a WhatsApp group founded on 24 Dec 2021 by Faiz4224, ItzDynozz (Dyno) & Imii Kun.<br><br>The LoL has:<br>— A formal government (The Black House + 7 departments)<br>— An intelligence agency (ISC)<br>— A National ID System (NIS) with digital ID cards<br>— A legal archive (Citizenship Act, Rights Charter, Landen Accord…)<br>— The TL$ currency, pegged 1:1 to Skycoin<br>— A 4-line rail network (TL Railways) incl. TLSRL<br>— A national conglomerate, Paiz™ Corp<br>— A 2020–2024 photo archive and an official resource pack`,
    },

    { id:'founders', cat:'history',
      kw:['founder','founders','pengasas','siapa pengasas','pengasas thelol','who founded','siapa yang buat','siapa yang cipta','orang yang buat thelol','faiz imii dyno','three founders','tiga pengasas','founding members','who created','who started','who built','siapa buat thelol','who made the lol','creators','siapakah pengasas'],
      fup:['Tell me about Faiz4224','History of The LoL','Show founding photos'],
      r:(bm)=>bm
        ?`The LoL diasaskan oleh <strong>tiga orang</strong>:<br><br><strong>🟩 Faiz4224</strong> — Presiden Pertama & Pemimpin Pengasas. Reka bentuk kerajaan dan infrastruktur. Sekarang memimpin dari The Black House. Pengasas dan pengerusi Paiz™ Corp.<br><br><strong>🟩 Imii Kun</strong> — Pengasas Bersama & Visionary. Yang menamakan semula The Sus kepada The Legend of Legiona pada 21 Feb 2023.<br><br><strong>🟩 Dyno</strong> — Pengasas Bersama & Ahli Strategi. Username lama: DinosaurHuman → LonelyDynozz. Beli Minecraft Java+Bedrock pada 5 Mac 2026 (RM50). Muncul dalam The LoL: The Movie.`
        :`The LoL was co-founded by <strong>three individuals</strong>:<br><br><strong>🟩 Faiz4224</strong> — First President & Founding Leader. Architect of governance and infrastructure. Currently serving from The Black House. Founded and chairs Paiz™ Corp.<br><br><strong>🟩 Imii Kun</strong> — Co-Founder & Visionary. The one who proposed renaming The Sus to The Legend of Legiona on Feb 21, 2023.<br><br><strong>🟩 Dyno</strong> — Co-Founder & Strategist. Former MC username: DinosaurHuman → LonelyDynozz. Bought Minecraft Java+Bedrock on March 5, 2026 (RM50). Appears in The LoL: The Movie.`,
    },

    { id:'history', cat:'history',
      kw:['history','sejarah','full history','cerita thelol','kisah thelol','macam mana thelol bermula','how did it start','how it started','origin','asal usul','timeline','past','founding story','kisah penubuhan','mula dari mana','camne start','bila start','dulu camne','apa jadi dulu','the story','tell me about the lol history','backstory','asal usul thelol','cerita penuh','timeline thelol'],
      fup:['The Sus Era','UltraX2020 crisis','EhekSquad','Show era photos'],
      r:(bm)=>bm
        ?`<strong>Sejarah Penuh The Legend of Legiona</strong> 📜<br><br><strong>Era Neverland (2020)</strong> — Sebelum The Sus. Server awal Skyxion. Dyno, Faiz4224 main bersama.<br><br><strong>The Sus (2022)</strong> — Penempatan tidak rasmi. Nama "The Sus" diambil dari series roleplay MC Indonesia. EhekSquad ada asosiasi tak formal, kemudian keluar secara bebas. Masih wujud hari ini.<br><br><strong>Penubuhan (21 Feb 2023)</strong> — Imii Kun namakan semula. The Legend of Legiona lahir! Kumpulan WhatsApp pertama dicipta 24 Dis 2021 oleh Faiz — sebelum reboot rasmi.<br><br><strong>27 Feb 2023</strong> — Faiz & Dyno kalahkan Ender Dragon (Imii tidak mengambil bahagian). Ikan (Ajim) join malam yang sama.<br><br><strong>Pilihan Raya Pertama (6 Mei 2023)</strong> — UltraX2020 menang (4 undi), jadi Presiden ke-2.<br><br><strong>Era Krisis (2023)</strong> — Papan tanda dibom, TLCC diserang. UltraX2020 letak jawatan.<br><br><strong>Pemulihan (Nov 8, 2023)</strong> — TLIO ditubuhkan. Faiz4224 kembali memimpin.<br><br><strong>Unemployment Era (Jan 2026)</strong> — Selepas keputusan SPM (20 Jan 2026). Dyno beli Minecraft semula (5 Mac 2026, RM50).<br><br><strong>Era Altaër (2026)</strong> — ISC aktif (2 Mac 2026). NIS dilancarkan. Akta Kewarganegaraan (29 Mac 2026). Web ecosystem penuh beroperasi.<br><br><strong>Era Kawaiisho (2026–kini)</strong> — Server Skyxion ditukar nama kepada Kawaiisho (Season 3). TL$ ditambat kepada Skycoin.`
        :`<strong>Full History of The Legend of Legiona</strong> 📜<br><br><strong>Neverland Era (2020)</strong> — Pre-Sus. Early Skyxion server days with Dyno & Faiz.<br><br><strong>The Sus (2022)</strong> — Informal settlement. The name "The Sus" was inspired by an Indonesian Minecraft roleplay series. EhekSquad (PhoenixAiman, PandaPutih, Kagee) had undefined association, later departed independently — still exists today.<br><br><strong>Founding (Feb 21, 2023)</strong> — Imii Kun renamed it. WhatsApp group was originally created Dec 24, 2021 by Faiz before the reboot.<br><br><strong>Feb 27, 2023</strong> — Faiz & Dyno defeated the Ender Dragon together (Imii didn't participate). Ikan (Ajim) joined the same night.<br><br><strong>First Election (May 6, 2023)</strong> — UltraX2020 won (4 votes) under PHRTL. Became 2nd President.<br><br><strong>Crisis Era (2023)</strong> — City sign bombed, TLCC attacked. UltraX2020 resigned. Power returned to Faiz4224.<br><br><strong>Recovery (Nov 8, 2023)</strong> — TLIO established. Faiz4224 resumed leadership.<br><br><strong>Unemployment Era (Jan 2026)</strong> — Post-SPM results (Jan 20, 2026). Dyno re-bought Minecraft (Mar 5, 2026, RM50 Java+Bedrock).<br><br><strong>Altaër Era (2026)</strong> — ISC active (2 Mar 2026). NIS launched. Citizenship Act passed (29 Mar 2026). Full web ecosystem live.<br><br><strong>Kawaiisho Era (2026–present)</strong> — The Skyxion server renamed to Kawaiisho (Season 3). TL$ pegged to Skycoin.`,
    },

    { id:'faiz', cat:'history',
      kw:['faiz4224','faiz','about faiz','pasal faiz','siapa faiz','faiz4224 tu siapa','first president','presiden pertama','founder faiz','faiz the lol','president faiz','faiz corp','faiz paiz','faiz pengasas','the black house president','president faiz','faiz the black house','faiz4224 president','ares','tron ares','faiz ares','who is ares'],
      fup:['The Black House','Paiz Corp','FN Squad team','History'],
      r:(bm)=>bm
        ?`<strong>Faiz4224</strong> — Presiden Pertama The LoL dan Pengerusi Paiz™ Corp. 👑<br><br>Dia la otak di sebalik semuanya: cadang TLSRL, komisen TLCC, tubuh TL Railways & Paiz Construction, lancar Paiz Shop, lulus The LoL Movie, buka Paiz Chicken, tubuh Paiz Industries. Beroperasi dari <em>The Black House</em>.<br><br>Faiz4224 juga <strong>Faiz (Ares / Tron:Ares)</strong> — Founder, Owner & CEO <strong>FN Squad</strong>. 🖤`
        :`<strong>Faiz4224</strong> — First President of The LoL and Chairman of Paiz™ Corp. 👑<br><br>The mind behind everything: proposed TLSRL, commissioned TLCC Twin Towers, established TL Railways & Paiz Construction, launched Paiz Shop, greenlit The LoL Movie, opened Paiz Chicken, founded Paiz Industries. Operates from <em>The Black House</em>.<br><br>Faiz4224 is also <strong>Faiz (Ares / Tron:Ares)</strong> — Founder, Owner & CEO of <strong>FN Squad</strong>. 🖤`,
    },

    { id:'ikan', cat:'history',
      kw:['ikanuwu','ikan','ajim','ikanowo','imanowo','ikan vs ikanowo','siapa ikan','ikan tu siapa','min. kewangan','finance minister','menteri kewangan','imanz'],
      fup:['Founders','History','Government structure'],
      r:(bm)=>bm
        ?`<strong>ikanuwu = Ajim</strong> — Menteri Kewangan The LoL. Join 27 Feb 2023, malam yang sama Ender Dragon dikalahkan.<br><br>⚠️ <strong>IkanOwo ≠ ikan</strong> — IkanOwo ialah username ImanHafizz (companion berbeza yang guna akaun kedua). Dua orang berbeza.`
        :`<strong>ikanuwu = Ajim</strong> — Minister of Finance of The LoL. Joined Feb 27, 2023, the same night the Ender Dragon was defeated.<br><br>⚠️ <strong>IkanOwo ≠ ikan</strong> — IkanOwo is the username of ImanHafizz (a different companion using a second account). They are two separate people.`,
    },

    { id:'government', cat:'gov',
      kw:['government','kerajaan','government structure','struktur kerajaan','departments','jabatan','ministry','kementerian','seven departments','7 departments','tujuh jabatan','gov structure','pasal kerajaan','government the lol','thelol gov','senarai jabatan','list of departments','dept'],
      fup:['Ministry of Transport','Public Works Division','ISC agency','Legal archive'],
      r:(bm)=>bm
        ?`<strong>Struktur Kerajaan The LoL</strong> 🏛️<br><br><strong>The Black House</strong> — Pejabat Presiden. Presiden: Faiz4224. Dokumen: BH-YYYY-####<br><br><strong>Tujuh Jabatan:</strong><br>— DEPT-01 · <strong>Internal Security Control (ISC)</strong> · aktif<br>— DEPT-02 · Office of National Justice · akan datang<br>— DEPT-03 · Ministry of Lore & Archives · aktif<br>— DEPT-04 · <strong>Ministry of Transport</strong> · aktif<br>— DEPT-05 · <strong>Public Works Division</strong> · aktif<br>— DEPT-06 · Bureau of External Relations · akan datang<br>— DEPT-07 · The LoL Communications · akan datang<br><br>Empat tunggak Proklamasi: <em>Unity · Freedom · Innovation · Defence & Honour</em>.<br><br>${A('https://thelegendoflegiona.github.io/gov/','Portal Kerajaan →')}`
        :`<strong>Government Structure of The LoL</strong> 🏛️<br><br><strong>The Black House</strong> — Office of the President. President: Faiz4224. Documents: BH-YYYY-####<br><br><strong>Seven Departments:</strong><br>— DEPT-01 · <strong>Internal Security Control (ISC)</strong> · active<br>— DEPT-02 · Office of National Justice · coming soon<br>— DEPT-03 · Ministry of Lore & Archives · active<br>— DEPT-04 · <strong>Ministry of Transport</strong> · active<br>— DEPT-05 · <strong>Public Works Division</strong> · active<br>— DEPT-06 · Bureau of External Relations · coming soon<br>— DEPT-07 · The LoL Communications · coming soon<br><br>The Proclamation's four pillars: <em>Unity · Freedom · Innovation · Defence & Honour</em>.<br><br>${A('https://thelegendoflegiona.github.io/gov/','Government Portal →')}`,
    },

    { id:'blackhouse', cat:'gov',
      kw:['black house','office of the president','pejabat presiden','bh-','the black house','president office','black house page','ofis presiden'],
      fup:['Faiz4224','Government structure','Legal documents'],
      r:(bm)=>bm
        ?`<strong>The Black House</strong> — Pejabat Rasmi Presiden The LoL. Presiden semasa: Faiz4224.<br><br>Dokumen rasmi menggunakan awalan <span class="tag gold">BH-YYYY-###</span>.<br><br><a href="https://thelegendoflegiona.github.io/gov/">Laman Black House →</a>`
        :`<strong>The Black House</strong> — Official Office of the President of The LoL. Current President: Faiz4224.<br><br>Official documents use prefix <span class="tag gold">BH-YYYY-###</span>.<br><br><a href="https://thelegendoflegiona.github.io/gov/">Black House Page →</a>`,
    },

    { id:'isc', cat:'gov',
      kw:['isc','internal security control','intelligence agency','security agency','classified','tlio','t.l.i.o','clearance','intel portal','national security','agensi perisikan','keselamatan','perisikan','apa tu isc','isc tu apa','isc the lol','about isc','pasal isc','isc agency','spy agency','clearance code','password isc','kata laluan isc','legiona2026','isc password','isc login','isc clearance','intel portal'],
      fup:['Show ISC attack files','Show ISC operations','Government structure','Legal documents'],
      r:(bm)=>bm
        ?`<strong>ISC — Internal Security Control</strong> 🔒<br><br>Agensi perisikan rasmi The LoL — DEPT-01. Pengganti kepada <em>T.L.I.O</em> (Nov 2023), yang menggantikan PPTL (10 Mei 2023). TLIO dilahirkan semula sebagai ISC pada <strong>2 Mac 2026</strong>.<br><br>Portal: <a href="https://thelegendoflegiona.github.io/isc/">ISC Portal</a> · <a href="https://thelegendoflegiona.github.io/isc/national/">Ketelusan</a> · <a href="https://thelegendoflegiona.github.io/isc/search/">Arkib Carian</a><br><br>Kod akses Intel Portal: <span class="tag">LEGIONA2026</span>`
        :`<strong>ISC — Internal Security Control</strong> 🔒<br><br>The LoL's official intelligence agency — DEPT-01. Successor to <em>T.L.I.O</em> (Nov 2023), which replaced PPTL (May 10, 2023). TLIO was reborn as ISC on <strong>2 March 2026</strong>.<br><br>Portals: <a href="https://thelegendoflegiona.github.io/isc/">ISC Main</a> · <a href="https://thelegendoflegiona.github.io/isc/national/">Transparency</a> · <a href="https://thelegendoflegiona.github.io/isc/search/">Public Archive</a><br><br>Intel Portal access code: <span class="tag">LEGIONA2026</span>`,
    },

    { id:'legal', cat:'gov',
      kw:['legal','undang-undang','undang undang','documents','dokumen','archive','arkib','acts','akta','laws','law','rights charter','piagam hak','proclamation','proklamasi','legal archive','arkib undang-undang','document list','lolgov','thelolgov','all documents','official documents','law the lol','policy framework','doc-003'],
      fup:['Citizenship','Landen Accord','Naming policy','TL Dollar'],
      r:(bm)=>bm
        ?`<strong>Arkib Undang-undang</strong> 📄<br><br><strong>Proklamasi</strong><br>· DOC-001/002 — Proklamasi Kedaulatan (EN/BM), ditandatangani 3 Pengasas<br>· DOC-010/011 — Penubuhan TLIO (arkib)<br>· DOC-012 — Proklamasi Presiden tentang Kewarganegaraan (30 Mac 2026)<br><br><strong>Dasar & Piagam</strong><br>· DOC-003 — Rangka Kerja Dasar Kerajaan (dokumen utama)<br>· <span class="tag">THELOLGOV-29-03-2026-0001</span> — Akta Kewarganegaraan<br>· <span class="tag">THELOLGOV-29-03-2026-0002</span> — Ordinan Penarikan Balik Kewarganegaraan<br>· <span class="tag">THELOLGOV-29-03-2026-0003</span> — Piagam Hak & Tanggungjawab<br>· <span class="tag">THELOLGOV-02-09-2026-0001</span> — Akta Dolar The LoL 2026<br>· <span class="tag gold">BH-2026-0002</span> — Arahan Penamaan & Gaya (02 Apr 2026)<br><br><strong>Perjanjian</strong><br>· DOC-005 — Landen Accord (belum dimuat naik)<br>· NT/DEV/2026/001 — Perjanjian Pembangunan Neverland Town (26 Ogos 2026)<br>· DOC-006 — Doktrin Berkecuali & Diplomasi (belum siap)<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/archives/','Layari Arkib →')}`
        :`<strong>Legal Archive</strong> 📄<br><br><strong>Proclamations</strong><br>· DOC-001/002 — Proclamation of Sovereignty (EN/BM), signed by the 3 Founders<br>· DOC-010/011 — TLIO Declaration of Establishment (archived)<br>· DOC-012 — Presidential Proclamation on Citizenship (30 Mar 2026)<br><br><strong>Policies & Charters</strong><br>· DOC-003 — Government Policy Framework (the primary governing document)<br>· <span class="tag">THELOLGOV-29-03-2026-0001</span> — Citizenship Act<br>· <span class="tag">THELOLGOV-29-03-2026-0002</span> — Revocation Ordinance<br>· <span class="tag">THELOLGOV-29-03-2026-0003</span> — Citizen Rights & Responsibilities Charter<br>· <span class="tag">THELOLGOV-02-09-2026-0001</span> — The LoL Dollar Act 2026<br>· <span class="tag gold">BH-2026-0002</span> — Official Naming & Style Directive (02 Apr 2026)<br><br><strong>Treaties</strong><br>· DOC-005 — The Landen Accord (pending upload)<br>· NT/DEV/2026/001 — Neverland Town Development Agreement (26 Aug 2026)<br>· DOC-006 — Doctrine of Neutrality & Diplomacy (pending)<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/archives/','Browse the Legal Archive →')}`,
    },

    { id:'citizenship', cat:'gov',
      kw:['citizenship','kewarganegaraan','citizen','warganegara','apply citizenship','mohon','permohonan','application','citizen rights','hak warganegara','how to join the lol','macam mana nak join the lol','become a citizen','jadi warganegara','jadi rakyat','how to apply','cara mohon','nak join thelol','join the lol','masuk the lol','syarat warganegara','syarat masuk','renew citizenship'],
      fup:['National ID System','Citizenship steps','Check citizenship status','Legal archive'],
      r:(bm)=>bm
        ?`<strong>Kewarganegaraan The LoL</strong> 🪪<br><br>Syarat asas: 16 tahun ke atas · Pemain Kawaiisho aktif · Rekod bersih<br><br>Dikawal oleh:<br>· THELOLGOV-29-03-2026-0001 — Akta Kewarganegaraan<br>· THELOLGOV-29-03-2026-0003 — Piagam Hak & Tanggungjawab<br>· THELOLGOV-29-03-2026-0002 — Ordinan Penarikan Balik Kewarganegaraan (kewarganegaraan boleh ditarik balik pada bila-bila masa)<br><br>Warganegara wajib hormati semua negara & squad lain di server. Bila diluluskan, The Black House keluarkan <strong>The LoL ID</strong> melalui NIS (THELOL-YYYY-#####).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/citizenship/','Mohon / Perbaharui →')} · ${A('https://thelegendoflegiona.github.io/gov/systems/id/','Portal NIS →')}`
        :`<strong>The LoL Citizenship</strong> 🪪<br><br>Basic requirements: 16+ · Active Kawaiisho player · Clean record<br><br>Governed by:<br>· THELOLGOV-29-03-2026-0001 — Citizenship Act<br>· THELOLGOV-29-03-2026-0003 — Rights & Responsibilities Charter<br>· THELOLGOV-29-03-2026-0002 — Revocation Ordinance (citizenship can be revoked at any time)<br><br>Citizens must respect every other nation and squad on the server. Once approved, The Black House issues a <strong>The LoL ID</strong> via the NIS (THELOL-YYYY-#####).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/citizenship/','Apply / Renew →')} · ${A('https://thelegendoflegiona.github.io/gov/systems/id/','NIS Portal →')}`,
    },

    { id:'citizen_status', cat:'gov',
      kw:['check status','semak status','application status','status permohonan','reference number','thelol-ctzn','citizenship status','cek status','status checker','check application','semak permohonan'],
      fup:['Apply citizenship','National ID System','Legal archive'],
      r:(bm)=>bm
        ?`<strong>Penyemak Status Kewarganegaraan</strong> 🔎<br><br>Masukkan nombor rujukan (format <span class="tag">THELOL-CTZN-YYYY-####</span>) untuk semak status permohonan anda.<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/status">Semak Sekarang →</a>`
        :`<strong>Citizenship Status Checker</strong> 🔎<br><br>Enter your reference number (format <span class="tag">THELOL-CTZN-YYYY-####</span>) to check your application status.<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/status">Check Now →</a>`,
    },

    { id:'nis_overview', cat:'gov',
      kw:['national id','national id system','nis','the lol id','thelol id','thelol-','id system','id number','id portal','national identification','pengenalan nasional','sistem id','kad pengenalan digital','digital id','ic thelol','id thelol','ic the lol','what is nis','apa tu nis','nis portal','id card portal','kad id','get my id','how to get id','cara dapat id','the lol id number','my id','id saya','cari id','id number format'],
      fup:['View Digital ID Card','Verify a The LoL ID','Citizenship','Government structure'],
      r:(bm)=>bm
        ?`<strong>National Identification System (NIS)</strong> 🪪<br><br>Sistem pengenalan nasional rasmi The LoL. Dikendalikan oleh The Black House. Setiap warganegara yang diluluskan akan diberikan ID kekal.<br><br><strong>Format ID:</strong> <span class="tag">THELOL-YYYY-#####</span><br>Contoh: <code>THELOL-2026-00001</code><br><br><strong>Portal NIS:</strong><br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/">🏛️ NIS Portal Home</a><br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/registry">🔍 Citizen Registry</a> — semak ID mana-mana warganegara<br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/id-card">🪪 Digital ID Card</a> — lihat kad ID digital kau<br><br><strong>Tier Kewarganegaraan:</strong> Citizen · Senior Citizen · Elder · Founding Citizen<br><strong>Status:</strong> Active · Suspended · Revoked`
        :`<strong>National Identification System (NIS)</strong> 🪪<br><br>The LoL's official national identification system. Administered by The Black House. Every approved citizen receives a permanent unique ID.<br><br><strong>ID Format:</strong> <span class="tag">THELOL-YYYY-#####</span><br>Example: <code>THELOL-2026-00001</code><br><br><strong>NIS Portals:</strong><br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/">🏛️ NIS Portal Home</a><br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/registry">🔍 Citizen Registry</a> — verify any citizen's ID<br>→ <a href="https://thelegendoflegiona.github.io/gov/systems/id/id-card">🪪 Digital ID Card</a> — view your digital ID card<br><br><strong>Citizenship Tiers:</strong> Citizen · Senior Citizen · Elder · Founding Citizen<br><strong>Status types:</strong> Active · Suspended · Revoked`,
    },

    { id:'nis_registry', cat:'gov',
      kw:['citizen registry','registry','verify id','verify citizen','semak id','look up id','cari id','find citizen','public registry','thelol registry','check if citizen','semak warganegara','is this person a citizen','citizen lookup','id lookup','who is thelol','nis registry','open registry'],
      fup:['Digital ID Card','National ID System','Citizenship'],
      r:(bm)=>bm
        ?`<strong>Citizen Registry</strong> 🔍<br><br>Akses awam. Masukkan mana-mana The LoL ID untuk sahkan status kewarganegaraan, tier, dan tarikh pendaftaran.<br><br><strong>Maklumat yang dipaparkan:</strong><br>— Username Minecraft<br>— Status (Active / Suspended / Revoked)<br>— Tier Kewarganegaraan<br>— Tarikh Diterbitkan<br>— Wilayah<br>— Status Wallet TL$<br>— Nota Awam<br><br>Format: <span class="tag">THELOL-YYYY-#####</span> (awalan THELOL- dikira auto)<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/id/registry">Buka Registry →</a>`
        :`<strong>Citizen Registry</strong> 🔍<br><br>Public access. Enter any The LoL ID to verify citizenship status, tier, and registration date.<br><br><strong>Information displayed:</strong><br>— Minecraft username<br>— Status (Active / Suspended / Revoked)<br>— Citizenship Tier<br>— Issuance Date<br>— Territory<br>— TL$ Wallet status<br>— Public note<br><br>Format: <span class="tag">THELOL-YYYY-#####</span> (THELOL- prefix auto-applied)<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/id/registry">Open Registry →</a>`,
    },

    { id:'nis_id_card', cat:'gov',
      kw:['digital id card','id card','kad id digital','id card thelol','thelol id card','view id card','lihat kad id','my id card','kad saya','show id card','paparkan kad','digital nic','national id card','how to view id card','cara lihat kad id','get id card','id card viewer'],
      fup:['Citizen Registry','National ID System','Citizenship'],
      r:(bm)=>bm
        ?`<strong>Digital ID Card</strong> 🪪<br><br>Kad pengenalan digital rasmi The LoL yang boleh dipapar dan dicetak.<br><br><strong>Isi kandungan kad:</strong><br>— Nama / Username Minecraft<br>— Nombor ID: <code>THELOL-YYYY-#####</code><br>— Tier & Status kewarganegaraan<br>— Avatar Minecraft (Java: Minotar · Bedrock: Crafthead)<br>— Tarikh diterbitkan · Wilayah · Status Wallet<br>— MRZ bar (machine-readable zone)<br>— Lajur holografi, status warna (hijau/merah/emas)<br><br>Masukkan ID kau di bawah untuk lihat kad kau:<br><a href="https://thelegendoflegiona.github.io/gov/systems/id/id-card">Papar Kad ID →</a>`
        :`<strong>Digital ID Card</strong> 🪪<br><br>The LoL's official digital identification card — viewable and printable.<br><br><strong>Card contents:</strong><br>— Minecraft username<br>— ID number: <code>THELOL-YYYY-#####</code><br>— Citizenship tier & status<br>— Minecraft avatar (Java: Minotar · Bedrock: Crafthead)<br>— Issue date · Territory · Wallet status<br>— MRZ bar (machine-readable zone aesthetic)<br>— Holographic strip, colour-coded status bar (green/red/gold)<br><br>Enter your ID to view your card:<br><a href="https://thelegendoflegiona.github.io/gov/systems/id/id-card">View My ID Card →</a>`,
    },

    { id:'naming', cat:'gov',
      kw:['naming policy','dasar penamaan','style directive','arahan gaya','bh-2026-0002','the lol name','nama the lol','lol abbreviation','standalone lol','how to write the lol','cara tulis the lol','naming directive','arahan penamaan','lol is banned','lol dilarang'],
      fup:['Legal archive','The Black House'],
      r:(bm)=>bm
        ?`<strong>BH-2026-0002 — Arahan Penamaan Rasmi</strong> ✍️<br><br>✅ <strong>"The Legend of Legiona"</strong> — Nama penuh rasmi<br>✅ <strong>"The LoL"</strong> — Singkatan dibenarkan SAHAJA. "The" WAJIB ada.<br>❌ <strong>"LoL"</strong> (bersendirian) — DILARANG KERAS dalam semua bahan.<br><br>Berkuat kuasa 02 April 2026.`
        :`<strong>BH-2026-0002 — Official Naming & Style Directive</strong> ✍️<br><br>✅ <strong>"The Legend of Legiona"</strong> — Full official name<br>✅ <strong>"The LoL"</strong> — Only permitted abbreviation. "The" is mandatory.<br>❌ <strong>"LoL"</strong> (standalone) — STRICTLY PROHIBITED in all materials.<br><br>Effective 02 April 2026.`,
    },

    { id:'ultrax', cat:'history',
      kw:['ultrax2020','ultrax','ultra x','2nd president','presiden ke-2','second president','phrtl','crisis','krisis','resigned','letak jawatan','drone attack','serangan dron','bombed city','election 2023','pilihan raya 2023','ultrax presidency','apa jadi ultrax','pasal ultrax','chaos era'],
      fup:['Show ISC attack files','Show TLCC photos','History','The LoL Movie'],
      r:(bm)=>bm
        ?`<strong>UltraX2020 & Krisis (2023)</strong> ⚡<br><br>Menang pilihan raya 6 Mei 2023 di bawah <em>PHRTL</em> dengan 4 undi — jadi <strong>Presiden ke-2</strong>. Faiz4224 dapat 2 undi, ikanuwu dapat 3 undi. 9 pengundi.<br><br>Semasa pemerintahannya:<br>— Tapak Legiona Presidential Palace hancur (11 Mei 2023)<br>— Papan tanda bandar <strong>dibom</strong><br>— Serangan ke atas <strong>TLCC Twin Towers</strong><br>— Huru-hara politik besar<br><br>UltraX2020 <strong>letak jawatan/dibuang</strong>. Kuasa kembali ke Faiz4224.`
        :`<strong>UltraX2020 Presidency & Crisis (2023)</strong> ⚡<br><br>Won the first democratic election May 6, 2023 under <em>PHRTL</em> with 4 votes — became <strong>2nd President</strong>. Faiz4224 received 2 votes, ikanuwu got 3. 9 total voters.<br><br>During his tenure:<br>— The Legiona Presidential Palace foundations were destroyed (May 11, 2023)<br>— City sign was <strong>bombed</strong><br>— Attacks on <strong>TLCC Twin Towers</strong><br>— Broader political crisis<br><br>UltraX2020 <strong>resigned/was removed</strong>. Power returned to Faiz4224.`,
    },

    { id:'eheksquad', cat:'history',
      kw:['eheksquad','ehek squad','ehek','phoenixaiman','pandaputih','kagee','the sus members','sus era people','siapa eheksquad','pasal eheksquad'],
      fup:['The Sus Era','History of The LoL','Founders'],
      r:(bm)=>bm
        ?`<strong>EhekSquad</strong> — Ahli: PhoenixAiman, PandaPutih, Kagee.<br><br>Ada asosiasi tak ditakrifkan dengan The Sus (2023). Semasa The Sus, tiada tadbir urus formal — status mereka tidak pernah ditetapkan. Diorang keluar dan tubuh semula EhekSquad secara bebas. <strong>Masih wujud hari ini</strong> tanpa hubungan formal dengan The LoL. PandaPutih dilaporkan berpengaruh dalam Skyxion menjelang 2026.`
        :`<strong>EhekSquad</strong> — Members: PhoenixAiman, PandaPutih, Kagee.<br><br>Had an undefined association with The Sus (2023). Since The Sus had no formal governance, their exact status was never defined. They departed and re-established independently. <strong>Still exists today</strong> with no formal affiliation to The LoL. PandaPutih reportedly influential in Skyxion by 2026.`,
    },

    { id:'tlsrl', cat:'corp',
      kw:['tlsrl','spawn railway','railway link','the lol spawn railway link','railway project','projek rel','tll','llc','llo','mps','sxj','spn','express service','cargo service','4800','3066','berapa blok tlsrl','berapa panjang tlsrl','panjang tlsrl','tlsrl stations','tlsrl route','tlsrl phase'],
      fup:['TL Railways','Ministry of Transport','Show TLSRL photos','Show terminal photos'],
      r:(bm)=>bm
        ?`<strong>TLSRL — The LoL–Spawn Railway Link</strong> 🚂 · MEGAPROJECT-01<br><br>Stesen: <strong>TLL → LLC → LLO → MPS → SXJ → SPN</strong> · Perkhidmatan Regular, Express & Cargo · ~10 minit<br><br>Trek: laluan <strong>4,800+ blok</strong> dari The LoL ke Spawn, <strong>3,066 blok</strong> sudah dibina. 11 jambatan & 2 terowong.<br><br>Dibina oleh Paiz Construction (di bawah PWD), dikendalikan TL Railways (lesen MOT-TLR-001). Dicadangkan oleh Faiz4224.<br>${A('https://faizzzlol.github.io/paizcorp/tlrailways/','TL Railways →')}`
        :`<strong>TLSRL — The LoL–Spawn Railway Link</strong> 🚂 · MEGAPROJECT-01<br><br>Stations: <strong>TLL → LLC → LLO → MPS → SXJ → SPN</strong> · Regular, Express & Cargo services · ~10 minutes<br><br>Track: a <strong>4,800+-block</strong> route from The LoL to Spawn, <strong>3,066 blocks</strong> built so far. 11 bridges & 2 tunnels.<br><br>Built by Paiz Construction (under the PWD), operated by TL Railways (licence MOT-TLR-001). Proposed by Faiz4224.<br>${A('https://faizzzlol.github.io/paizcorp/tlrailways/','TL Railways →')}`,
    },

    { id:'paiz_corp', cat:'corp',
      kw:['paiz corp','paiz™ corp','paiz corporation','all subsidiaries','semua subsidiari','five subsidiaries','lima subsidiari','six companies','enam syarikat','conglomerate','konglomerat','national company','paiz group','overview paiz','apa tu paiz corp','pasal paiz corp','about paiz corp','all companies','semua syarikat','paiz divisions','bahagian paiz','divisions','group structure','struktur kumpulan','paiz structure','struktur paiz','sub-06','seven companies','tujuh syarikat','four divisions','empat bahagian'],
      fup:['Paiz Construction','Paiz Shop','Paiz Chicken','Paiz Productions','Paiz Industries'],
      r:(bm)=>bm
        ?`<strong>Paiz™ Corp — Konglomerat Nasional</strong> 🏢<br><br>Diasaskan dan dipengerusikan oleh Faiz4224. Tujuh syarikat dalam empat bahagian:<br><br><strong>🏗️ Infrastruktur & Pengangkutan</strong><br>SUB-02 · ${A('https://faizzzlol.github.io/paizcorp/paizconstruction/','Paiz Construction')} — kontraktor nasional (TLSRL, TLCC, farm)<br>SUB-01 · ${A('https://faizzzlol.github.io/paizcorp/tlrailways/','TL Railways')} — rel nasional, 4 laluan<br><br><strong>🛒 Pengguna: Runcit & Makanan</strong><br>SUB-03 · ${A('https://faizzzlol.github.io/paizcorp/paizshop/','Paiz Shop')} — kedai item Minecraft<br>SUB-05 · ${A('https://faizzzlol.github.io/paizcorp/paizchicken/','Paiz Chicken')} — pesanan makanan<br><br><strong>🎬 Media & Teknologi</strong><br>SUB-04 · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/','Paiz Productions')} — studio filem<br>SUB-06 · <strong>pAIz</strong> — aku la tu! AI The LoL 🤖<br><br><strong>🛡️ Pertahanan & Teknologi Termaju</strong><br>SUB-07 · ${A('https://faizzzlol.github.io/paizcorp/paizindustries/','Paiz Industries')} — teknologi tinggi & gred ketenteraan<br><br>FN Squad pula komuniti bebas, bukan di bawah Paiz™ Corp.<br>${A('https://faizzzlol.github.io/paizcorp/','Paiz™ Corp →')}`
        :`<strong>Paiz™ Corp — National Conglomerate</strong> 🏢<br><br>Founded and chaired by Faiz4224. Seven companies in four divisions:<br><br><strong>🏗️ Infrastructure & Transport</strong><br>SUB-02 · ${A('https://faizzzlol.github.io/paizcorp/paizconstruction/','Paiz Construction')} — national contractor (TLSRL, TLCC, farms)<br>SUB-01 · ${A('https://faizzzlol.github.io/paizcorp/tlrailways/','TL Railways')} — national rail, 4 lines<br><br><strong>🛒 Consumer: Retail & Food</strong><br>SUB-03 · ${A('https://faizzzlol.github.io/paizcorp/paizshop/','Paiz Shop')} — Minecraft item store<br>SUB-05 · ${A('https://faizzzlol.github.io/paizcorp/paizchicken/','Paiz Chicken')} — food ordering<br><br><strong>🎬 Media & Technology</strong><br>SUB-04 · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/','Paiz Productions')} — film studio<br>SUB-06 · <strong>pAIz</strong> — that's me! The LoL's AI 🤖<br><br><strong>🛡️ Defence & Advanced Technology</strong><br>SUB-07 · ${A('https://faizzzlol.github.io/paizcorp/paizindustries/','Paiz Industries')} — high tech, military grade<br><br>FN Squad is an independent community, not part of Paiz™ Corp.<br>${A('https://faizzzlol.github.io/paizcorp/','Paiz™ Corp →')}`
    },

    { id:'paiz_chicken', cat:'corp',
      kw:['paiz chicken','paizchicken','chicken','ayam','food','makanan','restaurant','restoran','order food','pesan makanan','food delivery','penghantaran makanan','virtual food','fast food','makan','nak makan','lapar','hungry','paiz food','menu','food menu'],
      fup:['Paiz Shop','Paiz Corp','TL Dollar'],
      r:(bm)=>{
        const live = liveList('chicken', bm);
        return bm
          ?`<strong>Paiz Chicken</strong> 🍗 — Paiz™ Corp SUB-05<br><br>Pesanan makanan Minecraft merentasi Kawaiisho. Penghantaran + kutipan · bayar dalam berlian.<br><br>${live}<br><br>${A('https://faizzzlol.github.io/paizcorp/paizchicken/','Order →')}`
          :`<strong>Paiz Chicken</strong> 🍗 — Paiz™ Corp SUB-05<br><br>Minecraft food ordering across Kawaiisho. Delivery + pickup · paid in Diamonds.<br><br>${live}<br><br>${A('https://faizzzlol.github.io/paizcorp/paizchicken/','Order Now →')}`;
      },
    },

    { id:'paiz_shop', cat:'corp',
      kw:['paiz shop','paizshop','kedai paiz','shop','store','kedai','buy items','beli item','shulker','mending','unbreaking','nether wart','iron ingot','retail','item shop','minecraft store','apa ada kat shop','barang apa ada','harga item','price items','shop prices','in stock'],
      fup:['Paiz Chicken','Paiz Corp','TL Dollar'],
      r:(bm)=>{
        const live = liveList('shop', bm);
        return bm
          ?`<strong>Paiz Shop</strong> 🛒 — Paiz™ Corp SUB-03<br><br>Kedai item Minecraft, harga dalam berlian (◆). Pesanan dihantar melalui sistem pesanan selamat Paiz Corp.<br><br>${live}<br><br>${A('https://faizzzlol.github.io/paizcorp/paizshop/','Lawati Kedai →')}`
          :`<strong>Paiz Shop</strong> 🛒 — Paiz™ Corp SUB-03<br><br>Minecraft item store, priced in Diamonds (◆). Orders go through Paiz Corp's secure order system.<br><br>${live}<br><br>${A('https://faizzzlol.github.io/paizcorp/paizshop/','Visit Shop →')}`;
      },
    },

    { id:'lolmovie', cat:'corp',
      kw:['the lol movie','lol movie','thelolmovie','filem thelol','feature film','movie cast','pelakon filem','in production','movie thelol','bila keluar','when release','movie release','lol movie cast','siapa pelakon','pasal movie','paizproductions','paiz productions','lol chronicles','isc classified','film studio','studio filem'],
      fup:['Paiz Corp','Founders','ISC agency'],
      r:(bm)=>bm
        ?`<strong>Paiz Productions</strong> 🎬 — studio filem rasmi The LoL (Paiz™ Corp)<br><br>🎬 <strong>The LoL: The Movie</strong> — <span class="tag new">DALAM PENERBITAN</span> · 2026 · Minecraft action-adventure. Pelakon: Faiz4224 · Imii Kun · Dyno (LonelyDynozz) · UltraX2020<br>📺 <strong>LoL Chronicles</strong> — siri dokumentari pasal peristiwa, perang & sejarah The LoL · dalam pembangunan<br>🎥 <strong>ISC: Classified</strong> — filem pendek thriller perisikan · dirancang<br><br>${A('https://faizzzlol.github.io/paizcorp/paizproductions/','Paiz Productions →')} · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie','Laman Filem →')}`
        :`<strong>Paiz Productions</strong> 🎬 — The LoL's official film studio (Paiz™ Corp)<br><br>🎬 <strong>The LoL: The Movie</strong> — <span class="tag new">IN PRODUCTION</span> · 2026 · Minecraft action-adventure. Starring Faiz4224 · Imii Kun · Dyno (LonelyDynozz) · UltraX2020<br>📺 <strong>LoL Chronicles</strong> — documentary series on The LoL's events, wars & history · in development<br>🎥 <strong>ISC: Classified</strong> — short espionage thriller · planned<br><br>${A('https://faizzzlol.github.io/paizcorp/paizproductions/','Paiz Productions →')} · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/thelolmovie','Film Page →')}`,
    },

    { id:'currency', cat:'all',
      kw:['tl dollar','tl$','currency','wang','duit','mata wang','exchange rate','kadar pertukaran','skycoin','kawaii credit','kawaii credits','sc to tl','kc to tl','national currency','mata wang nasional','tldollar','tl dolar','nilai duit','lol dollar act','peg','dollar act'],
      fup:['Convert 50 KC to TL$','TL$ Wallet','Paiz Shop'],
      r:(bm)=>bm
        ?`<strong>Dolar The LoL (TL$)</strong> 💰<br><br>Mata wang rasmi The LoL di Kawaiisho: Season 3, <strong>ditambat 1:1 kepada Skycoin (SC)</strong> di bawah <em>Akta Dolar The LoL 2026</em> (THELOLGOV-02-09-2026-0001).<br><br>· 1 SC = <strong>TL$1</strong><br>· 1 Kawaii Credit (KC) = 10 SC = <strong>TL$10</strong> (kadar tetap Kawaiisho, tukar dalam game dengan <code>/kc exchange &lt;KC&gt;</code>)<br><br>Cuba: <em>"tukar 25 kc ke tl$"</em>.<br>${A('https://thelegendoflegiona.github.io/gov/finance/','Penukar Mata Wang →')}`
        :`<strong>TL Dollar (TL$)</strong> 💰<br><br>The LoL's official currency on Kawaiisho: Season 3, <strong>pegged 1:1 to Skycoin (SC)</strong> under <em>The LoL Dollar Act 2026</em> (THELOLGOV-02-09-2026-0001).<br><br>· 1 SC = <strong>TL$1</strong><br>· 1 Kawaii Credit (KC) = 10 SC = <strong>TL$10</strong> (Kawaiisho's fixed rate; exchange in game with <code>/kc exchange &lt;KC&gt;</code>)<br><br>Try: <em>"convert 25 kc to tl$"</em>.<br>${A('https://thelegendoflegiona.github.io/gov/finance/','Currency Converter →')}`,
    },

    { id:'skyxion', cat:'all',
      kw:['skyxion','kawaiisho','kawaiisho com','altaer era','era altaer','altaer','minecraft server','server minecraft','current era','era semasa','which server','server mana','skyxion server','what server','apa server','server the lol','season 3','kawaiisho season 3','neverland server','star kiss'],
      fup:['History','Neverland Town agreement','TL Dollar'],
      r:(bm)=>bm
        ?`<strong>Kawaiisho (dulu Skyxion)</strong> 🌐<br><br>Server Minecraft tempat The LoL berada. Nama server berubah: <strong>Neverland → Skyxion → Kawaiisho</strong> (kawaiisho.com). Era semasa: <strong>Kawaiisho: Season 3 / Altaër Era</strong>. The LoL kekal sama — cuma dunia sekeliling dapat nama baru.<br><br>Mata wang server: Skycoin (SC) & Kawaii Credits (KC). TL$ ditambat 1:1 dengan SC.`
        :`<strong>Kawaiisho (formerly Skyxion)</strong> 🌐<br><br>The Minecraft server The LoL calls home. The server's name went <strong>Neverland → Skyxion → Kawaiisho</strong> (kawaiisho.com). Current era: <strong>Kawaiisho: Season 3 / Altaër Era</strong>. The nation carries on unchanged — only the world around it got a new name.<br><br>Server currencies: Skycoin (SC) & Kawaii Credits (KC). TL$ is pegged 1:1 to SC.`,
    },

    { id:'nav', cat:'all',
      kw:['link','links','url','website','websites','portal link','where can i find','mana nak cari','all pages','semua halaman','all portals','semua portal','all links','semua link','official links','link rasmi','website the lol','all websites','senarai laman','portals list','sites'],
      fup:['FN Squad links','Government portal','Paiz Corp','Gallery'],
      r:(bm)=>bm
        ?`<strong>Semua Portal Rasmi</strong> 🔗<br><br><strong>The LoL</strong><br>${A('https://thelegendoflegiona.github.io/','🏠 The Legend of Legiona')} · ${A('https://thelegendoflegiona.github.io/gov/','🏛️ Kerajaan')} · ${A('https://thelegendoflegiona.github.io/gov/systems/citizenship/','🪪 Kewarganegaraan')} · ${A('https://thelegendoflegiona.github.io/gov/systems/id/','🪪 NIS')} · ${A('https://thelegendoflegiona.github.io/gov/systems/archives/','📄 Arkib')} · ${A('https://thelegendoflegiona.github.io/gov/finance/','💰 TL$')} · ${A('https://thelegendoflegiona.github.io/isc/','🔒 ISC')} · ${A('https://faizzzlol.github.io/paizcorp/tlrailways/','🚂 TL Railways')} · ${A('https://thelegendoflegiona.github.io/gallery/','📷 Galeri')} · ${A('https://thelegendoflegiona.github.io/pack/','🧱 The LoL Pack')}<br><br><strong>Paiz™ Corp</strong><br>${A('https://faizzzlol.github.io/paizcorp/','🏢 Paiz™ Corp')} · ${A('https://faizzzlol.github.io/paizcorp/paizshop/','🛒 Paiz Shop')} · ${A('https://faizzzlol.github.io/paizcorp/paizchicken/','🍗 Paiz Chicken')} · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/','🎬 Paiz Productions')} · ${A('https://faizzzlol.github.io/paizcorp/paizindustries/','🛡️ Paiz Industries')}<br><br><strong>FN Squad</strong><br>${A(FN_ROOT+'/','🖤 FN Squad')} · ${A(FN_ROOT+'/freakynews/','📰 FreakyNews')} · ${A(FN_ROOT+'/fn-smp/','⛏ FN SMP')} · ${A(FN_ROOT+'/community/','💬 Komuniti')} · ${A(FN_ROOT+'/wrapped/','🎁 FN Wrapped')} · ${A(FN_DISCORD,'🎮 Discord')}`
        :`<strong>All Official Portals</strong> 🔗<br><br><strong>The LoL</strong><br>${A('https://thelegendoflegiona.github.io/','🏠 The Legend of Legiona')} · ${A('https://thelegendoflegiona.github.io/gov/','🏛️ Government')} · ${A('https://thelegendoflegiona.github.io/gov/systems/citizenship/','🪪 Citizenship')} · ${A('https://thelegendoflegiona.github.io/gov/systems/id/','🪪 NIS')} · ${A('https://thelegendoflegiona.github.io/gov/systems/archives/','📄 Legal Archive')} · ${A('https://thelegendoflegiona.github.io/gov/finance/','💰 TL$')} · ${A('https://thelegendoflegiona.github.io/isc/','🔒 ISC')} · ${A('https://faizzzlol.github.io/paizcorp/tlrailways/','🚂 TL Railways')} · ${A('https://thelegendoflegiona.github.io/gallery/','📷 Gallery')} · ${A('https://thelegendoflegiona.github.io/pack/','🧱 The LoL Pack')}<br><br><strong>Paiz™ Corp</strong><br>${A('https://faizzzlol.github.io/paizcorp/','🏢 Paiz™ Corp')} · ${A('https://faizzzlol.github.io/paizcorp/paizshop/','🛒 Paiz Shop')} · ${A('https://faizzzlol.github.io/paizcorp/paizchicken/','🍗 Paiz Chicken')} · ${A('https://faizzzlol.github.io/paizcorp/paizproductions/','🎬 Paiz Productions')} · ${A('https://faizzzlol.github.io/paizcorp/paizindustries/','🛡️ Paiz Industries')}<br><br><strong>FN Squad</strong><br>${A(FN_ROOT+'/','🖤 FN Squad')} · ${A(FN_ROOT+'/freakynews/','📰 FreakyNews')} · ${A(FN_ROOT+'/fn-smp/','⛏ FN SMP')} · ${A(FN_ROOT+'/community/','💬 Community')} · ${A(FN_ROOT+'/wrapped/','🎁 FN Wrapped')} · ${A(FN_DISCORD,'🎮 Discord')}`,
    },

    { id:'gallery', cat:'images',
      kw:['gallery','galeri','photo gallery','galeri foto','all photos','semua gambar','browse photos','browse gallery','thelol gallery','8 eras','photo archive','arkib foto','how many photos','berapa gambar','gallery page'],
      fup:['Show Neverland photos','Show The Sus','Show The LoL City','Show TLSRL'],
      r:(bm)=>bm
        ?`<strong>Galeri Foto Rasmi The LoL</strong> 📷<br><br>Arkib visual lengkap dari 2020–2024 merentasi 8 era. Gambar oleh Faiz4224, Dyno, Ikan dan lain-lain.<br><br>Taip <em>"tunjuk [topik]"</em> atau <em>"/show [topik]"</em> untuk preview gambar di sini, atau lawati galeri penuh:<br><a href="https://thelegendoflegiona.github.io/gallery/">Galeri Penuh →</a>`
        :`<strong>The LoL Official Photo Gallery</strong> 📷<br><br>Complete visual archive from 2020–2024 across 8 eras. Captured by Faiz4224, Dyno, Ikan and others.<br><br>Type <em>"show me [topic]"</em> or <em>"/show [topic]"</em> to preview any photos here, or visit the full gallery:<br><a href="https://thelegendoflegiona.github.io/gallery/">Full Gallery →</a>`,
    },

    { id:'fn_about', cat:'fn',
      kw:['fn squad','fnsquad','fn sqaud','fn squad official','fnsquadofficial','what is fn squad','apa tu fn squad','fn squad tu apa','about fn squad','pasal fn squad','tell me about fn squad','fn','freaky','fn community','komuniti fn','fn website','laman fn','fn page','fn group','squad fn','what is fn'],
      fup:['FN Squad team','FN Squad history','FN Squad community links','FreakyNews'],
      r:(bm)=>bm
        ?`<strong>FN Squad</strong> 🖤 — komuniti permainan video & kumpulan pencipta kandungan bebas yang berpangkalan di <strong>Malaysia</strong>.<br><br><em>"Good games. Good company."</em><br><br><strong>Projek FN Squad:</strong><br>⛏ <strong>FN SMP</strong> — server Minecraft komuniti (mohon whitelist dalam Discord)<br>📰 <strong>FreakyNews</strong> — berita gaming, tech, Malaysia & budaya, setiap cerita ada sumber & label<br>💬 <strong>Komuniti</strong> — FreakyHomie (WhatsApp), Discord, saluran FreakyNews & FN Squad Updates<br>🎁 <strong>FN Wrapped 2025–26</strong> — imbas kembali setahun dalam group chat<br><br><strong>Pemimpin:</strong> Faiz (Ares) · Harkesh (Prometheus) · Asyraf (Hera) · Firas (Daredevil)<br><br>Laman rasmi tunggal: ${A(FN_ROOT+'/','fnsquadofficial.github.io/v2')} (disahkan 17 Nov 2026). <em>Nama & jenama era asal masih ada dalam arkib lama, tapi bukan identiti FN Squad sekarang.</em>`
        :`<strong>FN Squad</strong> 🖤 — an independent creator and gaming community based in <strong>Malaysia</strong>.<br><br><em>"Good games. Good company."</em><br><br><strong>What FN Squad runs:</strong><br>⛏ <strong>FN SMP</strong> — the community Minecraft server (apply for the whitelist in Discord)<br>📰 <strong>FreakyNews</strong> — gaming, tech, Malaysia & culture news; every story is sourced and labelled<br>💬 <strong>Community</strong> — FreakyHomie (WhatsApp), Discord, the FreakyNews & FN Squad Updates channels<br>🎁 <strong>FN Wrapped 2025–26</strong> — a look back at the squad's year in the group chats<br><br><strong>Leaders:</strong> Faiz (Ares) · Harkesh (Prometheus) · Asyraf (Hera) · Firas (Daredevil)<br><br>Sole official website: ${A(FN_ROOT+'/','fnsquadofficial.github.io/v2')} (confirmed 17 Nov 2026). <em>The original-era name and branding survive in the old archive, but they are not FN Squad's present-day identity.</em>`,
    },

    { id:'fnsmp_about', cat:'fnsmp',
      kw:['fn smp','fnsmp','fn smp info','what is fn smp','apa tu fn smp','fn smp tu apa','about fn smp','pasal fn smp','server fn smp','fn server','fn minecraft','fn minecraft server','minecraft server fn','fn smp overview','server info fn','fn x thelol','fn thelol server','is fn smp pay to win','pay to win','p2w'],
      fup:['How to join FN SMP','FN SMP rules','FN SMP FAQ','FN SMP archive (Apr 2026)'],
      r:(bm)=>bm
        ?`<strong>FN SMP</strong> ⛏️ — server Minecraft komuniti FN Squad.<br><br><em>"Build, explore and play Minecraft with the squad."</em><br><br>— <strong>Cara masuk:</strong> mohon whitelist dalam Discord FN Squad (<code>#whitelist-apply</code>)<br>— <strong>Alamat, edisi & versi:</strong> diberi oleh team selepas permohonan diluluskan<br>— <strong>Mod:</strong> PvE secara default · PvP hanya dengan persetujuan atau dalam arena<br>— <strong>Pay-to-win?</strong> Tidak. Main percuma; FN SMP tak pernah jual item, mata wang, claim atau pengecualian peraturan. Perk penyokong kosmetik sahaja.<br><br>💬 ${A(FN_WA.smp,'Group WhatsApp FN SMP')} <em>(ahli lain boleh nampak nombor telefon kau)</em><br>${A(FN_ROOT+'/fn-smp/','Laman FN SMP →')} · ${A(FN_DISCORD,'Discord untuk mohon →')}<br><br><small>Server versi lama (V1.3.3 di MineKeep, Apr 2026) ada dalam arkib — tanya <em>"FN SMP archive"</em>.</small>`
        :`<strong>FN SMP</strong> ⛏️ — FN Squad's community Minecraft server.<br><br><em>"Build, explore and play Minecraft with the squad."</em><br><br>— <strong>How to get in:</strong> apply for the whitelist in the FN Squad Discord (<code>#whitelist-apply</code>)<br>— <strong>Address, edition & version:</strong> the team shares them after your application is approved<br>— <strong>Mode:</strong> PvE by default · PvP only with mutual consent or in an arena<br>— <strong>Pay-to-win?</strong> No. Playing is free; FN SMP never sells items, currency, claims or rule exceptions. Supporter perks are cosmetic only.<br><br>💬 ${A(FN_WA.smp,'FN SMP WhatsApp group')} <em>(other members can see your phone number)</em><br>${A(FN_ROOT+'/fn-smp/','FN SMP page →')} · ${A(FN_DISCORD,'Discord to apply →')}<br><br><small>The older server (V1.3.3 on MineKeep, Apr 2026) is in the archive — ask <em>"FN SMP archive"</em>.</small>`,
    },

    { id:'fnsmp_join', cat:'fnsmp',
      kw:['how to join fn smp','cara menyertai fn smp','menyertai fn smp','sertai fn smp','bagaimana menyertai fn smp','cara join fn smp','join fn smp','fn smp ip','ip fn smp','fn smp address','server address fn','connect fn smp','masuk fn smp','nak join fn smp','cara masuk fn smp','fn smp whitelist','whitelist','whitelist apply','apply whitelist','mohon whitelist','ip server fn','how to connect fn smp','fn smp port','java ip fn smp','bedrock ip fn smp'],
      fup:['FN SMP rules','FN SMP FAQ','FN Squad Discord','FN SMP archive (Apr 2026)'],
      r:(bm)=>bm
        ?`<strong>Cara Join FN SMP</strong> 🔌<br><br>1️⃣ <strong>Join Discord</strong> — buka server FN Squad & baca <code>#rules</code>. (Umur minimum Discord: 13 di kebanyakan negara.)<br>2️⃣ <strong>Mohon whitelist</strong> — cari <code>#whitelist-apply</code> dan jawab soalan dengan jujur.<br>3️⃣ <strong>Tunggu kelulusan</strong> — team akan follow up dalam Discord. Guna butiran sambungan yang mereka sahkan.<br><br>⚠️ IP lama <code>freakynsmp.minekeep.gg</code> datang dari laman arkib (Apr 2026) dan mungkin dah tak aktif — guna alamat yang team bagi.<br><br>${A(FN_DISCORD,'Buka Discord untuk mohon →')} · ${A(FN_ROOT+'/fn-smp/#join','Panduan penuh →')}`
        :`<strong>How to Join FN SMP</strong> 🔌<br><br>1️⃣ <strong>Join Discord</strong> — open the FN Squad server and read <code>#rules</code>. (Discord's minimum age is 13 in most countries.)<br>2️⃣ <strong>Apply for the whitelist</strong> — find <code>#whitelist-apply</code> and give real answers.<br>3️⃣ <strong>Wait for approval</strong> — the team follows up in Discord. Use the connection details they confirm.<br><br>⚠️ The old IP <code>freakynsmp.minekeep.gg</code> comes from the archived April 2026 page and may no longer work — use the address the team gives you.<br><br>${A(FN_DISCORD,'Open Discord to apply →')} · ${A(FN_ROOT+'/fn-smp/#join','Full guide →')}`,
    },

    { id:'fnsmp_plugins', cat:'fnsmp',
      kw:['fn smp plugins','plugin fn smp','senarai plugin fn','plugin list fn','auraskills fn','chestsort fn','chunky fn','discordsrv fn','essentialsx fn','floodgate fn','geyser fn','gsit fn','imageframe fn','interactivechat fn','jobsreborn fn','luckperms fn','packetevents fn','placeholderapi fn','protocollib fn','realscoreboard fn','skinsrestorer fn','vault fn','viabackwards fn','viaversion fn','20 plugins fn','active plugins fn','what plugins fn smp','plugin apa ada fn','jobs fn smp','rpg fn smp','economy fn smp','skill fn smp','auraskills smp','jobs reborn smp','what plugins','plugin list','senarai plugin'],
      fup:['FN SMP changelog','FN SMP info','FN SMP roadmap'],
      r:(bm)=>bm
        ?`<strong>Plugin Aktif FN SMP</strong> 🔌 — <span class="tag new">20 Plugin</span><br><br><strong>🎮 RPG & Ekonomi</strong><br>→ <strong>AuraSkills</strong> — Sistem leveling RPG penuh (rebalanced V1.3.3)<br>→ <strong>JobsReborn</strong> <span class="tag new">Baru</span> — Cari wang dengan mine/farm/hunt/fish/build<br>→ <strong>Vault</strong> — API ekonomi asas<br><br><strong>🔗 Crossplay Core</strong><br>→ <strong>Geyser</strong> — Jambatan Java ↔ Bedrock<br>→ <strong>Floodgate</strong> — Auth Bedrock tanpa akaun Java<br>→ <strong>SkinsRestorer</strong> — Skin untuk Bedrock & offline players<br><br><strong>🛠️ Utility & QoL</strong><br>→ <strong>EssentialsX</strong> <span class="tag new">Baru</span> — /afk, /msg, /reply (teleport/homes dimatikan)<br>→ <strong>ChestSort</strong> — Auto-sort inventory & chest<br>→ <strong>GSit</strong> — Duduk, baring, merangkak<br>→ <strong>Chunky</strong> — Pre-gen chunks<br><br><strong>💬 Chat & Display</strong><br>→ <strong>InteractiveChat</strong> — Rich chat dengan item preview<br>→ <strong>DiscordSRV</strong> — Bridge Discord ↔ in-game<br>→ <strong>RealScoreboard</strong> — Sidebar stats live<br>→ <strong>ImageFrame</strong> — Render gambar dalam item frame<br><br><strong>⚙️ Compatibility & Libs</strong><br>→ ViaVersion · ViaBackwards · LuckPerms · PlaceholderAPI · ProtocolLib · packetevents`
        :`<strong>FN SMP Active Plugins</strong> 🔌 — <span class="tag new">20 Plugins</span><br><br><strong>🎮 RPG & Economy</strong><br>→ <strong>AuraSkills</strong> — Full RPG leveling system (rebalanced in V1.3.3)<br>→ <strong>JobsReborn</strong> <span class="tag new">New</span> — Earn currency by mining/farming/hunting/fishing/building<br>→ <strong>Vault</strong> — Economy API foundation<br><br><strong>🔗 Crossplay Core</strong><br>→ <strong>Geyser</strong> — Java ↔ Bedrock translation layer<br>→ <strong>Floodgate</strong> — Bedrock auth without a Java account<br>→ <strong>SkinsRestorer</strong> — Skins for Bedrock & offline players<br><br><strong>🛠️ Utility & QoL</strong><br>→ <strong>EssentialsX</strong> <span class="tag new">New</span> — /afk, /msg, /reply (teleports/homes disabled)<br>→ <strong>ChestSort</strong> — Auto-sort inventory & chests<br>→ <strong>GSit</strong> — Sit, lay, crawl on any block<br>→ <strong>Chunky</strong> — Background chunk pre-generation<br><br><strong>💬 Chat & Display</strong><br>→ <strong>InteractiveChat</strong> — Rich chat with clickable item previews<br>→ <strong>DiscordSRV</strong> — Discord ↔ in-game bridge<br>→ <strong>RealScoreboard</strong> — Animated live stats sidebar<br>→ <strong>ImageFrame</strong> — Render custom images on item frames<br><br><strong>⚙️ Compatibility & Libs</strong><br>→ ViaVersion · ViaBackwards · LuckPerms · PlaceholderAPI · ProtocolLib · packetevents`,
    },

    { id:'fnsmp_changelog', cat:'fnsmp',
      kw:['fn smp changelog','update fn smp','fn smp update history','v1.3','v1.3.1','v1.3.2','v1.3.3','version history fn','update fn smp latest','economy update fn','soft launch fn','semua update fn','versi terbaru fn','fn smp version','fn smp latest update','fn smp release','changelog fn','update log fn','fn smp patch','april 2026 fn'],
      fup:['FN SMP plugins','FN SMP known issues','FN SMP roadmap'],
      r:(bm)=>bm
        ?`<strong>Changelog FN SMP</strong> 📋<br><br><span class="tag new">V1.3.3</span> <em>22 Apr 2026 — Economy Update</em><br>→ ✅ Tambah <strong>EssentialsX</strong> (/afk, /msg, /reply sahaja)<br>→ ✅ Tambah <strong>JobsReborn</strong> (economy layer atas Vault)<br>→ ❌ Buang IC DiscordSRV Addon (gagal load)<br>→ ⚡ Rebalance <strong>AuraSkills</strong> (XP sources, loot tables, mana costs)<br><br><span class="tag">V1.3.2</span> <em>18 Apr 2026</em><br>→ ✅ Tambah: RealScoreboard · InteractiveChat · IC DiscordSRV Addon · ImageFrame · ProtocolLib · PlaceholderAPI<br><br><span class="tag">V1.3.1</span> <em>17 Apr 2026</em><br>→ ⚡ Buang LagFixer (redundant dengan Paper)<br>→ ⚡ Simulation distance 10 → 5<br>→ ⚡ Tuned entity activation range<br>→ ↑ LuckPerms expanded permissions<br>→ ✅ Tambah Vault<br><br><span class="tag">V1.3</span> <em>16 Apr 2026 — Soft Launch</em><br>→ ✅ Tambah: AuraSkills · LagFixer · ChestSort · LuckPerms<br>→ ❌ Buang Simple Voice Chat (performance)`
        :`<strong>FN SMP Changelog</strong> 📋<br><br><span class="tag new">V1.3.3</span> <em>22 Apr 2026 — Economy Update</em><br>→ ✅ Added <strong>EssentialsX</strong> (/afk, /msg, /reply only)<br>→ ✅ Added <strong>JobsReborn</strong> (economy on top of Vault)<br>→ ❌ Removed IC DiscordSRV Addon (load failure)<br>→ ⚡ Rebalanced <strong>AuraSkills</strong> (XP sources, loot tables, mana costs)<br><br><span class="tag">V1.3.2</span> <em>18 Apr 2026</em><br>→ ✅ Added: RealScoreboard · InteractiveChat · IC DiscordSRV Addon · ImageFrame · ProtocolLib · PlaceholderAPI<br><br><span class="tag">V1.3.1</span> <em>17 Apr 2026</em><br>→ ⚡ Removed LagFixer (redundant with Paper)<br>→ ⚡ Simulation distance 10 → 5<br>→ ⚡ Tuned entity activation range<br>→ ↑ LuckPerms expanded permissions<br>→ ✅ Added Vault<br><br><span class="tag">V1.3</span> <em>16 Apr 2026 — Soft Launch</em><br>→ ✅ Added: AuraSkills · LagFixer · ChestSort · LuckPerms<br>→ ❌ Removed Simple Voice Chat (performance concerns)`,
    },

    { id:'fnsmp_issues', cat:'fnsmp',
      kw:['fn smp issues','fn smp known issues','known issues','known issues fn','cracked java fn smp','tlauncher fn smp','cracked client fn','tlauncher tak boleh join','java cracked fn','bedrock player list fn','low ram fn','lag fn smp','server lag fn','masalah fn smp','problem fn smp','isu fn smp','performance fn smp','workaround fn smp','fn smp bug','fn smp fix','kenapa tak boleh join','kenapa lag','server issue fn','bedrock invisible fn'],
      fup:['How to join FN SMP','FN SMP info','Submit FN SMP report'],
      r:(bm)=>bm
        ?`<strong>Isu Diketahui — FN SMP</strong> ⚠️<br><br><span class="tag red">HIGH</span> <strong>Cracked Java / TLauncher</strong><br>Tak boleh dibaiki — Proxy MineKeep (free tier) tak bagi akses config. <em>Workaround: Guna Bedrock edition (mobile/Win10/emulator).</em><br><br><span class="tag" style="border-color:rgba(251,146,60,.3);color:#fb923c">MED</span> <strong>RAM Rendah / Lag</strong><br>Free tier ada had RAM. TNT explosions atau farm besar boleh cause TPS drops. <em>Workaround: Upgrade ke paid plan.</em><br><br><span class="tag" style="border-color:rgba(251,191,36,.3);color:#fbbf24">LOW</span> <strong>Bedrock Player List Tak Nampak</strong><br>Pemain Bedrock mungkin tak keluar dalam player list walaupun online. Count dikira, tapi nama & skin tak boleh diambil. <em>Status: Dalam penyiasatan.</em>`
        :`<strong>Known Issues — FN SMP</strong> ⚠️<br><br><span class="tag red">HIGH</span> <strong>Cracked Java / TLauncher Access</strong><br>Cannot be fixed — MineKeep's Proxy config is not exposed on the free plan. <em>Workaround: Use Bedrock edition (mobile/Win10/emulator).</em><br><br><span class="tag" style="border-color:rgba(251,146,60,.3);color:#fb923c">MED</span> <strong>Low RAM / Performance Lag</strong><br>Free tier RAM limit. Heavy activities like TNT or large mob farms cause TPS drops. <em>Workaround: Migrate to paid plan.</em><br><br><span class="tag" style="border-color:rgba(251,191,36,.3);color:#fbbf24">LOW</span> <strong>Bedrock Player List Visibility</strong><br>Bedrock players connected via Geyser may not appear in player lists even when online. Count is included but names/skins can't be retrieved. <em>Status: Investigating.</em>`,
    },

    { id:'fnsmp_roadmap', cat:'fnsmp',
      kw:['fn smp roadmap','planned features fn','fn smp future','upcoming fn smp','what is coming fn smp','voice chat fn smp','proximity voice fn','custom weapons fn','chat config fn','scoreboard fn smp','fn smp plans','coming soon fn smp','roadmap fn','feature baru fn smp','bila voice chat fn','akan datang fn smp'],
      fup:['FN SMP changelog','FN SMP plugins','FN SMP info'],
      r:(bm)=>bm
        ?`<strong>Roadmap FN SMP</strong> 🗺️<br><br><span class="tag blue">IN DEV</span> <strong>Chat & Scoreboard</strong><br>Configure InteractiveChat untuk rich chat dengan item preview & player mentions. RealScoreboard customisation dengan live AuraSkills stats & JobsReborn balance.<br><br><span class="tag">PLANNED</span> <strong>Proximity Voice Chat</strong><br>Voice chat berasaskan proximity untuk Java & Bedrock. Dengar pemain hanya bila dekat. Perlukan resources server yang lebih baik.<br><br><span class="tag">PLANNED</span> <strong>Custom Weapons</strong><br>Senjata khas dan gameplay enhancements luar had vanilla. Special items, unique abilities, dan lore-tied content untuk integrasi The LoL × FN.`
        :`<strong>FN SMP Roadmap</strong> 🗺️<br><br><span class="tag blue">IN DEV</span> <strong>Chat & Scoreboard</strong><br>Configuring InteractiveChat for rich chat with item previews & player mentions. RealScoreboard customisation with live AuraSkills stats & JobsReborn balances.<br><br><span class="tag">PLANNED</span> <strong>Proximity Voice Chat</strong><br>Proximity-based voice chat for Java & Bedrock — hear players only when nearby. Requires better server resources to run smoothly.<br><br><span class="tag">PLANNED</span> <strong>Custom Weapons</strong><br>Custom weapons & gameplay enhancements beyond vanilla limits. Special items, unique abilities, and lore-tied content integrating The LoL × FN worlds.`,
    },

    { id:'fnsmp_report', cat:'fnsmp',
      kw:['report fn smp','submit report fn','bug report fn smp','player report fn smp','report player fn','report bug fn smp','report griefing fn','how to report fn smp','cara report fn smp','laporan fn smp','laporkan pemain fn','griefing fn smp','cheat fn smp','report cheat fn smp','admin fn smp','how to contact admin fn','discord admin fn','fn smp report form'],
      fup:['FN Squad strikes & appeals','FN SMP rules','Contact FN Squad'],
      r:(bm)=>bm
        ?`<strong>Report di FN SMP / FN Squad</strong> 📋<br><br>Hantar penerangan ringkas <strong>secara peribadi</strong> kepada admin atau moderator FN Squad (Discord paling cepat). Sertakan: channel/tempat, link mesej (jika ada), dan anggaran masa. Kaburkan nama & butiran yang tak berkaitan dalam screenshot.<br><br>🔒 Laporan sulit — orang yang dilaporkan tak akan tahu siapa yang report.<br>⚠️ Laporan palsu yang disengajakan dikira langgar peraturan.<br>🧾 Untuk griefing/cheat dalam FN SMP, staff semak log dan perlukan sekurang-kurangnya 2 bukti.<br><br>${A(FN_DISCORD,'Buka Discord →')} · ${A(FN_ROOT+'/community/#report','Panduan laporan →')}<br><small>Borang laporan FN SMP lama (Apr 2026) masih dalam ${A(FN_ARCHIVE+'/minecraft/fnsmp-report','arkib')}.</small>`
        :`<strong>Reporting on FN SMP / FN Squad</strong> 📋<br><br>Send a brief description <strong>privately</strong> to an FN Squad admin or moderator (Discord is fastest). Include the channel/place, a message link if available, and the approximate time. Redact unrelated names and details from screenshots.<br><br>🔒 Reports are confidential — the person you report is never told who reported them.<br>⚠️ Deliberately false reports count as a rule break.<br>🧾 For FN SMP griefing/cheating, staff check logs and need at least 2 pieces of evidence.<br><br>${A(FN_DISCORD,'Open Discord →')} · ${A(FN_ROOT+'/community/#report','Reporting guide →')}<br><small>The old April 2026 FN SMP report form is still in the ${A(FN_ARCHIVE+'/minecraft/fnsmp-report','archive')}.</small>`,
    },

    // ========== NEW KB ENTRIES ==========

    { id:'paiz_construction', cat:'corp',
      kw:['paiz construction','paiz™ construction','paiz construction company','bina tlsrl','kontraktor thelol','paiz builders','sub-02','paiz construction sub-02','national contractor','kontraktor nasional','pwd-con-001'],
      fup:['TLSRL','Public Works','TL Railways'],
      r:(bm)=>bm
        ?`<strong>Paiz Construction</strong> 🏗️ — Paiz™ Corp SUB-02 · Bahagian Infrastruktur & Pengangkutan<br><br>Satu-satunya kontraktor pembinaan nasional bertauliah The LoL (kontrak <span class="tag">PWD-CON-001</span> dengan Public Works Division). Projek:<br>— <strong>TLSRL</strong> — laluan 4,800+ blok (3,066 dibina), 11 jambatan, 2 terowong<br>— <strong>TLCC Twin Towers</strong> — sampai Y=320, dipulihkan selepas serangan TNT 2023<br>— <strong>National Farm Complex</strong> — Iron, Totem & Gold Farm<br>— <strong>National Road Network</strong> — masih berkembang<br><br>Diasaskan oleh Faiz4224 (2023).<br>${A('https://faizzzlol.github.io/paizcorp/paizconstruction/','Paiz Construction →')}`
        :`<strong>Paiz Construction</strong> 🏗️ — Paiz™ Corp SUB-02 · Infrastructure & Transport division<br><br>The LoL's sole accredited national construction contractor (contract <span class="tag">PWD-CON-001</span> with the Public Works Division). Projects:<br>— <strong>TLSRL</strong> — 4,800+-block route (3,066 built), 11 bridges, 2 tunnels<br>— <strong>TLCC Twin Towers</strong> — up to Y=320, restored after the 2023 TNT attack<br>— <strong>National Farm Complex</strong> — Iron, Totem & Gold farms<br>— <strong>National Road Network</strong> — still expanding<br><br>Founded by Faiz4224 (2023).<br>${A('https://faizzzlol.github.io/paizcorp/paizconstruction/','Paiz Construction →')}`
    },

    { id:'paiz_industries', cat:'corp',
      kw:['paiz industries','paiz industry','paiz industri','industri paiz','sub-07','paiz industries sub-07','military grade','gred ketenteraan','gred tentera','mil-spec','milspec','military','ketenteraan','tentera','defence company','defense company','syarikat pertahanan','pertahanan','high tech','teknologi tinggi','paiz arsenal','arsenal','defence grid','defense grid','redstone systems','sistem redstone','paiz weapons','senjata paiz','paiz defence','paiz defense','defence & advanced technology','pertahanan & teknologi termaju'],
      fup:['All Paiz Corp companies','Paiz Construction','TL Railways'],
      r:(bm)=>bm
        ?`<strong>Paiz Industries</strong> 🛡️ — Paiz™ Corp SUB-07 · Bahagian Pertahanan & Teknologi Termaju<br><br><em>Teknologi tinggi. Gred ketenteraan.</em> Syarikat teknologi tinggi & pertahanan Paiz™ Corp, ditubuhkan 2026 oleh Faiz4224. Empat program (semua dalam pembangunan):<br>— <strong>PI-01 Redstone & Automasi</strong> — litar redstone, pintu piston rahsia, bilik kebal, automasi farm nasional<br>— <strong>PI-02 Grid Pertahanan Nasional</strong> — dinding tahan letupan (teras obsidian & deepslate), turet dispenser, penggera tripwire & observer<br>— <strong>PI-03 Paiz Arsenal</strong> — perisai netherite (Protection IV, Unbreaking III, Mending) & senjata enchant maksimum<br>— <strong>PI-04 Aeroangkasa & Mobiliti</strong> — elytra, roket bunga api, laluan respons pantas<br><br>Setiap produk lulus ujian <span class="tag">MIL-SPEC</span>: letupan, ketahanan & kebolehpercayaan.<br>${A('https://faizzzlol.github.io/paizcorp/paizindustries/','Paiz Industries →')}`
        :`<strong>Paiz Industries</strong> 🛡️ — Paiz™ Corp SUB-07 · Defence & Advanced Technology division<br><br><em>High tech. Military grade.</em> Paiz™ Corp's high-technology and defence company, founded in 2026 by Faiz4224. Four programmes (all in development):<br>— <strong>PI-01 Redstone & Automation</strong> — redstone logic, hidden piston doors, secure vaults, automation for the national farms<br>— <strong>PI-02 National Defence Grid</strong> — blast-resistant walls (obsidian & deepslate cores), dispenser turrets, tripwire & observer alarms<br>— <strong>PI-03 The Paiz Arsenal</strong> — netherite armour (Protection IV, Unbreaking III, Mending) and max-enchant weapons<br>— <strong>PI-04 Aerospace & Mobility</strong> — elytra, firework rockets, rapid-response routes<br><br>Every product passes the <span class="tag">MIL-SPEC</span> tests: blast, endurance and reliability.<br>${A('https://faizzzlol.github.io/paizcorp/paizindustries/','Paiz Industries →')}`
    },

    { id:'tl_railways', cat:'corp',
      kw:['tl railways','tlrailways','tl railways sub-01','kereta api thelol','national rail thelol','tl rail','sub-01','rail subsidiary','monorail','lrt','mrt','hsb','high speed boat','boat link','train','tren','kereta api','railway','rail lines','laluan rel','railways','rail network','rangkaian rel'],
      fup:['TLSRL','Ministry of Transport','Show TLSRL photos'],
      r:(bm)=>bm
        ?`<strong>TL Railways</strong> 🚆 — Paiz™ Corp SUB-01<br><br>Satu-satunya pengendali pengangkutan nasional berlesen The LoL (lesen <span class="tag">MOT-TLR-001</span>, dikawal Ministry of Transport). 4 laluan, semua beroperasi:<br>— <strong>TLSRL</strong> — East Start ⟷ Malacca Stn ⟷ The LoL Valley (laluan utama)<br>— <strong>TL Monorail</strong> — The LoL City ⟷ North Hub<br>— <strong>LRT / MRT</strong> — LoL Central ⟷ East District<br>— <strong>HSB · High-Speed Boat Link</strong> — The LoL ⟷ Harbour ⟷ Spawn<br><br>Rangkaian ditubuhkan 2023 · dibina oleh Paiz Construction.<br>${A('https://faizzzlol.github.io/paizcorp/tlrailways/','Portal TL Railways →')}`
        :`<strong>TL Railways</strong> 🚆 — Paiz™ Corp SUB-01<br><br>The LoL's sole licensed national transport operator (licence <span class="tag">MOT-TLR-001</span>, regulated by the Ministry of Transport). 4 lines, all operational:<br>— <strong>TLSRL</strong> — East Start ⟷ Malacca Stn ⟷ The LoL Valley (flagship)<br>— <strong>TL Monorail</strong> — The LoL City ⟷ North Hub<br>— <strong>LRT / MRT</strong> — LoL Central ⟷ East District<br>— <strong>HSB · High-Speed Boat Link</strong> — The LoL ⟷ Harbour ⟷ Spawn<br><br>Network established 2023 · built by Paiz Construction.<br>${A('https://faizzzlol.github.io/paizcorp/tlrailways/','TL Railways Portal →')}`,
    },

    { id:'citizenship_process', cat:'gov',
      kw:['citizenship steps','cara mohon kewarganegaraan','process citizenship','application steps','how to apply step by step','syarat dan langkah'],
      fup:['Citizenship','National ID System','Legal archive'],
      r:(bm)=>bm
        ?`<strong>Langkah Permohonan Kewarganegaraan</strong> 📝<br><br>1️⃣ <strong>Semak syarat</strong> — 16 tahun+, pemain Skyxion aktif, tiada rekod buruk.<br>2️⃣ <strong>Isi borang</strong> — <a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/">Portal Kewarganegaraan</a><br>3️⃣ <strong>Serahkan</strong> — Black House akan semak dalam masa 7–14 hari.<br>4️⃣ <strong>Terima ID</strong> — Jika diluluskan, The Black House terbitkan <strong>The LoL ID</strong> (format THELOL-YYYY-#####).<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/">Mohon Sekarang →</a>`
        :`<strong>Citizenship Application Steps</strong> 📝<br><br>1️⃣ <strong>Check requirements</strong> — 16+, active Skyxion player, clean record.<br>2️⃣ <strong>Fill out form</strong> — <a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/">Citizenship Portal</a><br>3️⃣ <strong>Submit</strong> — Black House reviews within 7–14 days.<br>4️⃣ <strong>Receive ID</strong> — If approved, The Black House issues a <strong>The LoL ID</strong> (format THELOL-YYYY-#####).<br><br><a href="https://thelegendoflegiona.github.io/gov/systems/citizenship/">Apply Now →</a>`,
    },

    { id:'tl_wallet', cat:'all',
      kw:['tl wallet','tl$ wallet','simpanan tl$','balance tl$','wallet','dompet','finance system','wallet thelol','my balance','baki'],
      fup:['TL Dollar','Paiz Shop','Citizen Registry'],
      r:(bm)=>bm
        ?`<strong>TL$ Wallet</strong> 💳<br><br>Status wallet TL$ setiap warganegara dipaparkan dalam rekod NIS mereka (Citizen Registry).<br><br>Kadar semasa: 1 SC = TL$1 · 1 KC = TL$10 (Akta Dolar The LoL 2026).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/id/registry','Semak di Citizen Registry →')} · ${A('https://thelegendoflegiona.github.io/gov/finance/','Penukar TL$ →')}`
        :`<strong>TL$ Wallet</strong> 💳<br><br>Each citizen's TL$ wallet status is shown on their NIS record in the Citizen Registry.<br><br>Current rates: 1 SC = TL$1 · 1 KC = TL$10 (The LoL Dollar Act 2026).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/id/registry','Check in the Citizen Registry →')} · ${A('https://thelegendoflegiona.github.io/gov/finance/','TL$ Converter →')}`,
    },

    { id:'fnsmp_rules', cat:'fnsmp',
      kw:['fn smp rules','peraturan fn smp','server rules fn','fn smp server rules','no griefing','no cheating','fn smp guidelines','allowed mods','mods allowed','optifine','sodium','iris','minimap','pvp rules','pvp fn smp','claim rules','claims','inactive claim','alt account','griefing'],
      fup:['FN Squad strikes & appeals','How to join FN SMP','FN SMP FAQ'],
      r:(bm)=>bm
        ?`<strong>Peraturan Server FN SMP</strong> ⚖️<br><br>🎯 <strong>Main adil</strong> — tiada hacked client, x-ray, fly, kill aura, autoclicker, macro. Tiada exploit, dupe, lag machine. Report bug kepada staff. Mod dibenarkan: OptiFine, Sodium, Iris, minimap tanpa radar entiti/gua.<br>🏠 <strong>Binaan & claim</strong> — tiada griefing atau curi dari chest/farm/base (walaupun tak berkunci). Bina sekurang-kurangnya <strong>100 blok</strong> dari base orang lain kecuali dapat izin. Jaga spawn bersih, tanam semula pokok.<br>⚔️ <strong>PvP</strong> — PvE secara default; PvP perlu persetujuan bersama atau arena. Tiada trap/spawn-kill.<br>👤 <strong>Akaun & chat</strong> — satu akaun utama; declare alt kepada staff. Staff tak akan minta password. Tiada iklan server lain.<br>💤 <strong>Tak aktif</strong> — 60 hari = ditanda tak aktif; claim boleh dilepaskan selepas 90 hari (amaran dulu dalam Discord). Nak rehat untuk exam? Minta staff simpan claim.<br>📋 <strong>Laporan</strong> — hantar bukti kepada staff secara peribadi; perlu sekurang-kurangnya 2 bukti untuk griefing/cheat. Rayuan ban dalam 14 hari.<br><br>${A(FN_ROOT+'/fn-smp/#rules','Peraturan penuh →')}`
        :`<strong>FN SMP Server Rules</strong> ⚖️<br><br>🎯 <strong>Fair play</strong> — no hacked clients, x-ray, fly, kill aura, autoclickers or advantage macros. No exploits, dupes or lag machines. Report bugs to staff. Allowed: OptiFine, Sodium, Iris, minimaps without entity/cave radar.<br>🏠 <strong>Builds & claims</strong> — no griefing or taking from chests, farms or bases (even unlocked ones). Build at least <strong>100 blocks</strong> from existing bases unless the owner agrees. Keep spawn clean, replant trees.<br>⚔️ <strong>PvP</strong> — PvE by default; PvP needs mutual consent or an arena. No trapping or spawn-killing.<br>👤 <strong>Accounts & chat</strong> — one main account; declare alts to staff. Staff never ask for your password. No advertising other servers.<br>💤 <strong>Inactivity</strong> — 60 days = marked inactive; claims may be released after 90 days (warning in Discord first). Going on an exam break? Ask staff to hold your claim.<br>📋 <strong>Reports</strong> — send evidence to staff privately; griefing/cheating needs at least 2 pieces of evidence. Ban appeals within 14 days.<br><br>${A(FN_ROOT+'/fn-smp/#rules','Full rules →')}`,
    },

    { id:'isc_clearance', cat:'gov',
      kw:['isc clearance','isc clearance levels','clearance levels','clearance level','tahap keselamatan isc','public confidential top secret','isc security tiers'],
      fup:['ISC','ISC portal','Government structure'],
      r:(bm)=>bm
        ?`<strong>Tahap Kelulusan ISC</strong> 🔐<br><br><span class="tag">PUBLIC</span> — Maklumat tersedia kepada semua (arkib awam, portal ketelusan).<br><span class="tag">CONFIDENTIAL</span> — Akses dengan kata laluan. Portal Intel menggunakan <code>LEGIONA2026</code>.<br><span class="tag red">TOP SECRET</span> — Hanya kakitangan ISC yang diberi kuasa. Rekod operasi lapangan, identiti ejen, misi aktif.<br><br><a href="https://thelegendoflegiona.github.io/isc/">ISC Portal →</a>`
        :`<strong>ISC Clearance Levels</strong> 🔐<br><br><span class="tag">PUBLIC</span> — Information available to everyone (public archives, transparency portal).<br><span class="tag">CONFIDENTIAL</span> — Password‑protected access. Intel Portal uses <code>LEGIONA2026</code>.<br><span class="tag red">TOP SECRET</span> — Authorized ISC personnel only. Field operation records, agent identities, active missions.<br><br><a href="https://thelegendoflegiona.github.io/isc/">ISC Portal →</a>`,
    },

    { id:'unemployment_era', cat:'history',
      kw:['unemployment era','era pengangguran','post spm','jan 20 2026','spm results 2026','dyno buy minecraft mar 5'],
      fup:['History','Founders','Skyxion'],
      r:(bm)=>bm
        ?`<strong>Unemployment Era (Era Pengangguran)</strong> 📆<br><br>Bermula <strong>20 Januari 2026</strong> — sehari selepas keputusan SPM diumumkan. Ramai pemain The LoL, termasuk Faiz4224 dan Dyno, mengambil cuti panjang selepas SPM.<br><br><strong>5 Mac 2026</strong> — Dyno membeli semula Minecraft Java + Bedrock (RM50) selepas lama tidak bermain.<br><br>Era ini berakhir apabila perbincangan tentang <strong>Altaër Era</strong> bermula pada April 2026. Kembalinya The LoL ke Skyxion sedang dirancang.`
        :`<strong>Unemployment Era</strong> 📆<br><br>Began <strong>January 20, 2026</strong> — the day after SPM results were released. Many The LoL players, including Faiz4224 and Dyno, took an extended break after SPM.<br><br><strong>March 5, 2026</strong> — Dyno re-purchased Minecraft Java + Bedrock (RM50) after not playing for a long time.<br><br>This era ended when discussions about the <strong>Altaër Era</strong> began in April 2026. The LoL's return to Skyxion is now being planned.`,
    },

    { id:'sus_name_origin', cat:'history',
      kw:['sus name origin','asal usul nama sus','the sus indonesian','why called the sus','inspirasi nama sus'],
      fup:['History','The Sus Era','Founders'],
      r:(bm)=>bm
        ?`<strong>Asal Usul Nama "The Sus"</strong> 🎭<br><br>Nama <strong>"The Sus"</strong> diilhamkan daripada siri roleplay Minecraft Indonesia yang popular. Bukan singkatan kepada "suspicious" atau perkataan negatif.<br><br>Pada 21 Februari 2023, Imii Kun mencadangkan nama baru: <strong>"The Legend of Legiona"</strong> — dan nama itu kekal sehingga kini.<br><br>Warisan The Sus masih dikenang sebagai permulaan segala-galanya.`
        :`<strong>Origin of the Name "The Sus"</strong> 🎭<br><br>The name <strong>"The Sus"</strong> was inspired by a popular Indonesian Minecraft roleplay series. It is not an abbreviation for "suspicious" or any negative term.<br><br>On February 21, 2023, Imii Kun proposed a new name: <strong>"The Legend of Legiona"</strong> — and that name has remained ever since.<br><br>The legacy of The Sus is still remembered as the beginning of everything.`,
    },

    // ========== v6.0 ENTRIES ==========

    { id:'fnsquad_team', cat:'fn',
      kw:['fn squad team','fn squad leaders','fn squad members','fn squad owner','fn squad founder','who founded fn squad','siapa pengasas fn','pengasas fn squad','ahli fn squad','siapa ketua fn','fn leaders','the four','four leaders','empat pemimpin','prometheus','hera','daredevil','harkesh','asyraf','firas','fn ceo','creative director fn','who runs fn squad','siapa owner fn'],
      fup:['FN Squad history','Contact FN Squad','What is FN Squad?'],
      r:(bm)=>bm
        ?`<strong>Pasukan FN Squad</strong> 👥 — empat pemimpin<br><br><strong>Faiz</strong> · <em>Ares / Tron:Ares</em> — Founder, Owner & CEO. Pandu hala tuju, identiti & projek komuniti. Juga dikenali dalam game sebagai <strong>Faiz4224</strong>, Presiden Pertama The LoL & Pengerusi Paiz™ Corp.<br><strong>Harkesh</strong> · <em>Prometheus</em> — Co-Owner, Co-Founder & Creative Director. Ketuai identiti visual & hala tuju kreatif (dia yang lulus aset jenama).<br><strong>Asyraf</strong> · <em>Hera</em> — Finance & Marketing. Kewangan, pemasaran & pertanyaan kerjasama.<br><strong>Firas</strong> · <em>Daredevil</em> — Producer / Director. Produksi, jadual & aliran kerja kreatif.<br><br><small>Gelaran ni peranan dalaman komuniti, bukan syarikat berdaftar.</small><br>${A(FN_ROOT+'/about/','Kenali squad →')}`
        :`<strong>The FN Squad Team</strong> 👥 — four leaders<br><br><strong>Faiz</strong> · <em>Ares / Tron:Ares</em> — Founder, Owner & CEO. Guides the squad's direction, identity and community projects. Also known in-game as <strong>Faiz4224</strong>, First President of The LoL and Chairman of Paiz™ Corp.<br><strong>Harkesh</strong> · <em>Prometheus</em> — Co-Owner, Co-Founder & Creative Director. Leads the visual identity and creative direction (signs off brand assets).<br><strong>Asyraf</strong> · <em>Hera</em> — Finance & Marketing. Coordinates finance, marketing and partnership enquiries.<br><strong>Firas</strong> · <em>Daredevil</em> — Producer / Director. Organises productions, scheduling and creative workflows.<br><br><small>These titles are internal community roles, not evidence of a registered company.</small><br>${A(FN_ROOT+'/about/','Meet the squad →')}`,
    },

    { id:'fnsquad_history', cat:'fn',
      kw:['fn squad history','sejarah fn squad','fn history','fn squad timeline','fn squad origin','asal usul fn','fn original era','original era','fn archive','fn squad archive','fn original era archive','old fn website','laman lama fn','fn v2','v2 website','fn squad website history','when was fn squad founded','bila fn squad','fn rebrand','why fn squad name','kenapa nama fn squad'],
      fup:['FN Squad team','FN Squad community links','FN Wrapped'],
      r:(bm)=>bm
        ?`<strong>Sejarah FN Squad (ikut laman web)</strong> 📜<br><br><span class="tag">ERA ASAL</span> <strong>Laman gaming</strong> — repo arkib bermula <strong>Sept 2024</strong>. Snapshot April 2026: layout gaming gelap, jenama FN beranimasi, laman server Minecraft (FN SMP V1.3.3) & borang maklum balas. Kini arkib sejarah — ada perkataan lama yang mungkin menyinggung, disimpan untuk konteks sahaja.<br><br><span class="tag">LAMAN SEBELUM</span> <strong>Hab komuniti</strong> — bermula <strong>Okt 2026</strong>: FreakyNews, FN SMP & pautan komuniti di bawah nama <strong>FN Squad</strong>, identiti FN monokrom, mod terang/gelap.<br><br><span class="tag new">V2 · SEKARANG</span> <strong>Laman rasmi tunggal</strong> — keempat-empat pemimpin setuju pada <strong>17 Nov 2026</strong>. Header Liquid Glass, carian FreakyNews, direktori sosial. <strong>Dis 2026:</strong> FN Wrapped 2025–26 & Squad updates.<br><br>${A(FN_ROOT+'/about/#origins','Sejarah laman →')} · ${A(FN_ARCHIVE+'/','Arkib era asal')}`
        :`<strong>FN Squad History (through its websites)</strong> 📜<br><br><span class="tag">ORIGINAL ERA</span> <strong>A gaming homepage</strong> — the archive repo's first commit is from <strong>Sept 2024</strong>. Its April 2026 snapshot has the dark gaming layout, animated FN branding, Minecraft server pages (FN SMP V1.3.3) and a feedback page. Now a historical archive — some old wording may be offensive and is kept for context only.<br><br><span class="tag">PREVIOUS SITE</span> <strong>A community hub</strong> — started <strong>Oct 2026</strong>: FreakyNews, FN SMP and community links under the <strong>FN Squad</strong> name, monochrome FN identity, light/dark modes.<br><br><span class="tag new">V2 · CURRENT</span> <strong>The sole official website</strong> — all four leaders agreed on <strong>17 Nov 2026</strong>. Liquid Glass header, FreakyNews search & filters, social directory. <strong>Dec 2026:</strong> FN Wrapped 2025–26 and Squad updates.<br><br>${A(FN_ROOT+'/about/#origins','Website history →')} · ${A(FN_ARCHIVE+'/','Original-era archive')}`,
    },

    { id:'fnsquad_links', cat:'fn',
      kw:['fn squad links','fn squad community links','fn links','freakyhomie link','freakyhomie group','freakyhomie whatsapp','fn community links','fn squad community','komuniti fn squad','freakyhomie','freaky homie','fn whatsapp','whatsapp fn','fn whatsapp group','fn discord','discord fn','fn squad discord','join fn squad','how to join fn squad','cara join fn squad','masuk fn squad','fn squad updates channel','fn updates','official links fn','fn squad whatsapp channel'],
      fup:['FN Squad socials','FN Squad house rules','FN SMP','WhatsApp channel Belarus'],
      r:(bm)=>bm
        ?`<strong>Pautan Rasmi FN Squad</strong> 💬<br><em>Group untuk berbual. Channel untuk ikut update.</em><br><br>💚 ${A(FN_WA.main,'FreakyHomie')} — group WhatsApp utama<br>🎮 ${A(FN_DISCORD,'FN Squad Discord')} — chat, moderasi & permohonan FN SMP<br>📰 ${A(FN_WA.news,'FreakyNews')} — channel WhatsApp berita & budaya<br>📣 ${A(FN_WA.updates,'FN Squad Updates')} — channel WhatsApp pengumuman<br>⛏ ${A(FN_WA.smp,'FN SMP')} — group WhatsApp Minecraft<br><br><small>Dalam group WhatsApp, ahli lain boleh nampak nombor telefon kau. Disyorkan umur 16+ untuk group WhatsApp.</small><br>${A(FN_ROOT+'/community/#official-links','Direktori penuh →')}`
        :`<strong>FN Squad Official Links</strong> 💬<br><em>Groups are for conversation. Channels are for following updates.</em><br><br>💚 ${A(FN_WA.main,'FreakyHomie')} — the main WhatsApp group<br>🎮 ${A(FN_DISCORD,'FN Squad Discord')} — chat, moderation & FN SMP applications<br>📰 ${A(FN_WA.news,'FreakyNews')} — WhatsApp channel for news & culture<br>📣 ${A(FN_WA.updates,'FN Squad Updates')} — WhatsApp channel for announcements<br>⛏ ${A(FN_WA.smp,'FN SMP')} — Minecraft WhatsApp group<br><br><small>In WhatsApp groups, other members can see your phone number. 16+ is recommended for the WhatsApp groups.</small><br>${A(FN_ROOT+'/community/#official-links','Full directory →')}`,
    },

    { id:'fnsquad_socials', cat:'fn',
      kw:['fn squad socials','fn socials','fn squad instagram','fn instagram','fn tiktok','fn squad tiktok','fn youtube','fn squad youtube','fn twitter','fn x','fn facebook','fn threads','fn spotify','fn github','fn squad social media','media sosial fn','follow fn squad','ikut fn squad'],
      fup:['FN Squad community links','FreakyNews','Contact FN Squad'],
      r:(bm)=>bm
        ?`<strong>FN Squad di Media Sosial</strong> 📱<br><br>${A('https://www.instagram.com/fnsquad.official/','Instagram @fnsquad.official')}<br>${A('https://www.tiktok.com/@fnsquadofficial','TikTok @fnsquadofficial')}<br>${A('https://www.youtube.com/@fnsquadofficial','YouTube @fnsquadofficial')}<br>${A('https://x.com/fnsquadofficial','X @fnsquadofficial')}<br>${A('https://www.threads.com/@fnsquad.official','Threads @fnsquad.official')}<br>${A('https://www.facebook.com/profile.php?id=61595614705712','Facebook')}<br>${A('https://open.spotify.com/user/31y4tkk2yk4c2oseu5yisollgr6u','Spotify')}<br>${A('https://github.com/fnsquadofficial','GitHub fnsquadofficial')}`
        :`<strong>FN Squad on Social Media</strong> 📱<br><br>${A('https://www.instagram.com/fnsquad.official/','Instagram @fnsquad.official')}<br>${A('https://www.tiktok.com/@fnsquadofficial','TikTok @fnsquadofficial')}<br>${A('https://www.youtube.com/@fnsquadofficial','YouTube @fnsquadofficial')}<br>${A('https://x.com/fnsquadofficial','X @fnsquadofficial')}<br>${A('https://www.threads.com/@fnsquad.official','Threads @fnsquad.official')}<br>${A('https://www.facebook.com/profile.php?id=61595614705712','Facebook')}<br>${A('https://open.spotify.com/user/31y4tkk2yk4c2oseu5yisollgr6u','Spotify')}<br>${A('https://github.com/fnsquadofficial','GitHub fnsquadofficial')}`,
    },

    { id:'fnsquad_rules', cat:'fn',
      kw:['fn squad rules','fn squad house rules','house rules','peraturan fn squad','peraturan komuniti fn','fn rules','community rules','fn group rules','peraturan group','rules whatsapp fn','discord rules fn','banter','doxxing','no spam'],
      fup:['FN Squad strikes & appeals','Age and safety','Report an issue'],
      r:(bm)=>bm
        ?`<strong>Peraturan Rumah FN Squad</strong> 📜<br>Terpakai di WhatsApp, Discord, FN SMP & komen Instagram/TikTok. BM, English & Manglish semua dialu-alukan — peraturan dinilai ikut maksud, bukan perkataan. Staff ikut standard lebih tinggi.<br><br>1. Hormati ahli lain — tiada gangguan, kebencian, buli, ugutan, pile-on, doxxing; tiada serangan pada kaum, agama atau diraja, walaupun gurauan.<br>2. Banter mesti sama-sama suka. Orang kata stop, stop.<br>3. Tiada kandungan seksual, gore/shock, atau yang galakkan cederakan diri, keganasan atau aktiviti haram.<br>4. Tiada judi, pinjaman, servis dewasa, skim pelaburan, link scam/phishing atau giveaway palsu.<br>5. Jaga maklumat peribadi — jangan kongsi nombor, alamat, IC, gambar atau screenshot chat tanpa izin.<br>6. Jangan sebar khabar angin tak sahih (jenayah, bencana, kesihatan, politik).<br>7. Tiada spam, chain message, flooding; minta izin admin sebelum iklan.<br>8. Tiada cheat, hacked client, jual-beli akaun, menyamar, atau alt untuk elak hukuman.<br>9. Ikut topik & guna group/channel yang betul.<br><br>${A(FN_ROOT+'/community/#rules','Peraturan penuh →')}`
        :`<strong>FN Squad House Rules</strong> 📜<br>Apply on WhatsApp, Discord, FN SMP and Instagram/TikTok comments. English, Bahasa Melayu and Manglish are all welcome — rules are applied by meaning, not wording. Staff follow them to a higher standard.<br><br>1. Respect other members — no harassment, hate, bullying, threats, pile-ons or doxxing; no attacks on race, religion or royalty, even as a joke.<br>2. Keep banter mutual. If someone says stop, stop.<br>3. No sexual content, gore/shock content, or anything promoting self-harm, violence or illegal activity.<br>4. No gambling, loans, adult services, investment schemes, scam/phishing links or fake giveaways.<br>5. Keep private info out — no phone numbers, addresses, IC numbers, photos or chat screenshots without consent.<br>6. Don't spread unverified rumours (crime, disasters, health, politics).<br>7. No spam, chain messages or flooding; ask an admin before ads or self-promo.<br>8. No cheating tools, hacked clients, account trading, impersonation, or alts to dodge punishment.<br>9. Stay on topic and use the right group or channel.<br><br>${A(FN_ROOT+'/community/#rules','Full rules →')}`,
    },

    { id:'fnsquad_strikes', cat:'fn',
      kw:['fn squad strikes','strikes and appeals','strike system','three strike','3 strike','moderation fn','fn moderation','appeal','appeal ban','rayuan','rayuan ban','banned fn','kena ban','mute','suspension','fn squad punishment','hukuman fn'],
      fup:['FN Squad house rules','Report an issue','Contact FN Squad'],
      r:(bm)=>bm
        ?`<strong>Moderasi & Rayuan FN Squad</strong> ⚖️<br><br>Kesilapan kecil pertama mungkin dapat peringatan mesra. Lepas tu, sistem <strong>tiga strike</strong>:<br><span class="tag gold">STRIKE 1</span> amaran bertulis, mute 24–72 jam jika perlu<br><span class="tag" style="border-color:rgba(251,146,60,.3);color:#fb923c">STRIKE 2</span> gantung 3–14 hari atau hilang keistimewaan (cth. akses FN SMP) — admin lulus<br><span class="tag red">STRIKE 3</span> buang kekal, mungkin semua platform FN Squad — dua admin lulus<br><br>⛔ <strong>Terus ban:</strong> ucapan kebencian, ugutan, doxxing, gangguan bersasar, apa-apa seksual melibatkan bawah umur, scam, hacking, griefing besar-besaran, elak ban.<br>⏳ Strike 1 & 2 luput selepas 90 hari tanpa kesalahan baru.<br>📨 <strong>Rayuan:</strong> dalam 14 hari dengan nombor kes. Admin lain semak dalam 7 hari; keputusan muktamad.<br><br>${A(FN_ROOT+'/community/#consequences','Polisi moderasi →')}`
        :`<strong>FN Squad Moderation & Appeals</strong> ⚖️<br><br>Small first mistakes may get a friendly reminder. After that, a <strong>three-strike</strong> system:<br><span class="tag gold">STRIKE 1</span> written warning, mute of 24–72 hours where needed<br><span class="tag" style="border-color:rgba(251,146,60,.3);color:#fb923c">STRIKE 2</span> 3–14 day suspension or loss of privileges (e.g. FN SMP access) — an admin approves<br><span class="tag red">STRIKE 3</span> permanent removal, possibly from every FN Squad platform — two admins approve<br><br>⛔ <strong>Straight to a ban:</strong> hate speech, threats, doxxing, targeted harassment, anything sexual involving minors, scams, hacking, large-scale griefing, ban evasion.<br>⏳ Strikes 1 & 2 expire after 90 days without further violations.<br>📨 <strong>Appeals:</strong> within 14 days with your case number. A different admin reviews it within 7 days; that decision is final.<br><br>${A(FN_ROOT+'/community/#consequences','Moderation policy →')}`,
    },

    { id:'fnsquad_safety', cat:'fn',
      kw:['age and safety','fn squad age','minimum age','umur minimum','age limit fn','under 18','bawah umur','safety fn','keselamatan fn','get support','need help now','emergency','kecemasan','befrienders','talian kasih','999','mental health','sad','depressed','stress','sedih','tertekan'],
      fup:['Report an issue','FN Squad house rules','Contact FN Squad'],
      r:(bm)=>bm
        ?`<strong>Umur & Keselamatan</strong> 🛡️<br><br>· Umur minimum Discord: 13 di kebanyakan negara. Group WhatsApp FN Squad disyorkan 16+.<br>· Ahli bawah 18 dapat perlindungan lebih ketat — orang dewasa hanya mesej mereka secara peribadi atas urusan komuniti; staff tak akan minta butiran peribadi atau gambar budak bawah umur.<br>· Jangan kongsi butiran peribadi secara terbuka, dan jangan jumpa orang dari komuniti seorang diri.<br><br><strong>Perlukan bantuan sekarang?</strong><br>🚨 Kecemasan: <strong>999</strong><br>💚 <strong>Befrienders KL</strong> — sokongan emosi percuma & sulit 24 jam: <a href="tel:+60376272929">03-7627 2929</a><br>🧡 <strong>Talian Kasih</strong> — penderaan, pengabaian, gangguan: <a href="tel:15999">15999</a> / WhatsApp 019-261 5999<br>Kau juga boleh bagitahu admin secara peribadi bila-bila masa. Kau tak keseorangan. 💛`
        :`<strong>Age & Safety</strong> 🛡️<br><br>· Discord's minimum age is 13 in most countries. 16+ is recommended for FN Squad's WhatsApp groups.<br>· Members under 18 get stricter protection — adults only message them privately for community reasons, and staff never ask a minor for personal details or photos.<br>· Never share personal details publicly, and never meet someone from the community alone.<br><br><strong>Need help right now?</strong><br>🚨 Emergency: <strong>999</strong><br>💚 <strong>Befrienders KL</strong> — free, confidential emotional support, 24 hours: <a href="tel:+60376272929">03-7627 2929</a><br>🧡 <strong>Talian Kasih</strong> — abuse, neglect or harassment: <a href="tel:15999">15999</a> / WhatsApp 019-261 5999<br>You can also tell an admin privately at any time. You're not alone. 💛`,
    },

    { id:'freakynews', cat:'fn',
      kw:['freakynews','freaky news','fn news','berita fn','freakynews labels','confirmed reported','news labels','label berita','send a tip','hantar tip','news tip','correction','pembetulan','editorial standards','freakynews channel','latest news fn','what is freakynews','apa tu freakynews'],
      fup:['FreakyNews latest stories','Contact FN Squad','FN Squad community links'],
      r:(bm)=>bm
        ?`<strong>FreakyNews</strong> 📰 — suapan berita kurasi komuniti FN Squad: <strong>gaming, tech, Malaysia, hiburan & sukan</strong>.<br><br>Setiap cerita diringkaskan dalam ayat sendiri, ada pautan ke sumber asal & satu label:<br><span class="tag new">Confirmed</span> sumber rasmi / syarikat terlibat yang kata<br><span class="tag blue">Reported</span> media bereputasi lapor, belum disahkan sendiri<br><span class="tag gold">Rumour</span> belum sahih, ditanda jelas<br><span class="tag">Opinion</span> pandangan, bukan laporan<br><br>💡 <strong>Tip?</strong> Hantar link/screenshot, bila berlaku, dan nak credit atau tak (boleh anonim).<br>✏️ <strong>Pembetulan?</strong> Editor balas dalam 24 jam.<br><br>${A(FN_ROOT+'/freakynews/','Baca FreakyNews →')} · ${A(FN_WA.news,'Ikut di WhatsApp →')}`
        :`<strong>FreakyNews</strong> 📰 — FN Squad's community-curated feed on <strong>gaming, tech, Malaysia, entertainment & sports</strong>.<br><br>Every story is summarised in FN's own words, links to its source and carries one label:<br><span class="tag new">Confirmed</span> an official source or the company involved said it<br><span class="tag blue">Reported</span> a reputable outlet reports it; not independently confirmed<br><span class="tag gold">Rumour</span> unverified and clearly marked<br><span class="tag">Opinion</span> a view, not a report<br><br>💡 <strong>Got a tip?</strong> Send the link/screenshot, when it happened, and whether you want credit (anonymous is fine).<br>✏️ <strong>Spotted a mistake?</strong> Editors reply to corrections within 24 hours.<br><br>${A(FN_ROOT+'/freakynews/','Read FreakyNews →')} · ${A(FN_WA.news,'Follow on WhatsApp →')}`,
    },

    { id:'freakynews_latest', cat:'fn',
      kw:['freakynews latest','freakynews latest stories','latest freakynews','berita terkini fn','fn latest news','news december 2026','december 2026 news','berita terbaru','latest news','top stories'],
      fup:['FreakyNews','FN Squad updates','FN Wrapped'],
      r:(bm)=>bm
        ?`<strong>FreakyNews — cerita terkini</strong> 📰 <small>(kurasi terakhir 7 Dis 2026)</small><br><br>🎬 Avengers: Doomsday tayang di Malaysia <strong>17 Dis</strong> (TGV, rating 13, 150 min) · <span class="tag new">Confirmed</span><br>🏎️ Verstappen menang Abu Dhabi; <strong>Antonelli juara F1 2026</strong> (442 mata) · <span class="tag blue">Reported</span><br>🌳 Laluan kanopi 626m KL dibuka percuma, 7am–8pm · <span class="tag blue">Reported</span><br>🤝 Pelan akhir JS-SEZ Malaysia–Singapura dipersetujui, pelancaran awal 2027 · <span class="tag blue">Reported</span><br>📝 PM janji tindakan tegas isu kertas SPM bocor · <span class="tag blue">Reported</span><br>🧊 Minecraft <strong>Deep Freeze</strong> drop — 8 Dis · <span class="tag new">Confirmed</span><br>🎧 Spotify Wrapped 2026 keluar · <span class="tag new">Confirmed</span><br>🎮 GTA VI keluar 19 Nov, rekod hari pertama (anggaran Take-Two) · <span class="tag new">Confirmed</span><br><br>Setiap cerita ada pautan sumber asal: ${A(FN_ROOT+'/freakynews/','FreakyNews →')}`
        :`<strong>FreakyNews — latest stories</strong> 📰 <small>(last curated 7 Dec 2026)</small><br><br>🎬 Avengers: Doomsday opens in Malaysia on <strong>17 Dec</strong> (TGV, rated 13, 150 min) · <span class="tag new">Confirmed</span><br>🏎️ Verstappen wins Abu Dhabi; <strong>Antonelli is 2026 F1 champion</strong> (442 pts) · <span class="tag blue">Reported</span><br>🌳 KL's 626 m canopy walkway opens free, 7am–8pm · <span class="tag blue">Reported</span><br>🤝 Malaysia & Singapore agree the final JS-SEZ plan, launch early 2027 · <span class="tag blue">Reported</span><br>📝 PM promises firm action over leaked SPM papers · <span class="tag blue">Reported</span><br>🧊 Minecraft's <strong>Deep Freeze</strong> drop — 8 Dec · <span class="tag new">Confirmed</span><br>🎧 Spotify Wrapped 2026 is out · <span class="tag new">Confirmed</span><br>🎮 GTA VI launched 19 Nov with a record first day (Take-Two's estimate) · <span class="tag new">Confirmed</span><br><br>Each story links to its original source: ${A(FN_ROOT+'/freakynews/','FreakyNews →')}`,
    },

    { id:'fnsquad_updates', cat:'fn',
      kw:['fn squad updates','squad updates','fn updates','fn news update','what is new fn','apa baru fn','fn logo','doomsday logo','doomsday edition','vice logo','vice city logo','gta logo fn','fn special logo','logo fn squad','fn brand','fn colours','fn colors','fn brand colors'],
      fup:['FN Wrapped','FreakyNews','FN Squad socials'],
      r:(bm)=>bm
        ?`<strong>Squad Updates</strong> 📣<br><br><strong>7 Dis 2026</strong> — 🎁 <strong>FN Wrapped 2025–26</strong> dah live: bulan paling aktif, puncak tengah malam, anugerah & soundtrack. ${A(FN_ROOT+'/wrapped/','Buka →')}<br><strong>5 Dis 2026</strong> — 🟩 <strong>Logo edisi Doomsday</strong>: teaser pertama rupa FN bertema Doomsday (FN putih atas kaca berwarna hijau gelap), sempena Avengers: Doomsday di pawagam Malaysia.<br><strong>18 Nov 2026</strong> — 🌅 <strong>Logo edisi Vice-city sunset</strong>: tanda FN atas skyline neon matahari terbenam, sempena minggu pelancaran GTA VI.<br><br><strong>Jenama:</strong> FN Squad = FN kelabu cerah <code>#d9d9d9</code> atas hitam; FN SMP = grafit <code>#313131</code> atas <code>#f2f2f2</code>.<br>${A(FN_WA.updates,'Ikut FN Squad Updates →')}`
        :`<strong>Squad Updates</strong> 📣<br><br><strong>7 Dec 2026</strong> — 🎁 <strong>FN Wrapped 2025–26</strong> is live: the biggest months, late-night peaks, awards and a soundtrack. ${A(FN_ROOT+'/wrapped/','Open →')}<br><strong>5 Dec 2026</strong> — 🟩 <strong>Doomsday edition logo</strong>: the first teaser for a Doomsday-themed FN look (white FN over dark green stained glass), ahead of Avengers: Doomsday in Malaysian cinemas.<br><strong>18 Nov 2026</strong> — 🌅 <strong>Vice-city sunset edition logo</strong>: the FN mark over a neon sunset skyline, for GTA VI launch week.<br><br><strong>Brand:</strong> FN Squad = light grey <code>#d9d9d9</code> FN on black; FN SMP = graphite <code>#313131</code> on <code>#f2f2f2</code>.<br>${A(FN_WA.updates,'Follow FN Squad Updates →')}`,
    },

    { id:'fn_wrapped', cat:'fn',
      kw:['fn wrapped','wrapped','fn wrapped 2025','fn wrapped 2026','wrapped 2025-26','squad wrapped','group chat stats','statistik group','fn year in review'],
      fup:['FN Squad updates','FreakyNews','FN Squad privacy'],
      r:(bm)=>bm
        ?`<strong>FN Wrapped 2025–26</strong> 🎁<br><br>Imbas kembali setahun squad dalam group chat — statistik, anugerah & soundtrack. Tekan Start dan swipe.<br><br>🔊 Preview muzik (dari Apple) dimuatkan <em>hanya</em> bila kau mula dengan Sound on.<br>🔒 Halaman ni sengaja tak diindeks enjin carian sebab ia letak nama ahli sebelah stat chat. Ahli boleh minta dibuang — lihat notis privasi.<br><br>${A(FN_ROOT+'/wrapped/','Buka FN Wrapped →')}`
        :`<strong>FN Wrapped 2025–26</strong> 🎁<br><br>A look back at the squad's year in the group chats — stats, awards and a soundtrack. Press Start and swipe through.<br><br>🔊 Music previews (from Apple) load <em>only</em> after you start it with Sound on.<br>🔒 The page is deliberately kept out of search engines because it names members next to their chat stats. Members can ask to be removed — see the privacy notice.<br><br>${A(FN_ROOT+'/wrapped/','Open FN Wrapped →')}`,
    },

    { id:'fnsquad_contact', cat:'fn',
      kw:['contact fn squad','hubungi fn squad','fn email','fn squad email','email fn','fnsquadofficial gmail','collab fn','collaboration fn','kerjasama fn','partnership fn','fn sponsor','fn enquiry','privacy request fn','delete my data fn','padam data fn','fn feedback','feedback fn'],
      fup:['FreakyNews','FN Squad privacy','Report an issue'],
      r:(bm)=>bm
        ?`<strong>Hubungi FN Squad</strong> ✉️<br><br>Emel rasmi: <a href="mailto:${FN_EMAIL}">${FN_EMAIL}</a><br><br>Pilih topik (laman contact buka draf emel dengan subjek):<br>· Pertanyaan am<br>· Kerjasama & partnership (urusan Asyraf/Hera)<br>· Tip FreakyNews (boleh anonim)<br>· Editorial & hak cipta — balas dalam 24 jam<br>· Privasi & data peribadi — akses, pembetulan, padam<br><br>Untuk laporan keselamatan/buli, mesej admin secara peribadi dalam Discord.<br>${A(FN_ROOT+'/contact/','Laman Contact →')}`
        :`<strong>Contact FN Squad</strong> ✉️<br><br>Official email: <a href="mailto:${FN_EMAIL}">${FN_EMAIL}</a><br><br>Pick a topic (the contact page opens an email draft with a subject line):<br>· General enquiries<br>· Collaborations & partnerships (handled by Asyraf/Hera)<br>· FreakyNews tips (you can stay anonymous)<br>· Editorial & copyright — replies within 24 hours<br>· Privacy & personal data — access, correction, deletion<br><br>For safety or bullying reports, message an admin privately on Discord.<br>${A(FN_ROOT+'/contact/','Contact page →')}`,
    },

    { id:'fnsquad_privacy', cat:'fn',
      kw:['fn squad privacy','fn privacy','privasi fn','fn transparency','transparency statement','fn squad policies','fn terms','fn legal','fn data','pdpa fn','is fn squad a company','fn squad registered','iso fn'],
      fup:['Contact FN Squad','WhatsApp channel Belarus','FN Wrapped'],
      r:(bm)=>bm
        ?`<strong>Privasi & Ketelusan FN Squad</strong> 🔐<br><br>FN Squad berpangkalan di Malaysia. Pendekatan privasi berpandukan undang-undang Malaysia (PDPA) & amalan baik antarabangsa. <strong>Tiada pengiktirafan pengawal selia atau pensijilan ISO dituntut.</strong><br><br>· Laman web statik — tak muat apa-apa dari laman lain (CSP ketat), tiada webhook/token dalam kod.<br>· Gelaran pemimpin ialah peranan komuniti dalaman, bukan bukti syarikat berdaftar.<br>· Minta akses/pembetulan/padam data melalui emel rasmi.<br><br>${A(FN_ROOT+'/privacy/','Notis privasi →')} · ${A(FN_ROOT+'/legal/','Polisi & notis →')}`
        :`<strong>FN Squad Privacy & Transparency</strong> 🔐<br><br>FN Squad is based in Malaysia. Its privacy approach is informed by Malaysian law (PDPA) and international good practice. <strong>No regulatory endorsement or ISO certification is claimed.</strong><br><br>· The website is static and loads nothing from other sites (strict CSP); no webhooks or tokens in the code.<br>· Leadership titles are internal community roles, not evidence of incorporation.<br>· Request access, correction or deletion of your data via the official email.<br><br>${A(FN_ROOT+'/privacy/','Privacy notice →')} · ${A(FN_ROOT+'/legal/','Policies & notices →')}`,
    },

    { id:'fn_channel_belarus', cat:'fn',
      kw:['whatsapp channel belarus','belarus','channel tak boleh buka','cant open fn channel','cannot open whatsapp channel','fn channel closed','channel ditutup','copyright claim fn','+375'],
      fup:['FN Squad community links','FN Squad privacy'],
      r:(bm)=>bm
        ?`<strong>Notis Channel WhatsApp</strong> ⚠️<br><br>Sejak <strong>18 Okt 2026</strong>, WhatsApp tutup channel FN Squad di <strong>Belarus</strong> selepas tuntutan hak cipta. Nombor Belarus (+375) tak boleh nampak atau ikut channel tu. Tempat lain berfungsi seperti biasa; akaun & post sedia ada tak terjejas. Puncanya tuntutan hak cipta — <em>bukan</em> isu keselamatan atau tingkah laku. FN Squad sedang semak post lama dan ganti apa-apa yang mereka tiada hak.<br><br>Di luar Belarus tapi masih tak boleh buka? Update WhatsApp dan cuba link sekali lagi.<br>${A(FN_ROOT+'/legal/#notices','Baca notis →')}`
        :`<strong>WhatsApp Channel Notice</strong> ⚠️<br><br>Since <strong>18 Oct 2026</strong>, WhatsApp has closed the FN Squad channel in <strong>Belarus</strong> after a copyright claim. Belarus (+375) numbers can't see or follow it. Everywhere else it works as normal; the account and existing posts are unaffected. The cause is a copyright claim — <em>not</em> a safety or behaviour issue. FN Squad is reviewing older posts and replacing anything it doesn't have the rights to.<br><br>Outside Belarus and still can't open it? Update WhatsApp and try the link again.<br>${A(FN_ROOT+'/legal/#notices','Read the notice →')}`,
    },

    { id:'fnsmp_faq', cat:'fnsmp',
      kw:['fn smp faq','do i need mods','need mods fn smp','perlu mod','fn smp modpack','fn smp donation','donate fn smp','derma fn smp','supporter perks','fn smp free','percuma fn smp'],
      fup:['How to join FN SMP','FN SMP rules','FN Squad Discord'],
      r:(bm)=>bm
        ?`<strong>Soalan Lazim FN SMP</strong> ❓<br><br><strong>Perlu mod?</strong> Sahkan mod server & modpack (jika ada) dengan team dalam Discord.<br><strong>Pay-to-win?</strong> Tidak. Main tak perlu derma, dan FN SMP tak pernah jual item, mata wang, claim atau pengecualian peraturan. Perk penyokong kosmetik sahaja.<br><strong>Mana alamat server?</strong> Tanya team dalam Discord selepas whitelist diluluskan.<br><br>${A(FN_ROOT+'/fn-smp/#faq','FAQ FN SMP →')}`
        :`<strong>FN SMP FAQ</strong> ❓<br><br><strong>Do I need mods?</strong> Confirm the server mode and any required modpack with the team in Discord.<br><strong>Is it pay-to-win?</strong> No. Playing doesn't need a donation, and FN SMP never sells items, currency, claims or rule exceptions. Supporter perks are cosmetic only.<br><strong>Where's the server address?</strong> Ask the team in Discord once your whitelist application is approved.<br><br>${A(FN_ROOT+'/fn-smp/#faq','FN SMP FAQ →')}`,
    },

    { id:'fnsmp_archive', cat:'fnsmp',
      kw:['fn smp archive','fn smp archive apr 2026','fn smp archive (apr 2026)','old fn smp','fn smp lama','fn smp v1.3.3','minekeep','freakynsmp','freakynsmp.minekeep.gg','fn smp old ip','fn smp 2025','enderman cloud','superheroes server','nhero','aternos'],
      fup:['FN SMP plugins (archive)','FN SMP changelog (archive)','How to join FN SMP'],
      r:(bm)=>bm
        ?`<strong>FN SMP — Rekod Arkib (Apr 2026)</strong> 🗄️<br><span class="tag gold">ARKIB · MUNGKIN DAH LAPUK</span><br><br>Snapshot laman era asal: server bersama <strong>FN × The Legend of Legiona</strong>.<br>— <strong>V1.3.3</strong> (Economy Update, 22 Apr 2026) · Paper · semi-vanilla survival · 10 slot<br>— Java & Bedrock crossplay (Geyser + Floodgate) · hosting MineKeep (Singapore, free tier)<br>— Java: <code>freakynsmp.minekeep.gg</code> · Bedrock: <code>freakynsmp.bedrock.minekeep.gg:19132</code><br>— Isu diketahui: Java cracked/TLauncher tak disokong · RAM rendah di free tier<br><br>Server lebih lama (2025): server Enderman Cloud (1.14–1.21.3, dah tutup) dan server Superheroes di Aternos (Java 1.7.10).<br><br>➡️ Untuk main sekarang, ikut proses V2: mohon whitelist dalam ${A(FN_DISCORD,'Discord')}.<br>${A(FN_ARCHIVE+'/minecraft/fnsmp','Laman arkib →')}`
        :`<strong>FN SMP — Archive Record (Apr 2026)</strong> 🗄️<br><span class="tag gold">ARCHIVE · MAY BE OUTDATED</span><br><br>Snapshot from the original-era site: a joint <strong>FN × The Legend of Legiona</strong> server.<br>— <strong>V1.3.3</strong> (Economy Update, 22 Apr 2026) · Paper · semi-vanilla survival · 10 slots<br>— Java & Bedrock crossplay (Geyser + Floodgate) · hosted on MineKeep (Singapore, free tier)<br>— Java: <code>freakynsmp.minekeep.gg</code> · Bedrock: <code>freakynsmp.bedrock.minekeep.gg:19132</code><br>— Known issues: no cracked Java/TLauncher · low RAM on the free tier<br><br>Older servers (2025): an Enderman Cloud server (1.14–1.21.3, now closed) and a Superheroes server on Aternos (Java 1.7.10).<br><br>➡️ To play today, follow the V2 process: apply for the whitelist in ${A(FN_DISCORD,'Discord')}.<br>${A(FN_ARCHIVE+'/minecraft/fnsmp','Archived page →')}`,
    },

    { id:'transport_ministry', cat:'gov',
      kw:['ministry of transport','kementerian pengangkutan','mot','dept-04','transport ministry','transport licence','lesen pengangkutan','operator licence','mot-tlr-001','transport policy','dasar pengangkutan'],
      fup:['TL Railways','TLSRL','Public Works Division'],
      r:(bm)=>bm
        ?`<strong>Ministry of Transport (MOT)</strong> 🚦 — DEPT-04<br><br>Badan kawal selia yang uruskan semua infrastruktur pengangkutan, operator berlesen & dasar rangkaian The LoL di Kawaiisho.<br><br><strong>Mandat:</strong> kawal selia · lesen operator · perancangan rangkaian · dasar pengangkutan · koordinasi (Paiz Construction, ISC, Pejabat Presiden) · akses rakyat<br><br><strong>Operator berlesen:</strong> TL Railways — <span class="tag">MOT-TLR-001</span> · AKTIF · 4 laluan. Slot lesen operator baru masih <strong>dibuka</strong>.<br><strong>Dokumen:</strong> MOT-POL-001 Mandat Pengangkutan Nasional · MOT-LIC-001 Lesen TL Railways · Endorsemen TLSRL (Fasa 1–3).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/transport/','Laman MOT →')}`
        :`<strong>Ministry of Transport (MOT)</strong> 🚦 — DEPT-04<br><br>The regulator for all of The LoL's transport infrastructure, licensed operators and network policy on Kawaiisho.<br><br><strong>Mandate:</strong> regulation · operator licensing · network planning · transport policy · coordination (Paiz Construction, ISC, Office of the President) · citizen access<br><br><strong>Licensed operator:</strong> TL Railways — <span class="tag">MOT-TLR-001</span> · ACTIVE · 4 lines. A new operator licence slot is <strong>open</strong>.<br><strong>Documents:</strong> MOT-POL-001 National Transport Mandate · MOT-LIC-001 TL Railways Licence · TLSRL megaproject endorsement (Phases 1–3).<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/transport/','MOT page →')}`,
    },

    { id:'public_works', cat:'gov',
      kw:['public works','public works division','pwd','jabatan kerja raya','jkr','dept-05','megaprojects','megaproject','projek mega','national farm complex','farm complex','iron farm','totem farm','gold farm','road network','national road network','jalan raya','bridges','jambatan','pwd-con-001'],
      fup:['Paiz Construction','TLSRL','Show TLCC photos'],
      r:(bm)=>bm
        ?`<strong>Public Works Division (PWD)</strong> 🏗️ — DEPT-05<br><br>Tugaskan, selia & selenggara semua infrastruktur fizikal The LoL — jalan, jambatan, menara & farm automatik.<br><br><strong>4 Megaprojek:</strong><br>01 · <strong>TLSRL</strong> — dibina PWD, dikendalikan di bawah MOT<br>02 · <strong>TLCC Twin Towers</strong> — siap & dipulihkan selepas serangan TNT 2023<br>03 · <strong>National Farm Complex</strong> — Iron Farm · Totem Farm · Gold Farm · beroperasi<br>04 · <strong>National Road Network</strong> — beroperasi & berkembang<br><br><strong>Kontraktor:</strong> Paiz Construction (kontrak PWD-CON-001) — 3,066 blok trek TLSRL dibina, 11 jambatan, 2 terowong.<br>${A('https://thelegendoflegiona.github.io/gov/systems/publicworks/','Laman PWD →')}`
        :`<strong>Public Works Division (PWD)</strong> 🏗️ — DEPT-05<br><br>Commissions, oversees and maintains all of The LoL's physical infrastructure — roads, bridges, towers and automated farms.<br><br><strong>4 Megaprojects:</strong><br>01 · <strong>TLSRL</strong> — built under the PWD, operated under the MOT<br>02 · <strong>TLCC Twin Towers</strong> — completed & restored after the 2023 TNT attack<br>03 · <strong>National Farm Complex</strong> — Iron Farm · Totem Farm · Gold Farm · operational<br>04 · <strong>National Road Network</strong> — operational & expanding<br><br><strong>Contractor:</strong> Paiz Construction (contract PWD-CON-001) — 3,066 blocks of TLSRL track built, 11 bridges, 2 tunnels.<br>${A('https://thelegendoflegiona.github.io/gov/systems/publicworks/','PWD page →')}`,
    },

    { id:'landen_accord', cat:'gov',
      kw:['landen','landen accord','perjanjian landen','special administrative territory','sat','imanhafizz','neverland town','neverland town development','neverland town agreement','nt/dev/2026/001','treaty','treaties','perjanjian','doctrine of neutrality','neutrality','berkecuali','diplomacy','diplomasi','foreign relations'],
      fup:['Legal archive','Government structure','Kawaiisho'],
      r:(bm)=>bm
        ?`<strong>Perjanjian & Hubungan Luar</strong> 🤝<br><br><strong>Landen Accord</strong> (DOC-005) — jadikan <strong>Landen</strong> sebuah Wilayah Pentadbiran Khas (SAT) The LoL, beri autonomi tempatan kepada <strong>ikanuwu</strong> & <strong>ImanHafizz</strong>. Status: belum dimuat naik.<br><br><strong>Perjanjian Pembangunan Neverland Town</strong> (NT/DEV/2026/001, 26 Ogos 2026) — lantik The LoL sebagai pemaju Neverland Town bagi pihak Star Kiss & Skyxion: minimum 15 lot kediaman, tarikh akhir 31 Ogos 2026, dana pembangunan 20,000 KC.<br><br><strong>Doktrin Berkecuali & Diplomasi</strong> (DOC-006) — pendirian rasmi berkecuali secara aman dan bila ia boleh digantung. Status: belum siap.<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/archives/','Arkib Undang-undang →')}`
        :`<strong>Treaties & External Relations</strong> 🤝<br><br><strong>The Landen Accord</strong> (DOC-005) — makes <strong>Landen</strong> a Special Administrative Territory (SAT) of The LoL, granting local autonomy to <strong>ikanuwu</strong> & <strong>ImanHafizz</strong>. Status: pending upload.<br><br><strong>Neverland Town Development Agreement</strong> (NT/DEV/2026/001, 26 Aug 2026) — appoints The LoL as developer of Neverland Town for Star Kiss & Skyxion: at least 15 resident lots, a 31 Aug 2026 deadline, and a 20,000 KC development fund.<br><br><strong>Doctrine of Neutrality & Diplomacy</strong> (DOC-006) — the official stance of peaceful neutrality and when it may be suspended. Status: pending.<br><br>${A('https://thelegendoflegiona.github.io/gov/systems/archives/','Legal Archive →')}`,
    },

    { id:'thelol_pack', cat:'all',
      kw:['the lol pack','thelol pack','tlol pack','resource pack','texture pack','mcpack','pack the lol','download pack','muat turun pack','thelolpack','pack v1.1.0'],
      fup:['Kawaiisho','What is The LoL?','All official links'],
      r:(bm)=>bm
        ?`<strong>The LoL Pack</strong> 🧱 — resource pack rasmi (Kawaiisho: Altaër Era)<br><br><span class="tag new">v1.1.0 STABLE</span> <span class="tag">v1.0.0 ALPHA</span> · format <code>.mcpack</code> · MC 1.20+ (serasi 1.21+) · pilihan, bukan wajib<br><br><strong>v1.1.0:</strong> ikon & aset jenama · pemetaan tekstur Altaër Era · baiki rujukan tekstur rosak v1.0.0 · tekstur cobbled deepslate baru untuk The Black House<br><br><strong>Pasang:</strong> Bedrock — buka fail, Minecraft import sendiri. Java — letak dalam <code>%appdata%\\.minecraft\\resourcepacks\\</code>, kemudian Options → Resource Packs.<br>${A('https://thelegendoflegiona.github.io/pack/','Muat turun →')}`
        :`<strong>The LoL Pack</strong> 🧱 — the official resource pack (Kawaiisho: Altaër Era)<br><br><span class="tag new">v1.1.0 STABLE</span> <span class="tag">v1.0.0 ALPHA</span> · <code>.mcpack</code> · MC 1.20+ (1.21+ compatible) · optional<br><br><strong>v1.1.0:</strong> pack icon & branding · Altaër Era texture mappings · fixed broken v1.0.0 texture references · new cobbled deepslate textures for The Black House<br><br><strong>Install:</strong> Bedrock — open the file and Minecraft imports it. Java — move it to <code>%appdata%\\.minecraft\\resourcepacks\\</code>, then Options → Resource Packs.<br>${A('https://thelegendoflegiona.github.io/pack/','Download →')}`,
    },

    { id:'thanks', cat:'all',
      kw:['thanks','thank you','thank u','thx','ty','tq','terima kasih','tima kasih','makasih','thanks paiz','nice one','mantap','awesome'],
      fup:['What is FN Squad?','Show me photos','What can you do?'],
      r:(bm)=>bm ? `Sama-sama! 😄 Ada apa-apa lagi nak tanya?` : `Anytime! 😄 Anything else you want to know?`,
    },

    { id:'goodbye', cat:'all',
      kw:['bye','goodbye','good bye','see you','see ya','cya','gtg','got to go','selamat tinggal','jumpa lagi','bye bye','babai','chow','good night','gn','selamat malam paiz'],
      fup:['What is FN Squad?','What is The LoL?'],
      r:(bm)=>bm ? `Jumpa lagi! 👋 pAIz sentiasa ada kat sini.` : `See you! 👋 pAIz is always here when you need it.`,
    },

    { id:'joke', cat:'all',
      kw:['joke','tell me a joke','jokes','lawak','buat lawak','cerita lawak','funny','make me laugh','something funny'],
      fup:['Another joke','Flip a coin','What can you do?'],
      r:(bm)=>{
        const en = ['Why did the creeper break up with the skeleton? He felt the relationship was going to blow up. 💥',
                    'Why are Minecraft players so calm? They always keep a level head… at Y=64. 😌',
                    'What did the Ender Dragon say after losing to Faiz & Dyno in 2023? "I should’ve stayed in the End." 🐉',
                    'Why don’t Endermen like photos? Look at them once and things get weird. 👀',
                    'How does Steve stay fit? He runs around the block. 🧱'];
        const ms = ['Kenapa creeper tak ada kawan? Sebab dia selalu meletup bila excited. 💥',
                    'Apa beza zombie dengan budak lepas SPM? Zombie keluar malam je. 🧟',
                    'Kenapa Steve tak pernah lapar? Sebab dia selalu bawa Paiz Chicken. 🍗',
                    'Enderman kata apa bila nampak orang tenung dia? "Apa tengok-tengok?!" 👀'];
        const list = bm ? ms : en;
        return list[Math.floor(Math.random() * list.length)];
      },
    },

  ]; // end KB


  /* ── ARCHIVE NOTE for the April 2026 FN SMP entries ──
     These answers describe the original-era server (V1.3.3 on MineKeep). FN Squad's
     V2 site now runs joining through a Discord whitelist, so flag them clearly. */
  const ARCHIVED_FNSMP = ['fnsmp_plugins', 'fnsmp_changelog', 'fnsmp_issues', 'fnsmp_roadmap'];
  for (const e of KB) {
    if (!ARCHIVED_FNSMP.includes(e.id)) continue;
    const original = e.r;
    e.r = (bm) =>
      `<span class="tag gold">${bm ? 'ARKIB APR 2026 · MUNGKIN DAH LAPUK' : 'ARCHIVE APR 2026 · MAY BE OUTDATED'}</span><br>` +
      `<small>${bm ? 'Ini rekod server FN SMP versi lama (MineKeep). Untuk main sekarang, tanya <em>"how to join FN SMP"</em>.'
                   : 'This is the old FN SMP server record (MineKeep). To play today, ask <em>"how to join FN SMP"</em>.'}</small><br><br>` +
      original(bm);
    e.kw = e.kw.concat(e.kw.filter(k => k.startsWith('fn smp ')).map(k => k + ' archive'));
    e.fup = ['How to join FN SMP', 'FN SMP archive (Apr 2026)', 'FN SMP rules'];
  }

  /* ── CHIPS ── */
  const ALL_CHIPS = {
    all:['What is FN Squad?','What is The LoL?','FN Squad team','Show me The LoL City 📷','Government structure','Convert 50 KC to TL$','What time is it?'],
    history:['History of The LoL','Show founding photos 📷','UltraX2020 crisis','Show neverland 📷','EhekSquad','Show ender dragon 📷','Who defeated the Ender Dragon?','What happened on 20 Jan 2026?','Kawaiisho'],
    gov:['Government structure','Ministry of Transport','Public Works Division','ISC agency','National ID System','All legal documents','Landen Accord','Naming policy','TL Dollar'],
    corp:['All Paiz Corp companies','Paiz Shop stock','Paiz Chicken menu','TL Railways','Paiz Productions','Paiz Industries','Show TLSRL railway 📷','show terminal 📷'],
    fn:['What is FN Squad?','FN Squad team','FN Squad history','FN Squad community links','FreakyNews','FreakyNews latest stories','FN Squad house rules','FN Squad strikes & appeals','FN Wrapped','FN Squad updates','Contact FN Squad'],
    fnsmp:['What is FN SMP?','How to join FN SMP','FN SMP rules','FN SMP FAQ','Report an issue on FN SMP','FN SMP archive (Apr 2026)'],
    nis:['What is the National ID System?','How to view my ID Card','Verify a The LoL ID','Citizen Registry','Citizenship steps','How to get my THELOL ID?'],
    images:['Show me The LoL City 📷','Show me TLSRL 📷','Show me the last day 📷','Show me ender dragon 📷','Show me the sus base 📷','Show me neverland 📷','Show golden era photos 📷','Show TLCC Twin Towers 📷','Show bye thelol photo 📷','Show terminal photos 📷'],
    isc_img:['What is ISC?','ISC clearance levels','UltraX2020 crisis','Show TLCC Twin Towers 📷','Show me The LoL City 📷'],
    skills:['What is 64*9?','Convert 50 KC to TL$','What time is it?','Flip a coin','Roll a dice','Pick pizza or burger','Tell me a joke'],
  };

  /* ── LIVE DATA (Paiz Shop stock, Paiz Chicken menu) ──
     Paiz Shop reads Firebase first (see LIVE_FIRESTORE), then the raw.githubusercontent.com
     JSON the shops use as backup, so prices and stock stay current without editing this file. */
  const LIVE = { shop: null, chicken: null };
  /* Paiz Shop's live catalogue is in Firebase (public read); products.json is its backup. */
  const LIVE_FIRESTORE = {
    shop: 'https://firestore.googleapis.com/v1/projects/the-legend-of-legiona-the-lol/databases/(default)/documents/paizshop_products?pageSize=300',
  };
  const fsVal = v => !v ? undefined : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? Number(v.integerValue)
    : 'doubleValue' in v ? Number(v.doubleValue) : 'booleanValue' in v ? v.booleanValue : undefined;
  function fromFirestore(d) {
    return (d && d.documents || []).map(doc => {
      const o = { id: doc.name.split('/').pop() };
      for (const [k, v] of Object.entries(doc.fields || {})) o[k] = fsVal(v);
      return o;
    }).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  }
  function loadLive() {
    if (typeof fetch !== 'function') return;
    const fromJson = key => fetch(LIVE_URLS[key], { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (Array.isArray(d)) LIVE[key] = d.filter(x => x && x.listed !== false); })
      .catch(() => {});
    for (const key of Object.keys(LIVE_URLS)) {
      if (!LIVE_FIRESTORE[key]) { fromJson(key); continue; }
      fetch(LIVE_FIRESTORE[key], { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(d => {
          const list = fromFirestore(d).filter(x => x.listed !== false);
          if (list.length) LIVE[key] = list; else fromJson(key);
        })
        .catch(() => fromJson(key));
    }
  }
  loadLive();

  function liveList(key, bm) {
    const items = LIVE[key];
    if (!items || !items.length) {
      return bm ? '<em>Harga & stok terkini ada di laman kedai.</em>' : '<em>Live prices and stock are on the shop page.</em>';
    }
    const rows = items.slice(0, 12).map(x => {
      const out = Number(x.stock) <= 0;
      const stock = out ? `<span class="tag red">${bm ? 'HABIS' : 'SOLD OUT'}</span>` : `<small>${bm ? 'stok' : 'stock'} ${esc(x.stock)}</small>`;
      return `→ <strong>${esc(x.name)}</strong> ◆${esc(x.price)} ${stock}`;
    }).join('<br>');
    return `<strong>${bm ? 'Senarai semasa' : 'Right now'}</strong> <span class="tag new">LIVE</span><br>${rows}`;
  }

  /* ── TEXT NORMALISATION & MATCHING ── */
  const STOP = new Set(['what','whats','about','tell','show','with','this','that','from','have','your','does','where','when','which','there','their','please','pls','plz',
                        'apa','pasal','tentang','boleh','nak','tolong','tunjuk','cerita','itu','ini','yang','untuk','dekat','kat','macam','mana']);

  function normalize(t) {
    return String(t).toLowerCase()
      .normalize('NFKD').replace(/[̀-ͯ]/g, '')       // Altaër → altaer
      .replace(/[’'`]/g, '')                                      // what's → whats
      .replace(/[^a-z0-9$+\-*/.%^()×÷\s]/g, ' ')                 // keep maths & TL$
      .replace(/\./g, (m, i, str) => (/\d/.test(str[i - 1] || '') && /\d/.test(str[i + 1] || '') ? '.' : ' ')) // keep 1.5, drop full stops
      .replace(/\s+/g, ' ').trim();
  }

  function editDistance1(a, b) {                                  // true if a and b differ by ≤1 edit
    if (a === b) return true;
    const la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    let i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  }

  function wordsMatch(kw, qw) {
    if (kw === qw) return true;
    if (kw.length >= 4 && qw.length >= 4 && (qw.startsWith(kw) || kw.startsWith(qw)) && Math.abs(kw.length - qw.length) <= 2) return true; // plurals
    if (kw.length >= 5 && qw.length >= 5 && editDistance1(kw, qw)) return true;   // typos
    return false;
  }

  /* Score how well a keyword list fits a query. Higher is better; >2 counts as a match.
     Phrases only match on whole words, so "end" no longer fires inside "recommend". */
  function scoreEntry(kw, q) {
    const nq = normalize(q);
    if (!nq) return 0;
    const padded = ` ${nq} `;
    const qw = nq.split(' ').filter(w => w.length > 2 && !STOP.has(w));
    let s = 0;
    for (const k of kw) {
      const kt = normalize(k);
      if (!kt) continue;
      const n = kt.split(' ').length;
      if (nq === kt)                         { s += n * 20 + 40; continue; }
      if (padded.includes(` ${kt} `))        { s += n * 12 + 4;  continue; }
      if (nq.length > 3 && ` ${kt} `.includes(padded)) { s += 5; continue; }
      const kws = kt.split(' ').filter(w => w.length > 3 && !STOP.has(w));
      const shared = kws.filter(w => qw.some(x => wordsMatch(w, x)));
      if (shared.length) s += shared.length * (shared.length === kws.length ? 6 : 4);
    }
    return s;
  }

  /* ── SKILLS: things pAIz can work out instead of looking up ── */
  const MYT = 'Asia/Kuala_Lumpur';

  function calc(expr) {                                          // safe arithmetic, no eval
    const src = expr.replace(/×|x(?=\s*[\d(])/gi, '*').replace(/÷/g, '/').replace(/,/g, '').replace(/\s+/g, '');
    if (!/^[\d.+\-*/%^()]+$/.test(src) || !/\d/.test(src) || !/[+\-*/%^]/.test(src.replace(/^-/, ''))) return null;
    let pos = 0;
    const peek = () => src[pos];
    function num() {
      const m = /^\d*\.?\d+(?:e[+-]?\d+)?/i.exec(src.slice(pos));
      if (!m) throw 0;
      pos += m[0].length; return parseFloat(m[0]);
    }
    function atom() {
      if (peek() === '-') { pos++; return -atom(); }
      if (peek() === '+') { pos++; return atom(); }
      if (peek() === '(') { pos++; const v = add(); if (peek() !== ')') throw 0; pos++; return v; }
      return num();
    }
    function pow() { const b = atom(); if (peek() === '^') { pos++; return Math.pow(b, pow()); } return b; }
    function mul() {
      let v = pow();
      while ('*/%'.includes(peek() || '#')) {
        const op = src[pos++], r = pow();
        v = op === '*' ? v * r : op === '/' ? v / r : v % r;
      }
      return v;
    }
    function add() {
      let v = mul();
      while ('+-'.includes(peek() || '#')) { const op = src[pos++]; const r = mul(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    try { const v = add(); return pos === src.length && Number.isFinite(v) ? v : null; } catch (e) { return null; }
  }

  const fmt = (n) => (Math.round(n * 1e6) / 1e6).toLocaleString('en-US', { maximumFractionDigits: 6 });

  // Value of one unit in TL$. Diamond follows the Paiz Shop / Paiz Chicken pricing unit and
  // is NOT pegged, so diamonds are only converted to and from other diamonds.
  /* Formal BM for every stored answer (see formalBM above). */
  for (const e of [...KB, ...(typeof IMG_KB !== 'undefined' ? IMG_KB : [])]) {
    if (typeof e.r !== 'function') continue;
    const casualR = e.r;
    e.r = (bm) => { const out = casualR(bm); return wantsFormal(bm) ? formalBM(out) : out; };
  }

  const CUR = {
    tl: { tl: 1, name: 'TL$' }, sc: { tl: 1, name: 'SC (Skycoin)' }, kc: { tl: 10, name: 'KC (Kawaii Credits)' },
  };
  function curKey(w) {
    w = w.replace(/\$/g, '').toLowerCase();
    if (/^(tl|tld|tls|tldollar|tldollars|dollar|dollars|ringgit)$/.test(w)) return w.startsWith('ringgit') ? null : 'tl';
    if (/^(sc|skycoin|skycoins)$/.test(w)) return 'sc';
    if (/^(kc|kawaii|kawaiicredit|kawaiicredits|credit|credits)$/.test(w)) return 'kc';
    return null;
  }

  const SKILLS = [
    { id:'skill_convert', test(q) {
        const m = /(-?\d+(?:\.\d+)?)\s*(tl\$|tl|tld|sc|skycoins?|kc|kawaii ?credits?)\s*(?:to|in|into|ke|kepada|=|->)\s*(tl\$|tl|tld|sc|skycoins?|kc|kawaii ?credits?)\b/i.exec(q);
        if (!m) return null;
        const a = curKey(m[2].replace(/\s/g, '')), b = curKey(m[3].replace(/\s/g, ''));
        if (!a || !b) return null;
        const v = parseFloat(m[1]) * CUR[a].tl / CUR[b].tl;
        return (bm) => `💱 <strong>${fmt(parseFloat(m[1]))} ${CUR[a].name} = ${fmt(v)} ${CUR[b].name}</strong><br><small>${bm ? 'Kadar: 1 SC = TL$1 · 1 KC = 10 SC = TL$10 (Akta Dolar The LoL 2026).' : 'Rates: 1 SC = TL$1 · 1 KC = 10 SC = TL$10 (The LoL Dollar Act 2026).'}</small>`;
      }, fup:['TL Dollar','Convert 100 TL$ to KC','Paiz Shop'] },

    { id:'skill_calc', test(q) {
        const expr = q.replace(/^(\/calc|calculate|calc|compute|kirakan|kira|what is|whats|what's|berapa|how much is|solve)\s*/i, '').replace(/[=?]+\s*$/, '').trim();
        const v = calc(expr);
        if (v === null) return null;
        return () => `🧮 <code>${esc(expr)}</code> = <strong>${fmt(v)}</strong>`;
      }, fup:['What is 2^10?','Convert 50 KC to TL$','Flip a coin'] },

    { id:'skill_time', test(q) {
        if (!/\b(what time|whats the time|time now|current time|time is it|pukul berapa|jam berapa|masa sekarang|\/time|what day|what date|today'?s date|todays date|tarikh hari ini|hari ini hari apa|hari apa|date today|tarikh sekarang)\b/i.test(q) && q.trim() !== '/time') return null;
        return (bm) => {
          const now = new Date();
          const time = now.toLocaleTimeString(bm ? 'ms-MY' : 'en-GB', { timeZone: MYT, hour: '2-digit', minute: '2-digit' });
          const day = now.toLocaleDateString(bm ? 'ms-MY' : 'en-GB', { timeZone: MYT, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
          return bm ? `🕒 Sekarang pukul <strong>${time}</strong> waktu Malaysia (MYT, UTC+8).<br>📅 ${day}.`
                    : `🕒 It's <strong>${time}</strong> in Malaysia (MYT, UTC+8).<br>📅 ${day}.`;
        };
      }, fup:['Flip a coin','Tell me a joke','What is FN Squad?'] },

    { id:'skill_coin', test(q) {
        if (!/\b(flip a coin|coin flip|flip coin|toss a coin|heads or tails|lambung syiling|kepala atau ekor)\b/i.test(q)) return null;
        return (bm) => { const h = Math.random() < 0.5; return `🪙 ${bm ? (h ? '<strong>Kepala!</strong>' : '<strong>Ekor!</strong>') : (h ? '<strong>Heads!</strong>' : '<strong>Tails!</strong>')}`; };
      }, fup:['Flip a coin','Roll a dice','Pick pizza or burger'] },

    { id:'skill_dice', test(q) {
        const m = /\b(?:roll|baling|lempar)\s+(?:a\s+|an?\s+)?(?:(\d{1,2})\s*)?(?:dice|die|dadu|d(\d{1,3}))\b/i.exec(q);
        if (!m) return null;
        const count = Math.min(parseInt(m[1] || '1', 10) || 1, 20), sides = Math.min(parseInt(m[2] || '6', 10) || 6, 1000);
        return () => { const r = Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides));
          return `🎲 ${r.join(' + ')}${count > 1 ? ` = <strong>${r.reduce((a, b) => a + b, 0)}</strong>` : ''} <small>(d${sides})</small>`; };
      }, fup:['Roll 2 dice','Flip a coin','Tell me a joke'] },

    { id:'skill_pick', test(q) {
        const m = /^(?:pick|choose|pilih|decide)\s*(?:between|antara|one of|from)?\s*:?\s*(.+)$/i.exec(q.trim());
        if (!m) return null;
        const opts = m[1].split(/\s*(?:,|\bor\b|\batau\b|\/|\bvs\.?\b)\s*/i).map(x => x.trim()).filter(Boolean);
        if (opts.length < 2) return null;
        const pick = opts[Math.floor(Math.random() * opts.length)];
        return (bm) => `🎯 ${bm ? 'Aku pilih' : 'I pick'} <strong>${esc(pick)}</strong>!`;
      }, fup:['Flip a coin','Roll a dice'] },
  ];

  function runSkills(txt) {
    const q = String(txt).trim();
    for (const sk of SKILLS) {
      const r = sk.test(q);
      if (r) return { type:'text', entry:{ id: sk.id, cat:'skills', kw: [], fup: sk.fup, r: (bm) => { const out = r(bm); return wantsFormal(bm) ? formalBM(out) : out; } } };
    }
    return null;
  }

  /* ── MATCHING ── */
  function bestMatch(txt) {
    const skill = runSkills(txt);
    if (skill) return skill;
    const q = normalize(txt);
    let bestTxt = null, bestImg = null, bsTxt = 0, bsImg = 0;
    for (const e of KB)     { const s = scoreEntry(e.kw, q); if (s > bsTxt) { bsTxt = s; bestTxt = e; } }
    for (const e of IMG_KB) { const s = scoreEntry(e.kw, q); if (s > bsImg) { bsImg = s; bestImg = e; } }
    if (bsImg > 2 && bsImg >= bsTxt) return { type:'image', entry:bestImg };
    if (bsTxt > 2) return { type:'text',  entry:bestTxt  };
    return null;
  }

  function searchPortals(query) {
    const q = normalize(query);
    if (!q) return [];
    const words = q.split(' ').filter(w => w.length > 1 && !STOP.has(w));
    return PORTALS.map(p => {
      const name = normalize(p.name), desc = normalize(p.desc), tag = normalize(p.tag);
      let s = 0;
      if (name.includes(q)) s += 20;
      if (desc.includes(q)) s += 10;
      if (tag.includes(q))  s += 15;
      for (const w of words) {
        if (name.split(' ').some(x => wordsMatch(w, x))) s += 6;
        if (tag.split(' ').some(x => wordsMatch(w, x)))  s += 5;
        if (desc.split(' ').some(x => wordsMatch(w, x))) s += 2;
      }
      return { ...p, s };
    }).filter(p => p.s > 0).sort((a, b) => b.s - a.s).slice(0, 6);
  }

  function searchAllKB(query) {
    const q = normalize(query);
    const tr = KB.map(e     => ({ type:'text',  entry:e, score:scoreEntry(e.kw, q) })).filter(r => r.score > 2);
    const ir = IMG_KB.map(e => ({ type:'image', entry:e, score:scoreEntry(e.kw, q) })).filter(r => r.score > 2);
    return [...tr, ...ir].sort((a, b) => b.score - a.score).slice(0, 5);
  }

  /* Labels for "did you mean" chips: the first keyword of each close entry. */
  function suggest(query, n = 3) {
    const q = normalize(query);
    const qw = q.split(' ').filter(w => w.length > 2 && !STOP.has(w));
    if (!qw.length) return [];
    const scored = KB.filter(e => e.cat !== 'all' || e.id === 'currency' || e.id === 'skyxion').map(e => {
      let s = 0;
      for (const k of e.kw) for (const w of normalize(k).split(' ')) {
        if (w.length < 3) continue;
        for (const x of qw) {
          if (w === x) s += 3;
          else if (w.length >= 4 && x.length >= 3 && (w.startsWith(x) || x.startsWith(w))) s += 2;
          else if (w.length >= 4 && x.length >= 4 && editDistance1(w, x)) s += 2;
        }
      }
      return { e, s };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, n);
    return scored.map(x => x.e.kw[0].replace(/\b\w/g, c => c.toUpperCase()));
  }

  function isShowIntent(q) {
    return /^(show me|show|tunjuk|gambar|tengok|preview|lihat gambar|foto|photos? of|images? of|pic|pics)\b/i.test(q.trim());
  }

  function isSearchIntent(q) {
    return /^(search|cari|find|look for|lookup|look up|apa ada pasal|ada tak|seach)\b/i.test(q.trim());
  }

  function fallback(bm, query) {
    if (wantsFormal(bm)) return formalBM(fallbackCasual(bm, query));
    return fallbackCasual(bm, query);
  }
  function fallbackCasual(bm, query) {
    const ideas = query ? suggest(query) : [];
    const dym = ideas.length
      ? (bm ? `<br><br>Maksud kau mungkin: ` : `<br><br>Did you mean: `) + ideas.map(i => `<em>${esc(i)}</em>`).join(' · ') + '?'
      : '';
    return bm
      ? `Hmm, yang tu aku belum tahu lagi. 🤔 Aku paling pandai pasal <strong>FN Squad</strong>, <strong>The LoL</strong> & Paiz™ Corp.${dym}<br><br>Cuba <kbd>/search [topik]</kbd>, <kbd>/show [gambar]</kbd>, <kbd>/fnsquad</kbd> atau <kbd>/help</kbd>.`
      : `Hmm, I don't know that one yet. 🤔 I'm best at <strong>FN Squad</strong>, <strong>The LoL</strong> and Paiz™ Corp.${dym}<br><br>Try <kbd>/search [topic]</kbd>, <kbd>/show [photo]</kbd>, <kbd>/fnsquad</kbd> or <kbd>/help</kbd>.`;
  }

  function imgGrid(paths, caption = '') {
    if (!paths || !paths.length) return '';
    const cls = paths.length === 1 ? 'single' : paths.length === 2 ? 'duo' : paths.length === 3 ? 'trio' : '';
    const imgs = paths.map((p, i) =>
      `<img src="${p}" class="paiz-img" loading="lazy"
        onclick="(window.lbOpen||function(){})(${JSON.stringify(paths).replace(/"/g,"'")},${i})"
        onerror="this.style.display='none'" alt="Photo ${i+1}">`
    ).join('');
    const cap = caption ? `<div class="img-caption">${caption}</div>` : '';
    return `<div class="img-grid ${cls}">${imgs}</div>${cap}`;
  }

  /* ── EXPOSE ── (keep every v5.3 name; gov/about relies on them) */
  window.PaizEngine = {
    VERSION:       '6.0',
    BUILD:         '2026.12.14',
    GALLERY_ROOT,
    ISC_ROOT,
    FN_ROOT,
    KB,
    IMG_KB,
    PORTALS,
    ALL_CHIPS,
    SKILLS,
    LIVE,
    detectBM,
    formalBM,
    normalize,
    scoreEntry,
    bestMatch,
    runSkills,
    searchPortals,
    searchAllKB,
    suggest,
    isShowIntent,
    isSearchIntent,
    fallback,
    imgGrid,
    escapeHTML:    esc,
  };

})();

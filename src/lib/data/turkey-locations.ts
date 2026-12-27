export interface ProvinceLocation {
  name: string;
  plate: string;
  districts: string[];
}

export const TURKEY_PROVINCES: ProvinceLocation[] = [
  {
    name: "Adana",
    plate: "01",
    districts: [
      "Seyhan", "Yüreğir", "Çukurova", "Sarıçam", "Ceyhan", "Kozan", "İmamoğlu",
      "Karataş", "Karaisalı", "Pozantı", "Yumurtalık", "Tufanbeyli", "Feke", "Aladağ", "Saimbeyli"
    ],
  },
  {
    name: "Adıyaman",
    plate: "02",
    districts: ["Merkez", "Kahta", "Besni", "Gölbaşı", "Gerger", "Sincik", "Çelikhan", "Tut", "Samsat"],
  },
  {
    name: "Afyonkarahisar",
    plate: "03",
    districts: [
      "Merkez", "Sandıklı", "Dinar", "Bolvadin", "Sinanpaşa", "Emirdağ", "Şuhut",
      "Çay", "İhsaniye", "İscehisar", "Sultandağı", "Çobanlar", "Dazkırı", "Başmakçı",
      "Hocalar", "Bayat", "Evciler", "Kızılören"
    ],
  },
  {
    name: "Ağrı",
    plate: "04",
    districts: ["Merkez", "Patnos", "Doğubayazıt", "Diyadin", "Eleşkirt", "Tutak", "Taşlıçay", "Hamur"],
  },
  {
    name: "Amasya",
    plate: "05",
    districts: ["Merkez", "Merzifon", "Suluova", "Taşova", "Gümüşhacıköy", "Göynücek", "Hamamözü"],
  },
  {
    name: "Ankara",
    plate: "06",
    districts: [
      "Çankaya", "Keçiören", "Yenimahalle", "Mamak", "Etimesgut", "Sincan", "Altındağ",
      "Pursaklar", "Gölbaşı", "Polatlı", "Çubuk", "Kahramankazan", "Beypazarı", "Elmadağ",
      "Şereflikoçhisar", "Akyurt", "Nallıhan", "Haymana", "Kızılcahamam", "Bala",
      "Kalecik", "Ayaş", "Güdül", "Çamlıdere", "Evren"
    ],
  },
  {
    name: "Antalya",
    plate: "07",
    districts: [
      "Muratpaşa", "Kepez", "Konyaaltı", "Alanya", "Manavgat", "Serik", "Döşemealtı",
      "Aksu", "Kumluca", "Kaş", "Korkuteli", "Gazipaşa", "Finike", "Kemer", "Elmalı",
      "Demre", "Akseki", "Gündoğmuş", "İbradı"
    ],
  },
  {
    name: "Artvin",
    plate: "08",
    districts: ["Hopa", "Merkez", "Borçka", "Yusufeli", "Arhavi", "Şavşat", "Ardanuç", "Kemalpaşa", "Murgul"],
  },
  {
    name: "Aydın",
    plate: "09",
    districts: [
      "Efeler", "Nazilli", "Söke", "Kuşadası", "Didim", "İncirliova", "Çine",
      "Germencik", "Bozdoğan", "Köşk", "Kuyucak", "Sultanhisar", "Karacasu",
      "Yenipazar", "Buharkent", "Karpuzlu", "Koçarlı"
    ],
  },
  {
    name: "Balıkesir",
    plate: "10",
    districts: [
      "Karesi", "Altıeylül", "Bandırma", "Edremit", "Gönen", "Ayvalık", "Burhaniye",
      "Bigadiç", "Susurluk", "Dursunbey", "Sındırgı", "Erdek", "İvrindi", "Havran",
      "Manyas", "Savaştepe", "Balya", "Gömeç", "Marmara", "Kepsut"
    ],
  },
  {
    name: "Bilecik",
    plate: "11",
    districts: ["Bozüyük", "Merkez", "Osmaneli", "Söğüt", "Gölpazarı", "Pazaryeri", "Yenipazar", "İnhisar"],
  },
  {
    name: "Bingöl",
    plate: "12",
    districts: ["Merkez", "Genç", "Solhan", "Karlıova", "Adaklı", "Kiğı", "Yedisu", "Yayladere"],
  },
  {
    name: "Bitlis",
    plate: "13",
    districts: ["Tatvan", "Merkez", "Güroymak", "Ahlat", "Hizan", "Mutki", "Adilcevaz"],
  },
  {
    name: "Bolu",
    plate: "14",
    districts: ["Merkez", "Gerede", "Mudurnu", "Göynük", "Mengen", "Yeniçağa", "Dörtdivan", "Seben", "Kıbrıscık"],
  },
  {
    name: "Burdur",
    plate: "15",
    districts: ["Merkez", "Bucak", "Gölhisar", "Yeşilova", "Çavdır", "Tefenni", "Ağlasun", "Karamanlı", "Altınyayla", "Çeltikçi", "Kemer"],
  },
  {
    name: "Bursa",
    plate: "16",
    districts: [
      "Osmangazi", "Yıldırım", "Nilüfer", "İnegöl", "Gemlik", "Mustafakemalpaşa", "Mudanya",
      "Gürsu", "Karacabey", "Orhangazi", "Kestel", "Yenişehir", "İznik", "Orhaneli",
      "Keles", "Büyükorhan", "Harmancık"
    ],
  },
  {
    name: "Çanakkale",
    plate: "17",
    districts: ["Merkez", "Biga", "Çan", "Gelibolu", "Yenice", "Ayvacık", "Ezine", "Bayramiç", "Lapseki", "Eceabat", "Gökçeada", "Bozcaada"],
  },
  {
    name: "Çankırı",
    plate: "18",
    districts: ["Merkez", "Çerkeş", "Ilgaz", "Orta", "Şabanözü", "Kurşunlu", "Yapraklı", "Kızılırmak", "Eldivan", "Atkaracalar", "Korgun", "Bayramören"],
  },
  {
    name: "Çorum",
    plate: "19",
    districts: ["Merkez", "Sungurlu", "Osmancık", "İskilip", "Alaca", "Bayat", "Mecitözü", "Kargı", "Ortaköy", "Uğurludağ", "Dodurga", "Oğuzlar", "Laçin", "Boğazkale"],
  },
  {
    name: "Denizli",
    plate: "20",
    districts: [
      "Pamukkale", "Merkezefendi", "Çivril", "Acıpayam", "Tavas", "Honaz", "Sarayköy",
      "Buldan", "Kale", "Çal", "Çameli", "Serinhisar", "Güney", "Bozkurt", "Babadağ",
      "Bekilli", "Beyağaç", "Çardak", "Baklan"
    ],
  },
  {
    name: "Diyarbakır",
    plate: "21",
    districts: [
      "Bağlar", "Kayapınar", "Yenişehir", "Sur", "Ergani", "Bismil", "Silvan",
      "Çınar", "Cermik", "Dicle", "Kulp", "Hani", "Lice", "Eğil", "Hazro", "Kocaköy", "Çüngüş"
    ],
  },
  {
    name: "Edirne",
    plate: "22",
    districts: ["Merkez", "Keşan", "Uzunköprü", "İpsala", "Havsa", "Meriç", "Enez", "Süloğlu", "Lalapaşa"],
  },
  {
    name: "Elazığ",
    plate: "23",
    districts: ["Merkez", "Kovancılar", "Karakoçan", "Palu", "Arıcak", "Baskil", "Maden", "Sivrice", "Keban", "Alacakaya", "Ağın"],
  },
  {
    name: "Erzincan",
    plate: "24",
    districts: ["Merkez", "Tercan", "Üzümlü", "Çayırlı", "İliç", "Kemah", "Kemaliye", "Refahiye", "Otlukbeli"],
  },
  {
    name: "Erzurum",
    plate: "25",
    districts: [
      "Yakutiye", "Palandöken", "Aziziye", "Horasan", "Oltu", "Pasinler", "Karayazı",
      "Hınıs", "Tekman", "Karaçoban", "Aşkale", "Şenkaya", "Çat", "Köprüköy", "İspir",
      "Tortum", "Narman", "Uzundere", "Olur", "Pazaryolu"
    ],
  },
  {
    name: "Eskişehir",
    plate: "26",
    districts: [
      "Odunpazarı", "Tepebaşı", "Sivrihisar", "Çifteler", "Seyitgazi", "Alpu", "Mihalıççık",
      "Mahmudiye", "Beylikova", "İnönü", "Günyüzü", "Han", "Mihalgazi", "Sarıcakaya"
    ],
  },
  {
    name: "Gaziantep",
    plate: "27",
    districts: [
      "Şahinbey", "Şehitkamil", "Nizip", "İslahiye", "Nurdağı", "Araban", "Oğuzeli", "Yavuzeli", "Karkamış"
    ],
  },
  {
    name: "Giresun",
    plate: "28",
    districts: [
      "Merkez", "Bulancak", "Espiye", "Görele", "Tirebolu", "Dereli", "Şebinkarahisar",
      "Keşap", "Yağlıdere", "Piraziz", "Eynesil", "Alucra", "Çamoluk", "Güce", "Doğankent", "Çanakçı"
    ],
  },
  {
    name: "Gümüşhane",
    plate: "29",
    districts: ["Merkez", "Kelkit", "Şiran", "Kürtün", "Torul", "Köse"],
  },
  {
    name: "Hakkari",
    plate: "30",
    districts: ["Yüksekova", "Merkez", "Şemdinli", "Çukurca", "Derecik"],
  },
  {
    name: "Hatay",
    plate: "31",
    districts: [
      "Antakya", "İskenderun", "Defne", "Dörtyol", "Samandağ", "Kırıkhan", "Reyhanlı",
      "Arsuz", "Altınözü", "Hassa", "Payas", "Erzin", "Yayladağı", "Belen", "Kumlu"
    ],
  },
  {
    name: "Isparta",
    plate: "32",
    districts: [
      "Merkez", "Yalvaç", "Eğirdir", "Şarkikaraağaç", "Gelendost", "Keçiborlu", "Senirkent",
      "Sütçüler", "Gönen", "Uluborlu", "Atabey", "Aksu", "Yenişarbademli"
    ],
  },
  {
    name: "Mersin",
    plate: "33",
    districts: [
      "Toroslar", "Akdeniz", "Yenişehir", "Mezitli", "Tarsus", "Erdemli", "Silifke",
      "Mut", "Anamur", "Gülnar", "Bozyazı", "Aydıncık", "Çamlıyayla"
    ],
  },
  {
    name: "İstanbul",
    plate: "34",
    districts: [
      "Kadıköy", "Beşiktaş", "Şişli", "Üsküdar", "Ataşehir", "Bakırköy", "Maltepe",
      "Beyoğlu", "Sarıyer", "Kartal", "Pendik", "Fatih", "Ümraniye", "Bahçelievler",
      "Küçükçekmece", "Bağcılar", "Esenyurt", "Başakşehir", "Eyüpsultan", "Kağıthane",
      "Zeytinburnu", "Güngören", "Sultangazi", "Gaziosmanpaşa", "Sancaktepe", "Çekmeköy",
      "Tuzla", "Beykoz", "Beylikdüzü", "Avcılar", "Büyükçekmece", "Silivri", "Arnavutköy",
      "Çatalca", "Şile", "Sultanbeyli", "Esenler", "Bayrampaşa", "Adalar"
    ],
  },
  {
    name: "İzmir",
    plate: "35",
    districts: [
      "Buca", "Karabağlar", "Bornova", "Konak", "Karşıyaka", "Bayraklı", "Çiğli",
      "Torbalı", "Menemen", "Gaziemir", "Ödemiş", "Kemalpaşa", "Bergama", "Aliağa",
      "Menderes", "Tire", "Balçova", "Urla", "Narlıdere", "Çeşme", "Seferihisar",
      "Dikili", "Kiraz", "Bayındır", "Selçuk", "Güzelbahçe", "Foça", "Kınık", "Karaburun", "Beydağ"
    ],
  },
  {
    name: "Kars",
    plate: "36",
    districts: ["Merkez", "Kağızman", "Sarıkamış", "Selim", "Digor", "Arpaçay", "Akyaka", "Susuz"],
  },
  {
    name: "Kastamonu",
    plate: "37",
    districts: [
      "Merkez", "Tosya", "Taşköprü", "Cide", "İnebolu", "Araç", "Devrekani",
      "Bozkurt", "Daday", "Azdavay", "Çatalzeytin", "Küre", "Doğanyurt", "İhsangazi",
      "Pınarbaşı", "Şenpazar", "Abana", "Seydiler", "Hanönü", "Ağlı"
    ],
  },
  {
    name: "Kayseri",
    plate: "38",
    districts: [
      "Melikgazi", "Kocasinan", "Talas", "Develi", "Yahyalı", "Bünyan", "İncesu",
      "Pınarbaşı", "Tomarza", "Yeşilhisar", "Sarıoğlan", "Hacılar", "Sarız", "Felahiye", "Akkışla", "Özvatan"
    ],
  },
  {
    name: "Kırklareli",
    plate: "39",
    districts: ["Lüleburgaz", "Merkez", "Babaeski", "Vize", "Pınarhisar", "Demirköy", "Pehlivanköy", "Kofçaz"],
  },
  {
    name: "Kırşehir",
    plate: "40",
    districts: ["Merkez", "Kaman", "Mucur", "Çiçekdağı", "Akpınar", "Boztepe", "Akçakent"],
  },
  {
    name: "Kocaeli",
    plate: "41",
    districts: [
      "Gebze", "İzmit", "Darıca", "Körfez", "Gölcük", "Derince", "Çayırova",
      "Kartepe", "Başiskele", "Karamürsel", "Kandıra", "Dilovası"
    ],
  },
  {
    name: "Konya",
    plate: "42",
    districts: [
      "Selçuklu", "Karatay", "Meram", "Ereğli", "Akşehir", "Beyşehir", "Cihanbeyli",
      "Kulu", "Seydişehir", "Ilgın", "Karapınar", "Chumra", "Karasaray", "Sarayönü",
      "Bozkır", "Yunak", "Doğanhisar", "Hüyük", "Altınekin", "Hadim", "Çeltik", "Güneysınır",
      "Taşkent", "Tuzlukçu", "Akören", "Derebucak", "Ahırlı", "Derbent", "Halkapınar", "Emirgazi", "Yalıhüyük"
    ],
  },
  {
    name: "Kütahya",
    plate: "43",
    districts: [
      "Merkez", "Tavşanlı", "Simav", "Gediz", "Emet", "Altıntaş", "Domaniç",
      "Hisarcık", "Aslanapa", "Çavdarhisar", "Şaphane", "Pazarlar", "Dumlupınar"
    ],
  },
  {
    name: "Malatya",
    plate: "44",
    districts: [
      "Battalgazi", "Yeşilyurt", "Doğanşehir", "Akçadağ", "Darende", "Hekimhan",
      "Pütürge", "Yazıhan", "Arapgir", "Kuluncak", "Arguvan", "Kale", "Doğanyol"
    ],
  },
  {
    name: "Manisa",
    plate: "45",
    districts: [
      "Yunusemre", "Şehzadeler", "Akhisar", "Turgutlu", "Salihli", "Soma", "Alaşehir",
      "Saruhanlı", "Kula", "Demirci", "Kırkağaç", "Sarıgöl", "Gördes", "Selendi", "Ahmetli", "Gölmarmara", "Köprübaşı"
    ],
  },
  {
    name: "Kahramanmaraş",
    plate: "46",
    districts: [
      "Onikişubat", "Dulkadiroğlu", "Elbistan", "Afşin", "Türkoğlu", "Pazarcık",
      "Göksun", "Andırın", "Çağlayancerit", "Nurhak", "Ekinözü"
    ],
  },
  {
    name: "Mardin",
    plate: "47",
    districts: ["Kızıltepe", "Artuklu", "Midyat", "Nusaybin", "Derik", "Mazıdağı", "Dargeçit", "Savur", "Yeşilli", "Ömerli"],
  },
  {
    name: "Muğla",
    plate: "48",
    districts: [
      "Bodrum", "Fethiye", "Milas", "Menteşe", "Marmaris", "Seydikemer", "Ortaca",
      "Yatağan", "Dalaman", "Köyceğiz", "Ula", "Datça", "Kavaklıdere"
    ],
  },
  {
    name: "Muş",
    plate: "49",
    districts: ["Merkez", "Bulanık", "Malazgirt", "Varto", "Hasköy", "Korkut"],
  },
  {
    name: "Nevşehir",
    plate: "50",
    districts: ["Merkez", "Ürgüp", "Avanos", "Gülşehir", "Derinkuyu", "Acıgöl", "Kozaklı", "Hacıbektaş"],
  },
  {
    name: "Niğde",
    plate: "51",
    districts: ["Merkez", "Bor", "Çiftlik", "Ulukışla", "Altunhisar", "Çamardı"],
  },
  {
    name: "Ordu",
    plate: "52",
    districts: [
      "Altınordu", "Ünye", "Fatsa", "Gölköy", "Perşembe", "Korgan", "Kumru",
      "Aybastı", "Akkuş", "Ulubey", "Mesudiye", "İkizce", "Gürgentepe", "Çatalpınar",
      "Çaybaşı", "Kabadüz", "Kabataş", "Çamaş", "Gülyalı"
    ],
  },
  {
    name: "Rize",
    plate: "53",
    districts: ["Merkez", "Çayeli", "Ardeşen", "Pazar", "Fındıklı", "Güneysu", "Kalkandere", "İyidere", "Derepazarı", "Çamlıhemşin", "İkizdere", "Hemşin"],
  },
  {
    name: "Sakarya",
    plate: "54",
    districts: [
      "Adapazarı", "Serdivan", "Akyazı", "Erenler", "Hendek", "Karasu", "Geyve",
      "Arifiye", "Sapanca", "Pamukova", "Ferizli", "Kocaali", "Kaynarca", "Söğütlü", "Karapürçek", "Taraklı"
    ],
  },
  {
    name: "Samsun",
    plate: "55",
    districts: [
      "İlkadım", "Atakum", "Bafra", "Çarşamba", "Canik", "Vezirköprü", "Terme",
      "Tekkeköy", "Havza", "Alaçam", "19 Mayıs", "Kavak", "Salıpazarı", "Asarcık", "Ladik", "Yakakent", "Ayvacık"
    ],
  },
  {
    name: "Siirt",
    plate: "56",
    districts: ["Merkez", "Kurtalan", "Pervari", "Baykan", "Şirvan", "Eruh", "Tillo"],
  },
  {
    name: "Sinop",
    plate: "57",
    districts: ["Merkez", "Boyabat", "Gerze", "Ayancık", "Durağan", "Türkeli", "Erfelek", "Saraydüzü", "Dikmen"],
  },
  {
    name: "Sivas",
    plate: "58",
    districts: [
      "Merkez", "Şarkışla", "Yıldızeli", "Suşehri", "Gemerek", "Zara", "Kangal",
      "Gürün", "Divriği", "Koyulhisar", "Altınyayla", "Hafik", "Ulaş", "İmranlı", "Akıncılar", "Gölova", "Doğanşar"
    ],
  },
  {
    name: "Tekirdağ",
    plate: "59",
    districts: [
      "Çorlu", "Süleymanpaşa", "Çerkezköy", "Kapaklı", "Ergene", "Malkara",
      "Saray", "Hayrabolu", "Şarköy", "Muratlı", "Marmaraereğlisi"
    ],
  },
  {
    name: "Tokat",
    plate: "60",
    districts: ["Merkez", "Erbaa", "Turhal", "Niksar", "Zile", "Reşadiye", "Almus", "Pazar", "Yeşilyurt", "Artova", "Sulusaray", "Başçiftlik"],
  },
  {
    name: "Trabzon",
    plate: "61",
    districts: [
      "Ortahisar", "Akçaabat", "Araklı", "Of", "Yomra", "Arsin", "Vakfıkebir",
      "Sürmene", "Maçka", "Beşikdüzü", "Çarşıbaşı", "Tonya", "Düzköy", "Çaykara",
      "Şalpazarı", "Hayrat", "Köprübaşı", "Dernekpazarı"
    ],
  },
  {
    name: "Tunceli",
    plate: "62",
    districts: ["Merkez", "Pertek", "Mazgirt", "Çemişgezek", "Hozat", "Ovacık", "Nazımiye", "Pülümür"],
  },
  {
    name: "Şanlıurfa",
    plate: "63",
    districts: [
      "Eyyübiye", "Haliliye", "Siverek", "Viranşehir", "Karaköprü", "Akçakale",
      "Suruç", "Birecik", "Ceylanpınar", "Harran", "Bozova", "Hilvan", "Halfeti"
    ],
  },
  {
    name: "Uşak",
    plate: "64",
    districts: ["Merkez", "Banaz", "Eşme", "Sivaslı", "Ulubey", "Karahallı"],
  },
  {
    name: "Van",
    plate: "65",
    districts: [
      "İpekyolu", "Erciş", "Tuşba", "Edremit", "Özalp", "Çaldıran", "Başkale",
      "Muradiye", "Gürpınar", "Gevaş", "Saray", "Çatak", "Bahçesaray"
    ],
  },
  {
    name: "Yozgat",
    plate: "66",
    districts: [
      "Merkez", "Sorgun", "Akdağmadeni", "Yerköy", "Boğazlıyan", "Saraykent",
      "Çekerek", "Şefaatli", "Çayıralan", "Kadışehri", "Aydıncık", "Yenifakılı", "Çandır"
    ],
  },
  {
    name: "Zonguldak",
    plate: "67",
    districts: ["Merkez", "Ereğli", "Çaycuma", "Devrek", "Kozlu", "Alaplı", "Kilimli", "Gökçebey"],
  },
  {
    name: "Aksaray",
    plate: "68",
    districts: ["Merkez", "Ortaköy", "Eskil", "Gülağaç", "Güzelyurt", "Ağaçören", "Sultanhanı", "Sarıyahşi"],
  },
  {
    name: "Bayburt",
    plate: "69",
    districts: ["Merkez", "Demirözü", "Aydıntepe"],
  },
  {
    name: "Karaman",
    plate: "70",
    districts: ["Merkez", "Ermenek", "Sarıveliler", "Ayrancı", "Kazımkarabekir", "Başyayla"],
  },
  {
    name: "Kırıkkale",
    plate: "71",
    districts: ["Merkez", "Yahşihan", "Keskin", "Delice", "Sulakyurt", "Bahşili", "Balışeyh", "Karakeçili", "Çelebi"],
  },
  {
    name: "Batman",
    plate: "72",
    districts: ["Merkez", "Kozluk", "Sason", "Beşiri", "Gercüş", "Hasankeyf"],
  },
  {
    name: "Şırnak",
    plate: "73",
    districts: ["Cizre", "Silopi", "Merkez", "İdil", "Uludere", "Beytüşşebap", "Güçlükonak"],
  },
  {
    name: "Bartın",
    plate: "74",
    districts: ["Merkez", "Ulus", "Amasra", "Kurucaşile"],
  },
  {
    name: "Ardahan",
    plate: "75",
    districts: ["Merkez", "Göle", "Çıldır", "Hanak", "Posof", "Damal"],
  },
  {
    name: "Iğdır",
    plate: "76",
    districts: ["Merkez", "Tuzluca", "Aralık", "Karakoyunlu"],
  },
  {
    name: "Yalova",
    plate: "77",
    districts: ["Merkez", "Çiftlikköy", "Çınarcık", "Altınova", "Armutlu", "Termal"],
  },
  {
    name: "Karabük",
    plate: "78",
    districts: ["Merkez", "Safranbolu", "Yenice", "Eskipazar", "Eflani", "Ovacık"],
  },
  {
    name: "Kilis",
    plate: "79",
    districts: ["Merkez", "Musabeyli", "Elbeyli", "Polateli"],
  },
  {
    name: "Osmaniye",
    plate: "80",
    districts: ["Merkez", "Kadirli", "Düziçi", "Bahçe", "Toprakkale", "Sumbas", "Hasanbeyli"],
  },
  {
    name: "Düzce",
    plate: "81",
    districts: ["Merkez", "Akçakoca", "Kaynaşlı", "Gölyaka", "Çilimli", "Yığılca", "Gümüşova", "Cumayeri"],
  },
];

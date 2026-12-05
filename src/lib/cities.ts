// Moroccan cities and towns for the delivery form. [English, Arabic]. Add a line here to add a city.
const RAW: [string, string][] = [
	['Agadir', 'أكادير'], ['Agdz', 'أكدز'], ['Ahfir', 'أحفير'], ['Aïn Harrouda', 'عين حرودة'], ['Aïn Leuh', 'عين اللوح'], ['Aït Melloul', 'آيت ملول'], ['Aït Ourir', 'آيت أورير'],
	['Akka', 'أقا'], ['Al Hoceima', 'الحسيمة'], ['Aourir', 'عوريرة'], ['Asilah', 'أصيلة'], ['Assa', 'أسا'], ['Azemmour', 'أزمور'], ['Azilal', 'أزيلال'], ['Azrou', 'أزرو'],
	['Bab Berred', 'باب برد'], ['Ben Ahmed', 'بن أحمد'], ['Ben Guerir', 'بنجرير'], ['Beni Ansar', 'بني أنصار'], ['Beni Mellal', 'بني ملال'], ['Benslimane', 'بنسليمان'], ['Berkane', 'بركان'],
	['Berrechid', 'برشيد'], ['Bhalil', 'بهليل'], ['Biougra', 'بيوكرى'], ['Boujdour', 'بوجدور'], ['Boulemane', 'بولمان'], ['Boumalne Dades', 'بومالن دادس'], ['Bouarfa', 'بوعرفة'],
	['Bouskoura', 'بوسكورة'], ['Bouznika', 'بوزنيقة'], ['Casablanca', 'الدار البيضاء'], ['Chefchaouen', 'شفشاون'], ['Chichaoua', 'شيشاوة'], ['Dakhla', 'الداخلة'], ['Dar Bouazza', 'دار بوعزة'],
	['Dcheira El Jihadia', 'الدشيرة الجهادية'], ['Demnate', 'دمنات'], ['Driouch', 'دريوش'], ['El Hajeb', 'الحاجب'], ['El Jadida', 'الجديدة'], ['El Kelaa des Sraghna', 'قلعة السراغنة'],
	['Erfoud', 'أرفود'], ['Er-Rich', 'الريش'], ['Errachidia', 'الرشيدية'], ['Essaouira', 'الصويرة'], ['Fès', 'فاس'], ['Figuig', 'فجيج'], ['Fnideq', 'الفنيدق'], ['Fquih Ben Salah', 'الفقيه بن صالح'],
	['Goulmima', 'كلميمة'], ['Guelmim', 'كلميم'], ['Guercif', 'جرسيف'], ['Had Soualem', 'حد السوالم'], ['Ifrane', 'إفران'], ['Imintanoute', 'إمنتانوت'], ['Imouzzer Kandar', 'إيموزار كندر'],
	['Imzouren', 'إمزورن'], ['Inezgane', 'إنزكان'], ['Jerada', 'جرادة'], ['Kasba Tadla', 'قصبة تادلة'], ['Kelaat M’Gouna', 'قلعة مكونة'], ['Kénitra', 'القنيطرة'], ['Khemis Zemamra', 'خميس الزمامرة'],
	['Khemisset', 'الخميسات'], ['Khenifra', 'خنيفرة'], ['Khouribga', 'خريبكة'], ['Ksar El Kebir', 'القصر الكبير'], ['Laâyoune', 'العيون'], ['Larache', 'العرائش'], ['Lahraouyine', 'لهراويين'],
	['Lqliaa', 'القليعة'], ['Marrakech', 'مراكش'], ['Martil', 'مرتيل'], ['M’diq', 'المضيق'], ['Mechra Bel Ksiri', 'مشرع بلقصيري'], ['Mediouna', 'مديونة'], ['Meknès', 'مكناس'], ['Midelt', 'ميدلت'],
	['Missour', 'ميسور'], ['Mohammedia', 'المحمدية'], ['Moulay Bousselham', 'مولاي بوسلهام'], ['Moulay Yacoub', 'مولاي يعقوب'], ['Mrirt', 'مريرت'], ['Nador', 'الناظور'], ['Nouaceur', 'النواصر'],
	['Ouarzazate', 'ورزازات'], ['Ouazzane', 'وزان'], ['Oued Zem', 'وادي زم'], ['Ouled Teima', 'أولاد تايمة'], ['Oulad Frej', 'أولاد فرج'], ['Oujda', 'وجدة'], ['Rabat', 'الرباط'],
	['Rissani', 'الريصاني'], ['Safi', 'آسفي'], ['Saïdia', 'السعيدية'], ['Salé', 'سلا'], ['Sefrou', 'صفرو'], ['Selouane', 'سلوان'], ['Settat', 'سطات'], ['Sidi Allal Tazi', 'سيدي علال التازي'],
	['Sidi Bennour', 'سيدي بنور'], ['Sidi Ifni', 'سيدي إفني'], ['Sidi Kacem', 'سيدي قاسم'], ['Sidi Rahal', 'سيدي رحال'], ['Sidi Slimane', 'سيدي سليمان'], ['Sidi Yahya El Gharb', 'سيدي يحيى الغرب'],
	['Skhirat', 'الصخيرات'], ['Skoura', 'سكورة'], ['Smara', 'السمارة'], ['Souk El Arbaa', 'سوق أربعاء الغرب'], ['Tafraout', 'تافراوت'], ['Tahannaout', 'تحناوت'], ['Tamanar', 'تامنار'],
	['Tan-Tan', 'طانطان'], ['Tangier', 'طنجة'], ['Taounate', 'تاونات'], ['Taourirt', 'تاوريرت'], ['Tarfaya', 'طرفاية'], ['Targuist', 'ترغيست'], ['Taroudant', 'تارودانت'], ['Tata', 'طاطا'],
	['Taza', 'تازة'], ['Taznakht', 'تازناخت'], ['Témara', 'تمارة'], ['Tétouan', 'تطوان'], ['Tiflet', 'تيفلت'], ['Tinghir', 'تنغير'], ['Tinejdad', 'تنجداد'], ['Tit Mellil', 'تيط مليل'],
	['Tiznit', 'تيزنيت'], ['Youssoufia', 'اليوسفية'], ['Zagora', 'زاكورة'], ['Zaio', 'زايو'], ['Zaouiat Cheikh', 'زاوية الشيخ']
];
const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const seen = new Set<string>();
export const cities = RAW.filter(([en]) => (seen.has(slug(en)) ? false : (seen.add(slug(en)), true))).map(([en, ar]) => ({ id: slug(en), en, ar }));
export const findCity = (id: string) => cities.find((c) => c.id === id);
// Search key: lower case, no accents, no apostrophes/hyphens, Arabic letters unified (أإآ=ا, ة=ه, ى=ي, no diacritics).
export const fold = (s: string) =>
	s.normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0640]/g, '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/['’\-]/g, '').replace(/\s+/g, ' ').trim();

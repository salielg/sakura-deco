import { lang } from './lang.svelte';
const d = {
	en: { seeAll: 'See all products', shop: 'Shop', shopTitle: 'Every piece,<br><em>one place.</em>', shopSub: 'Hand-cast in small batches. Pick a piece, pick a color, order in a minute.', sort: 'Sort', sNew: 'Featured', sLow: 'Price: low to high', sHigh: 'Price: high to low', from: 'from', pieces: 'pieces', none: 'Nothing here yet.', featured: 'Favorites', featuredTitle: 'Most loved <em>right now.</em>', colors: 'colors', order: 'Order now' },
	ar: { seeAll: 'شاهد كل المنتجات', shop: 'المتجر', shopTitle: 'كل القطع،<br><em>في مكان واحد.</em>', shopSub: 'مصبوبة يدويًا بكميات صغيرة. اختر القطعة واللون واطلب في دقيقة.', sort: 'ترتيب', sNew: 'المميزة', sLow: 'السعر: الأقل أولًا', sHigh: 'السعر: الأعلى أولًا', from: 'ابتداءً من', pieces: 'قطعة', none: 'لا شيء هنا بعد.', featured: 'المفضلة', featuredTitle: 'الأكثر حبًّا <em>الآن.</em>', colors: 'ألوان', order: 'اطلب الآن' }
};
export const s = () => d[lang.code];

import { dict, type Lang } from './i18n';
import type { Text } from './types';
class LangState {
	code = $state<Lang>('en');
	get t() { return dict[this.code]; }
	get dir() { return this.code === 'ar' ? 'rtl' : 'ltr'; }
	set(c: Lang) { this.code = c; try { localStorage.setItem('sakura-language', c); } catch {} }
	toggle() { this.set(this.code === 'en' ? 'ar' : 'en'); }
	load() { try { const s = localStorage.getItem('sakura-language'); if (s === 'ar' || s === 'en') this.code = s; } catch {} }
	tr = (o: Text) => o[this.code];
	other = (o: Text) => o[this.code === 'en' ? 'ar' : 'en'];
	pad = (n: number) => (this.code === 'ar' ? n.toLocaleString('ar-EG', { minimumIntegerDigits: 2, useGrouping: false }) : String(n).padStart(2, '0'));
}
export const lang = new LangState();

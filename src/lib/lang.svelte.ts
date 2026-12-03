import { dict, type Lang } from './i18n';
import type { Text } from './types';
class LangState {
	code = $state<Lang>('en');
	get t() { return dict[this.code]; }
	get dir() { return this.code === 'ar' ? 'rtl' : 'ltr'; }
	set(c: Lang) { this.code = c; try { localStorage.setItem('lang', c); } catch {} }
	toggle() { this.set(this.code === 'en' ? 'ar' : 'en'); }
	load() { try { const s = localStorage.getItem('lang'); if (s === 'ar' || s === 'en') this.code = s; } catch {} }
	tr = (o: Text) => o[this.code];
}
export const lang = new LangState();

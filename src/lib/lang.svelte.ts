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
	// Count of pieces with correct plural: Arabic has singular, dual, 3-10 and 11+ forms
	pieces = (n: number) => this.code === 'ar' ? (n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتان' : n <= 10 ? `${n} قطع` : `${n} قطعة`) : `${n} ${n === 1 ? 'piece' : 'pieces'}`;
	// Count of days with correct plural (Arabic: يوم واحد / يومان / 3-10 أيام / 11+ يومًا)
	days = (n: number) => this.code === 'ar' ? (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? `${n} أيام` : `${n} يومًا`) : `${n} ${n === 1 ? 'day' : 'days'}`;
	other = (o: Text) => o[this.code === 'en' ? 'ar' : 'en'];
	pad = (n: number) => (this.code === 'ar' ? n.toLocaleString('ar-EG', { minimumIntegerDigits: 2, useGrouping: false }) : String(n).padStart(2, '0'));
}
export const lang = new LangState();

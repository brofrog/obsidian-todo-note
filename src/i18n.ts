/**
 * Resolve Obsidian core UI strings (same keys as File Explorer).
 * Uses the app's loaded i18next catalog so labels follow the user's language.
 */
import { getLanguage } from 'obsidian';

type I18nextLike = {
	t?: (key: string, options?: Record<string, unknown>) => string;
	language?: string;
	exists?: (key: string) => boolean;
	store?: {
		data?: Record<string, Record<string, unknown>>;
	};
};

function getI18next(): I18nextLike | undefined {
	const w = window as Window & { i18next?: I18nextLike };
	return w.i18next;
}

/** Active UI language (e.g. `zh`, `zh-cn`, `en`). */
export function getUiLanguage(): string {
	try {
		const lang = getLanguage();
		if (typeof lang === 'string' && lang.length > 0) {
			return lang.toLowerCase();
		}
	} catch {
		// ignore
	}
	try {
		const fromI18n = getI18next()?.language;
		if (typeof fromI18n === 'string' && fromI18n.length > 0) {
			return fromI18n.toLowerCase();
		}
	} catch {
		// ignore
	}
	return 'en';
}

function translateKey(key: string): string | null {
	try {
		const i18next = getI18next();
		if (!i18next?.t) {
			return null;
		}
		const attempts: Array<string | undefined> = [
			key,
			// Some builds use ns:key
			key.includes(':') ? undefined : undefined,
		];
		for (const k of attempts) {
			if (!k) {
				continue;
			}
			const translated = i18next.t(k);
			if (
				typeof translated === 'string' &&
				translated.length > 0 &&
				translated !== k
			) {
				return translated;
			}
		}
	} catch {
		// Undocumented runtime API — ignore.
	}
	return null;
}

/** Flatten nested translation objects into dotted keys. */
function flattenEntries(
	value: unknown,
	prefix: string,
	out: Map<string, string>,
): void {
	if (typeof value === 'string') {
		if (prefix) {
			out.set(prefix, value);
		}
		return;
	}
	if (!value || typeof value !== 'object') {
		return;
	}
	for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
		const next = prefix ? `${prefix}.${k}` : k;
		flattenEntries(v, next, out);
	}
}

/**
 * Find a catalog key whose value exactly matches `sample`
 * (English or current-locale stock string). Searches all loaded languages
 * because Obsidian may only keep the active locale in memory.
 */
function findKeyByValue(sample: string): string | null {
	try {
		const data = getI18next()?.store?.data;
		if (!data) {
			return null;
		}
		for (const lngData of Object.values(data)) {
			if (!lngData || typeof lngData !== 'object') {
				continue;
			}
			for (const nsValue of Object.values(lngData)) {
				const flat = new Map<string, string>();
				flattenEntries(nsValue, '', flat);
				for (const [key, value] of flat) {
					if (value === sample) {
						return key;
					}
				}
			}
		}
	} catch {
		// ignore
	}
	return null;
}

/** Translate a core Obsidian i18n key; fall back to English if unavailable. */
export function coreT(key: string, fallback: string): string {
	return translateKey(key) ?? fallback;
}

/**
 * Resolve a label the same way Obsidian does:
 * 1) try candidate keys
 * 2) reverse-lookup key from known stock English/Chinese values, then translate
 * 3) locale fallback / English
 */
export function coreTKeys(
	keys: readonly string[],
	fallbackEn: string,
	fallbackZh?: string,
): string {
	for (const key of keys) {
		const hit = translateKey(key);
		if (hit) {
			return hit;
		}
	}

	const samples = [
		fallbackEn,
		fallbackEn.replace(/\.\.\.$/, '…'),
		fallbackEn.replace(/…$/, '...'),
		...(fallbackZh ? [fallbackZh] : []),
	];
	for (const sample of samples) {
		const discovered = findKeyByValue(sample);
		if (!discovered) {
			continue;
		}
		const hit = translateKey(discovered);
		if (hit) {
			return hit;
		}
	}

	const lang = getUiLanguage();
	if (fallbackZh && lang.startsWith('zh')) {
		return fallbackZh;
	}
	return fallbackEn;
}

/** Plugin-supported locale bucket: Chinese (`zh*`) or English (default). */
export type PluginLocale = 'en' | 'zh';

/**
 * Resolve plugin-owned locale: `zh*` → `zh`, everything else → `en`.
 * Default policy for this plugin’s own strings (not Obsidian core catalog).
 */
export function getPluginLocale(): PluginLocale {
	const lang = getUiLanguage().replace(/_/g, '-');
	const primary = lang.split('-')[0] ?? lang;
	return primary === 'zh' ? 'zh' : 'en';
}

/**
 * Plugin-owned string: English + Chinese; unsupported UI languages → English.
 */
export function pluginT(en: string, zh: string): string {
	return getPluginLocale() === 'zh' ? zh : en;
}

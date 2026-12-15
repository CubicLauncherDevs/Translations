import de from './locales/de-DE.json';
import en from './locales/en-US.json';
import es from './locales/es-ES.json';
import fr from './locales/fr-FR.json';
import uk from './locales/uk-UA.json';
import ja from './locales/ja-JP.json';
import ru from './locales/ru-RU.json';
import zh from './locales/zh-CN.json';

export type DictValue = string | { [key: string]: DictValue };
export type LocaleDict = Record<string, DictValue>;
export type FlatDict = Record<string, string>;

export const locales: Record<string, LocaleDict> = { en, es, fr, de, uk, ja, ru, zh };

export const localeIds: Record<string, string> = Object.fromEntries(
	Object.entries(locales).map(([code, dict]) => {
		const id = dict.id;
		return [code, typeof id === 'string' ? id : code];
	}),
);

export const idToLocale: Record<string, string> = Object.fromEntries(
	Object.entries(localeIds).map(([code, id]) => [id, code]),
);

export function resolveLocale(input: string): string | null {
	if (locales[input]) return input;
	const fromId = idToLocale[input];
	return fromId ?? null;
}

export const localeMeta = [
	{ code: 'en', label: 'English', flag: '🇬🇧' },
	{ code: 'es', label: 'Español', flag: '🇪🇸' },
	{ code: 'fr', label: 'Français', flag: '🇫🇷' },
	{ code: 'de', label: 'Deutsch', flag: '🇩🇪' },
	{ code: 'uk', label: 'Українська', flag: '🇺🇦' },
	{ code: 'ja', label: '日本語', flag: '🇯🇵' },
	{ code: 'ru', label: 'Русский', flag: '🇷🇺' },
	{ code: 'zh', label: '简体中文', flag: '🇨🇳' },
] as const;

let flatCache: Map<string, FlatDict> | null = null;

function ensureCache(): Map<string, FlatDict> {
	if (!flatCache) {
		flatCache = new Map();
	}
	return flatCache;
}

export function flatten(obj: LocaleDict, prefix = ''): FlatDict {
	const result: FlatDict = {};
	for (const key in obj) {
		// `id` y `version` son metadatos, no claves de traducción.
		if (key === 'id' || key === 'version') continue;
		const val = obj[key];
		if (typeof val === 'string') {
			result[prefix + key] = val;
		} else if (val && typeof val === 'object') {
			Object.assign(result, flatten(val, prefix + key + '.'));
		}
	}
	return result;
}

export function getFlat(locale: string): FlatDict {
	const cache = ensureCache();
	let cached = cache.get(locale);
	if (!cached) {
		const dict = locales[locale];
		cached = dict ? flatten(dict) : {};
		cache.set(locale, cached);
	}
	return cached;
}

export function interpolate(text: string, params: Record<string, string>): string {
	return text.replace(/\{(\w+)\}/g, (_, name) => params[name] ?? `{${name}}`);
}

export function getNestedValue(dict: LocaleDict, path: string[]): DictValue | undefined {
	let current: DictValue | undefined = dict;
	for (const segment of path) {
		if (current === undefined || typeof current === 'string') return undefined;
		current = current[segment];
	}
	return current;
}

export function getLocale(code: string): LocaleDict | undefined {
	return locales[code];
}

export function getLocaleVersion(dict: LocaleDict): string | undefined {
	return typeof dict.version === 'string' ? dict.version : undefined;
}

export interface LocaleProgress {
	total: number;
	translated: number;
	missing: number;
	percentage: number;
}

// Claves que pueden mantener el mismo valor que `en-US` sin contar como no
// traducidas: nombres propios, marcas, URLs, formatos de placeholder y términos
// que la comunidad de ese idioma conserva en inglés. Se declaran por idioma
// porque palabras como «Normal» o «Error» solo coinciden en algunos idiomas.
const identicalKeysByLocale: Record<string, readonly string[]> = {
	es: [
		'modpack.title',
		'migration.xmcl',
		'servers.ping',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.personalize.sizes.normal',
		'settings.launcher.generalTitle',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'settings.java.vendors.corretto',
		'settings.java.vendors.microsoft',
		'settings.java.vendors.semeru',
		'userMenu.no',
		'userMenu.accountSetup.premium',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.yggdrasilModal.errorTitle',
		'instanceView.playtimeSeconds',
		'instanceView.playtimeMinutes',
		'instanceView.playtimeHours',
		'instanceView.playtimeHoursMinutes',
		'instanceView.playtimeDays',
		'instanceView.playtimeDaysMinutes',
		'instanceView.playtimeDaysHours',
		'instanceView.playtimeDaysHoursMinutes',
		'instanceView.status.error',
		'instanceView.tabs.mods',
		'instanceView.shaders.title',
		'instanceView.downloadMods.dependencyKind.incompatible',
		'instanceView.downloadMods.compatible',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceView.downloadMods.curseForgeBeta',
		'instanceView.downloadMods.curseForgeAlpha',
		'instanceEditor.generalTitle',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.manualTab',
		'createInstance.localTab',
		'createInstance.localModpackTab',
		'createInstance.curseforgeTab',
		'tutorial.licenseName',
		'errors.title',
		'market.modVersions.compatible',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.sourceLocal',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'market.item.incompatible',
		'market.item.local',
		'market.detail.dependencies.dependencyKind.incompatible',
		'migration.sklauncher',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.vanilla.title',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'settings.minecraft.downloadProviderBmclapi',
		'userMenu.yggdrasilModal.tokenLabel',
		'optionsProfiles.editor.visual',
		'optionsProfiles.presets.vanilla.name',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'optionsProfiles.fields.guiScale_2',
		'optionsProfiles.fields.enableVsync',
		'optionsProfiles.fields.mipmapLevels',
		'optionsProfiles.fields.narrator_2',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'market.dependencies.beta',
		'market.dependencies.alpha',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
	],
	fr: [
		'modpack.title',
		'migration.xmcl',
		'servers.ping',
		'worlds.hardcore',
		'logWindow.actions',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.interface.title',
		'settings.personalize.notificationsTitle',
		'settings.personalize.position',
		'settings.storage.instanceCount',
		'settings.about.openSource',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'settings.java.vendors.corretto',
		'settings.java.vendors.microsoft',
		'settings.java.vendors.semeru',
		'updater.channel.stable',
		'sidebar.modals.versionLabel',
		'userMenu.type',
		'userMenu.accountSetup.premium',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.skinCape.capes',
		'userMenu.skinCape.cape',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.playtimeSeconds',
		'instanceView.playtimeMinutes',
		'instanceView.playtimeHours',
		'instanceView.playtimeHoursMinutes',
		'instanceView.playtimeDays',
		'instanceView.playtimeDaysMinutes',
		'instanceView.playtimeDaysHours',
		'instanceView.playtimeDaysHoursMinutes',
		'instanceView.tabs.mods',
		'instanceView.details.loader',
		'instanceView.shaders.title',
		'instanceView.console.title',
		'instanceView.downloadMods.dependencyKind.incompatible',
		'instanceView.downloadMods.versionLabel',
		'instanceView.downloadMods.compatible',
		'instanceView.downloadMods.sourceLabel',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceView.downloadMods.curseForgeAlpha',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.versionLabel',
		'createInstance.localTab',
		'createInstance.localModpackTab',
		'createInstance.localInstanceTab',
		'createInstance.curseforgeTab',
		'createInstance.filterVersionLabel',
		'createInstance.iconFilter',
		'createInstance.stepVersion',
		'tutorial.licenseName',
		'versionDownloader.stable',
		'market.modVersions.compatible',
		'market.filter.source',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.sourceLocal',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'market.item.incompatible',
		'market.item.local',
		'market.detail.installation',
		'market.detail.dependencies.dependencyKind.incompatible',
		'userMenu.skinCape.catalog.open',
		'userMenu.skinCape.catalog.tags',
		'migration.sklauncher',
		'settings.storage.instancesTitle',
		'settings.sharedStorage.categories.versions',
		'settings.sharedStorage.categories.runtimes',
		'settings.launcher.performance.presets.performance.title',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'mrpackExport.description',
		'mrpackExport.format',
		'optionsProfiles.optionCount',
		'optionsProfiles.categories.interface',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'optionsProfiles.fields.guiScale_2',
		'optionsProfiles.fields.particles_2',
		'optionsProfiles.fields.enableVsync',
		'optionsProfiles.fields.mipmapLevels',
		'optionsProfiles.fields.narrator_2',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'market.dependencies.alpha',
		'diagnostics.crash.description',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
		'crashHandler.versionLabel',
		'crashHandler.incidentLabel',
	],
	de: [
		'modpack.title',
		'migration.xmcl',
		'servers.online',
		'servers.status',
		'servers.ping',
		'worlds.hardcore',
		'settings.tabs.launcher',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.interface.fonts.theme',
		'settings.personalize.textTitle',
		'settings.personalize.position',
		'settings.personalize.sizes.normal',
		'settings.launcher.status',
		'settings.minecraft.minRam',
		'settings.minecraft.maxRam',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'settings.java.vendors.corretto',
		'settings.java.vendors.microsoft',
		'settings.java.vendors.semeru',
		'updater.channel.stable',
		'sidebar.modals.nameLabel',
		'sidebar.modals.versionLabel',
		'userMenu.server',
		'userMenu.accountSetup.offline',
		'userMenu.accountSetup.premium',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.skinCape.title',
		'userMenu.skinCape.capes',
		'userMenu.skinCape.cape',
		'userMenu.yggdrasilModal.serverLabel',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.playtimeSeconds',
		'instanceView.playtimeMinutes',
		'instanceView.playtimeHours',
		'instanceView.playtimeHoursMinutes',
		'instanceView.playtimeDays',
		'instanceView.playtimeDaysMinutes',
		'instanceView.playtimeDaysHours',
		'instanceView.playtimeDaysHoursMinutes',
		'instanceView.tabs.details',
		'instanceView.tabs.mods',
		'instanceView.tabs.screenshots',
		'instanceView.details.title',
		'instanceView.details.loader',
		'instanceView.options.screenshots',
		'instanceView.screenshots.title',
		'instanceView.downloadMods.dependencyKind.optional',
		'instanceView.downloadMods.downloads',
		'instanceView.downloadMods.versionLabel',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceView.downloadMods.curseForgeRelease',
		'instanceView.downloadMods.curseForgeBeta',
		'instanceView.downloadMods.curseForgeAlpha',
		'instanceEditor.options.title',
		'optionsProfiles.name',
		'optionsProfiles.contentPlaceholder',
		'createInstance.versionLabel',
		'createInstance.detailsTitle',
		'createInstance.localModpackTab',
		'createInstance.curseforgeTab',
		'createInstance.filterVersionLabel',
		'createInstance.sortDownloads',
		'createInstance.stepInfo',
		'createInstance.stepVersion',
		'tutorial.licenseName',
		'market.manage.status',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'market.filter.sortNameAsc',
		'market.filter.sortNameDesc',
		'market.filter.sortDownloads',
		'market.detail.sideOptional',
		'market.detail.installation',
		'market.detail.downloads',
		'market.detail.dependencies.dependencyKind.optional',
		'userMenu.skinCape.catalog.tags',
		'userMenu.skinCape.catalog.sortDownloads',
		'migration.sklauncher',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.vanilla.title',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'settings.minecraft.downloadProviderBmclapi',
		'userMenu.yggdrasilModal.tokenLabel',
		'mrpackExport.format',
		'optionsProfiles.categories.sound',
		'optionsProfiles.presets.vanilla.name',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'optionsProfiles.fields.guiScale_2',
		'optionsProfiles.fields.particles_2',
		'optionsProfiles.fields.mipmapLevels',
		'optionsProfiles.fields.narrator_2',
		'optionsProfiles.fields.narrator_3',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'shortcut.desktop',
		'errors.INST_SHORTCUT_FAILED',
		'market.dependencies.optionalSection',
		'market.dependencies.optional',
		'market.dependencies.release',
		'market.dependencies.beta',
		'market.dependencies.alpha',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
		'diagnostics.crash.loader',
		'crashHandler.versionLabel',
	],
	uk: [
		'modpack.title',
		'migration.xmcl',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'settings.java.vendors.corretto',
		'settings.java.vendors.microsoft',
		'settings.java.vendors.semeru',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.playtimeSeconds',
		'instanceView.playtimeMinutes',
		'instanceView.playtimeHours',
		'instanceView.playtimeHoursMinutes',
		'instanceView.playtimeDays',
		'instanceView.playtimeDaysMinutes',
		'instanceView.playtimeDaysHours',
		'instanceView.playtimeDaysHoursMinutes',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.curseforgeTab',
		'tutorial.licenseName',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'migration.sklauncher',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
	],
	ja: [
		'modpack.title',
		'migration.xmcl',
		'servers.ping',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'settings.java.vendors.corretto',
		'settings.java.vendors.microsoft',
		'settings.java.vendors.semeru',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.playtimeSeconds',
		'instanceView.playtimeMinutes',
		'instanceView.playtimeHours',
		'instanceView.playtimeHoursMinutes',
		'instanceView.playtimeDays',
		'instanceView.playtimeDaysMinutes',
		'instanceView.playtimeDaysHours',
		'instanceView.playtimeDaysHoursMinutes',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.curseforgeTab',
		'tutorial.licenseName',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'migration.sklauncher',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'optionsProfiles.fields.enableVsync',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
	],
	ru: [
		'migration.xmcl',
		'migration.sklauncher',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.vanilla.title',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.curseforgeTab',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
	],
	zh: [
		'migration.xmcl',
		'migration.sklauncher',
		'settings.tabs.minecraft',
		'settings.tabs.java',
		'settings.sharedStorage.categories.runtimes',
		'settings.minecraft.perf.jvmPresets.aikar.title',
		'settings.about.creditSuffix',
		'settings.java.vendors.zulu',
		'settings.java.vendors.temurin',
		'settings.java.vendors.liberica',
		'settings.java.vendors.graalvm',
		'userMenu.accountSetup.ely',
		'userMenu.accountSetup.cubicAuth',
		'userMenu.accountSetup.authinject',
		'userMenu.accountSetup.descriptions.cubicAuth',
		'userMenu.yggdrasilModal.emailPlaceholder',
		'instanceView.downloadMods.sourceModrinth',
		'instanceView.downloadMods.sourceCurseForge',
		'instanceView.downloadMods.curseForgeAlpha',
		'instanceEditor.options.title',
		'optionsProfiles.contentPlaceholder',
		'createInstance.curseforgeTab',
		'tutorial.licenseName',
		'market.filter.sourceModrinth',
		'market.filter.sourceCurseForge',
		'market.filter.tabModrinth',
		'market.filter.tabCurseForge',
		'optionsProfiles.presets.pvp.name',
		'optionsProfiles.fields.maxFps_30',
		'optionsProfiles.fields.maxFps_60',
		'optionsProfiles.fields.maxFps_90',
		'optionsProfiles.fields.maxFps_120',
		'optionsProfiles.fields.maxFps_144',
		'optionsProfiles.fields.maxFps_240',
		'optionsProfiles.fields.maxFps_260',
		'themes.builtin.lima',
		'tutorial.licenseCopyright',
		'errors.INST_SHORTCUT_FAILED',
		'market.dependencies.alpha',
		'diagnostics.crash.minecraft',
		'diagnostics.crash.java',
	],
};

const progressCache = new Map<string, LocaleProgress>();

export function getLocaleProgress(locale: string): LocaleProgress {
	const cached = progressCache.get(locale);
	if (cached) return cached;

	const reference = getFlat('en');
	const total = Object.keys(reference).length;

	if (locale === 'en' || !locales[locale]) {
		const result: LocaleProgress = { total, translated: total, missing: 0, percentage: total ? 100 : 0 };
		progressCache.set(locale, result);
		return result;
	}

	const flat = getFlat(locale);
	const identicalAllowed = new Set(identicalKeysByLocale[locale] ?? []);
	let translated = 0;
	let missing = 0;

	for (const key in reference) {
		if (!(key in flat)) {
			missing++;
		} else if (flat[key] !== reference[key] || identicalAllowed.has(key)) {
			translated++;
		}
	}

	const percentage = total ? Math.round((translated / total) * 1000) / 10 : 0;
	const result: LocaleProgress = { total, translated, missing, percentage };
	progressCache.set(locale, result);
	return result;
}

async function etagFromSerialized(locale: string, serialized: string): Promise<string> {
	const bytes = new TextEncoder().encode(serialized);
	const buffer = await crypto.subtle.digest('SHA-256', bytes);
	const hash = Array.from(new Uint8Array(buffer))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
	return `W/"${locale}-${hash.slice(0, 16)}"`;
}

export interface LocalePayload {
	/** JSON indentado con 2 espacios (cuerpo por defecto de `GET /{locale}`). */
	pretty: string;
	/** JSON indentado con tabulaciones (cuerpo de las descargas de archivo). */
	prettyTabs: string;
	/** JSON indentado del diccionario aplanado (`?flat=true`). */
	flatPretty: string;
	/** ETag débil, estable para un mismo contenido. */
	etag: string;
}

// Los diccionarios se cargan una vez por isolate y no cambian en runtime, así
// que el serializado y el ETag se calculan una sola vez por idioma.
const payloadCache = new Map<string, Promise<LocalePayload>>();

async function buildLocalePayload(locale: string, dict: LocaleDict): Promise<LocalePayload> {
	// El ETag se deriva del JSON compacto: mismo valor que antes de cachear.
	const compact = JSON.stringify(dict);
	return {
		pretty: JSON.stringify(dict, null, 2),
		prettyTabs: JSON.stringify(dict, null, '\t'),
		flatPretty: JSON.stringify(flatten(dict), null, 2),
		etag: await etagFromSerialized(locale, compact),
	};
}

export function getLocalePayload(locale: string): Promise<LocalePayload> | null {
	const dict = locales[locale];
	if (!dict) return null;

	let cached = payloadCache.get(locale);
	if (!cached) {
		cached = buildLocalePayload(locale, dict);
		payloadCache.set(locale, cached);
	}
	return cached;
}

export function resolveTranslation(
	locale: string,
	key: string,
	params: Record<string, string>,
): { value: string; localeUsed: string; interpolated: boolean } | null {
	const flat = getFlat(locale);
	const text = flat[key];

	if (text === undefined) return null;

	const interpolated = Object.keys(params).length > 0;
	return {
		value: interpolated ? interpolate(text, params) : text,
		localeUsed: localeIds[locale],
		interpolated,
	};
}

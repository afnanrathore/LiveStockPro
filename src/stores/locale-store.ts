import { createTranslator, type TranslationKey } from '@livestockpro/localization';
import type { LocaleCode, TextDirection } from '@livestockpro/shared-types';
import { localePreferenceSchema } from '@livestockpro/validation';
import { I18nManager } from 'react-native';
import { create } from 'zustand';

import { readLocalePreference, saveLocalePreference } from '@/lib/secure-tokens';

interface LocaleState {
  locale: LocaleCode;
  direction: TextDirection;
  t: (key: TranslationKey) => string;
  setLocale: (locale: LocaleCode) => void;
  hydrate: () => Promise<void>;
}

function applyNativeDirection(direction: TextDirection): void {
  const shouldUseRtl = direction === 'rtl';
  I18nManager.allowRTL(true);

  if (I18nManager.isRTL !== shouldUseRtl) {
    I18nManager.forceRTL(shouldUseRtl);
  }
}

const initial = createTranslator('en');
applyNativeDirection(initial.direction);

export const useLocaleStore = create<LocaleState>((set) => ({
  locale: initial.locale,
  direction: initial.direction,
  t: initial.t,
  setLocale: (locale) => {
    const parsed = localePreferenceSchema.parse({ locale });
    const next = createTranslator(parsed.locale);
    applyNativeDirection(next.direction);
    void saveLocalePreference(next.locale);
    set({
      locale: next.locale,
      direction: next.direction,
      t: next.t,
    });
  },
  hydrate: async () => {
    const stored = await readLocalePreference();
    if (!stored) {
      return;
    }
    const parsed = localePreferenceSchema.safeParse({ locale: stored });
    if (!parsed.success) {
      return;
    }
    const next = createTranslator(parsed.data.locale);
    applyNativeDirection(next.direction);
    set({
      locale: next.locale,
      direction: next.direction,
      t: next.t,
    });
  },
}));

/**
 * context/ThemeContext.tsx
 * Апп даяар theme + mascot уншиж, өөрчлөх context.
 * Theme соливол энэ context-с уншдаг бүх component автоматаар шинэчлэгдэнэ.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getDb } from '../../lib/db';

export type ThemeId  = 'hills' | 'village' | 'mosaic' | 'plain';
export type MascotId = 'panda' | 'unicorn';

export interface AppTheme {
  id: ThemeId;
  // Дэлгэцийн ар талын өнгө
  bgTop:    string;
  bgBottom: string;
  // Wheel-ийн арын тэнгэр өнгө
  skyTop:   string;
  skyBottom:string;
  // Сарын тэмдгийн өнгө
  periodFill:   string;
  periodBorder: string;
  // Өнөөдрийн өнгө
  todayFill:    string;
  todayBorder:  string;
  // Tab bar
  tabActive: string;
}

export const THEMES: Record<ThemeId, AppTheme> = {
  hills: {
    id: 'hills',
    bgTop: '#A8D5A2', bgBottom: '#6BBF59',
    skyTop: '#C8EAB0', skyBottom: '#90D070',
    periodFill: '#F48FB1', periodBorder: '#EC407A',
    todayFill: '#7DD8F0', todayBorder: '#29B6F6',
    tabActive: '#6BBF59',
  },
  village: {
    id: 'village',
    bgTop: '#F48FB1', bgBottom: '#F48FB1',
    skyTop: '#F5E8A0', skyBottom: '#EDD070',
    periodFill: '#F48FB1', periodBorder: '#EC407A',
    todayFill: '#7DD8F0', todayBorder: '#29B6F6',
    tabActive: '#EC407A',
  },
  mosaic: {
    id: 'mosaic',
    bgTop: '#E8D5B0', bgBottom: '#C4A882',
    skyTop: '#EDD5A8', skyBottom: '#C8A870',
    periodFill: '#F48FB1', periodBorder: '#EC407A',
    todayFill: '#A8D8EA', todayBorder: '#5BC8E8',
    tabActive: '#C4A882',
  },
  plain: {
    id: 'plain',
    bgTop: '#FFE066', bgBottom: '#FFB347',
    skyTop: '#FFF0A0', skyBottom: '#FFD050',
    periodFill: '#F48FB1', periodBorder: '#EC407A',
    todayFill: '#7DD8F0', todayBorder: '#29B6F6',
    tabActive: '#FFB347',
  },
};

export const MASCOTS: Record<MascotId, { label: string; emoji: string }> = {
  panda:   { label: 'Panda',   emoji: '🐼' },
  unicorn: { label: 'Unicorn', emoji: '🦄' },
};

interface ThemeContextValue {
  theme:     AppTheme;
  mascot:    MascotId;
  setTheme:  (id: ThemeId)  => Promise<void>;
  setMascot: (id: MascotId) => Promise<void>;
  loadPrefs: (userId: string) => Promise<void>;
  userId:    string | null;
  setUserId: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme:     THEMES.village,
  mascot:    'panda',
  setTheme:  async () => {},
  setMascot: async () => {},
  loadPrefs: async () => {},
  userId:    null,
  setUserId: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme,   setThemeState]  = useState<AppTheme>(THEMES.village);
  const [mascot,  setMascotState] = useState<MascotId>('panda');
  const [userId,  setUserIdState] = useState<string | null>(null);

  const loadPrefs = useCallback(async (uid: string) => {
    setUserIdState(uid);
    try {
      const db = await getDb();
      const row = await db.getFirstAsync<{ theme: string; mascot: string }>(
        'SELECT theme, mascot FROM user WHERE id = ?', [uid]
      );
      if (row) {
        setThemeState(THEMES[row.theme as ThemeId] ?? THEMES.village);
        setMascotState((row.mascot as MascotId) ?? 'panda');
      }
    } catch {}
  }, []);

  const setTheme = useCallback(async (id: ThemeId) => {
    setThemeState(THEMES[id]);
    if (!userId) return;
    try {
      const db = await getDb();
      await db.runAsync('UPDATE user SET theme = ? WHERE id = ?', [id, userId]);
    } catch {}
  }, [userId]);

  const setMascot = useCallback(async (id: MascotId) => {
    setMascotState(id);
    if (!userId) return;
    try {
      const db = await getDb();
      await db.runAsync('UPDATE user SET mascot = ? WHERE id = ?', [id, userId]);
    } catch {}
  }, [userId]);

  return (
    <ThemeContext.Provider value={{
      theme, mascot, setTheme, setMascot, loadPrefs, userId, setUserId: setUserIdState,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}

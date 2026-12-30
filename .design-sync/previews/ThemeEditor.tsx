import { ThemeEditor, type AppTheme } from 'kipitidy';
import { useState } from 'react';

export const Default = () => {
  const [theme, setTheme] = useState<AppTheme>({ accent: '#15803d', accentDark: '#4ade80', tint: '#166534', radius: 'large' });
  return <div className="w-[46rem] space-y-8"><ThemeEditor value={theme} onChange={setTheme} /></div>;
};
export const Narrow = () => {
  const [theme, setTheme] = useState<AppTheme>({});
  return <div className="w-80 space-y-8"><ThemeEditor value={theme} onChange={setTheme} labels={{ preset_own: 'kipitiny' }} /></div>;
};

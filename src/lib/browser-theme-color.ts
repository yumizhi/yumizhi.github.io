export const browserThemeColors = { light: '#ffffff', dark: '#0e0e11' } as const;

export function syncBrowserThemeColor(theme: string) {
  const override = document.getElementById('theme-color-override');
  if (theme !== 'dark' && theme !== 'light') {
    document.documentElement.dataset.themePreference = 'system';
    override?.remove();
    return;
  }

  document.documentElement.dataset.themePreference = theme;
  const meta = override ?? document.createElement('meta');
  meta.id = 'theme-color-override';
  meta.setAttribute('name', 'theme-color');
  meta.setAttribute('content', browserThemeColors[theme]);
  // The browser uses the first theme-color whose media condition matches.
  if (!override) document.head.prepend(meta);
}

export const initialThemeColorScript = `try {
  var theme = localStorage.getItem('theme');
  var colors = ${JSON.stringify(browserThemeColors)};
  if (theme === 'dark' || theme === 'light') {
    document.documentElement.dataset.themePreference = theme;
    var meta = document.createElement('meta');
    meta.id = 'theme-color-override';
    meta.name = 'theme-color';
    meta.content = colors[theme];
    document.head.prepend(meta);
  }
} catch {}`;

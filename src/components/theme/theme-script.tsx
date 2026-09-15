const themeScript = `try{var t=localStorage.getItem('base.theme.v1');var d=t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.dataset.theme=d?'dark':'light'}catch{}`;

export function ThemeScript() {
  return <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeScript }} />;
}

import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ocean: '#0878bd', deep: '#07517e', ice: '#e9f7ff' }, boxShadow: { soft: '0 12px 35px rgba(5,70,110,.10)' } } }, plugins: [] } satisfies Config;

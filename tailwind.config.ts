import type {Config} from 'tailwindcss'
export default {
  content:['./src/**/*.{ts,tsx}'],
  theme:{extend:{
    colors:{deep:'var(--deep)',dark:'var(--dark)',teal:'var(--teal)',gold:'var(--gold)',bronze:'var(--bronze)',ink:'var(--ink)',muted:'var(--muted)',paper:'var(--paper)',mint:'var(--mint)',line:'var(--line)',error:'var(--error)'},
    fontFamily:{sans:['Varela','system-ui','sans-serif'],heading:['Flamante','Varela','sans-serif'],editorial:['Playfair','Georgia','serif']}
  }},
  plugins:[]
} satisfies Config

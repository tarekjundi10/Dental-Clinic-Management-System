import { mkdirSync, copyFileSync, writeFileSync, rmSync } from 'node:fs'
import { firebaseConfig } from './public-config.mjs'

// Ship only the known browser assets. Never copy .env or workspace files.
const output = new URL('./dist/', import.meta.url)
const manual = process.argv.includes('--manual')
const config = firebaseConfig()
if (!config) throw new Error('Set FIREBASE_API_KEY to the Firebase browser key before building.')
if (!manual) {
  const functions = new URL('./netlify/functions/', import.meta.url)
  mkdirSync(functions, {recursive:true})
  copyFileSync(new URL('./public-config.mjs', import.meta.url), new URL('public-config.mjs', functions))
}
mkdirSync(output, {recursive:true})
rmSync(new URL('firebase-config.json', output), {force:true})
for (const file of ['index.html','app.js','clinic.js','operations.js','firebase.mjs','studio.jpg','styles.css','_headers']) {
  copyFileSync(new URL('./web/'+file, import.meta.url), new URL(file, output))
}
// Netlify Drop serves static files only. Git builds use the function instead.
if (manual) writeFileSync(new URL('firebase-config.json', output), JSON.stringify(config))

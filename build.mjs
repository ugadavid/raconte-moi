import fs from 'node:fs'
import { build } from 'esbuild'

const pkg = 'node_modules/@excalidraw/excalidraw/dist/prod'
fs.rmSync('dist',{recursive:true,force:true})
fs.mkdirSync('dist')
// Liberation 1.05 is a legacy fallback with different redistribution terms.
fs.cpSync(pkg+'/fonts','dist/fonts',{recursive:true,filter:path=>!path.endsWith('Liberation')})
for (const name of ['index.html','atelier.css']) fs.copyFileSync('web/'+name,'dist/'+name)
fs.copyFileSync(pkg+'/index.css','dist/engine.css')
const bundle = await build({
  entryPoints:['web/main.jsx'], outdir:'dist', bundle:true, format:'esm',
  splitting:true, conditions:['production'], minify:true, metafile:true,
  define:{'process.env.NODE_ENV':'"production"',RECETTE:String(process.argv.includes('--recette'))}, legalComments:'eof'
})
const read = path => fs.readFileSync(path,'utf8')
let notices = fs.readdirSync('notices').map(n=>read('notices/'+n))
const dirs = new Set()
for (const src of Object.keys(bundle.metafile.inputs)) {
  const match = src.match(/^.*node_modules\/(?:@[^/]+\/)?[^/]+/)
  if (match) dirs.add(match[0])
}
for (const dir of [...dirs].sort()) {
  const p = JSON.parse(read(dir+'/package.json'))
  const files = fs.readdirSync(dir).filter(n=>/^(licen[cs]e|notice|copyright)(\.|$)/i.test(n) && fs.statSync(dir+'/'+n).isFile())
  notices.push([p.name+' '+p.version+' • '+(p.license||''), ...files.map(n=>read(dir+'/'+n))].join('\n'))
}
fs.writeFileSync('dist/notices.txt',notices.join('\n\n------------------\n\n'))

import {build} from 'esbuild'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {digest} from './guard.js'

const read=f=>fs.readFileSync(f,'utf8')

// The only recipe for the two offline pages. The browser check, the dev watcher
// and the Pages workflow all bundle from here, so the site never repeats these steps.
export async function bundle(){
 const output=await build({entryPoints:['src/main.ts'],bundle:true,write:false,minify:true,legalComments:'inline',metafile:true})
 const license=read('node_modules/three/LICENSE')+'\n'+read('src/brush-license.txt')+'\n'+read('src/quill-license.txt')
 const html=read('src/index.html').replace('/*PAPER*/',fs.readFileSync('src/vellum.jpg').toString('base64')).replace('/*STYLE*/',()=>read('src/style.css')).replace('/*APP*/',()=>output.outputFiles[0].text.replaceAll('</script','<\\/script'))+'\n<!--\n'+license+'\n-->'
 const story=html.replace('<body>','<body data-volume>').replace('活点地图 · 纸上霍格沃茨','活点地图之魔法石 · 第一学年')
 return {html,story,hash:digest(html).slice(0,16)}
}

// node tools/bundle.js <dir> writes the school map as <dir>/index.html for static hosting.
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const dir=process.argv[2]
 if(!dir)throw Error('Usage: node tools/bundle.js <output directory>')
 const {html,hash}=await bundle()
 fs.mkdirSync(dir,{recursive:true})
 fs.writeFileSync(dir+'/index.html',html)
 console.log(JSON.stringify({file:dir+'/index.html',hash,bytes:Buffer.byteLength(html)}))
}

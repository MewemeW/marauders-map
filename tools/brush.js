import {englishLines} from '../src/vow.js'
import {events} from '../src/chronicle.js'
import {castAt} from '../src/signatories.js'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const names=events.flatMap(e=>[...castAt(e,false),...e.other?castAt(e,true):[]])
fs.mkdirSync('.cache',{recursive:true})
const dir='../活点地图·当前版存档/christmas/'
execFileSync('clang',['-fobjc-arc','-framework','Foundation','-framework','CoreGraphics','-framework','CoreText','tools/brush.m','-o','.cache/brush'])
const glyphs=execFileSync('.cache/brush',[dir+'Brush.ttf',[...new Set(names.join(''))].join('')],{encoding:'utf8'})
fs.writeFileSync('src/brush.json',glyphs+'\n')
fs.copyFileSync(dir+'Brush.txt','src/brush-license.txt')
const quill=execFileSync('.cache/brush',[dir+'Pen.ttf',[...new Set(englishLines.join(' '))].join('')],{encoding:'utf8'})
fs.writeFileSync('src/quill.json',quill+'\n')
fs.copyFileSync(dir+'Pen.txt','src/quill-license.txt')

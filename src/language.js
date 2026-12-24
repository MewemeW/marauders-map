import {supporting} from "./signatories.js"
import {chinese} from './plans.js'
import {places} from './site.js'
import {passages,titles} from './network.js'
import {events} from './chronicle.js'
import {storyEnglish} from './english.js'
const words=new Map(supporting)
function pair(keys,values){
 const en=values.split('|')
 if(keys.length!==en.length)throw Error('Translation length: '+keys[0])
 keys.forEach((key,i)=>words.set(key,en[i]))
}
pair(Object.values(places).map(p=>p[0]),'Hogwarts Castle|Arch Bridge|Viaduct|Clock Tower Courtyard|Quidditch Pitch|Greenhouses|Black Lake|Lakeside Path|Boathouse|Hogsmeade Station|School Gates|Hagrid’s Hut|Forbidden Forest|North Path|Forest Path|Spider Hollow|Centaur Glade|Whomping Willow|Hogsmeade|Honeydukes|Hog’s Head|Shrieking Shack|Three Broomsticks|Pumpkin Patch|Flying Lawn')
const floors=[
 'Potions|Storeroom|Hufflepuff West Dorm|Slytherin West Dorm|Slytherin North Dorm|Slytherin Common Room|Hufflepuff Common Room|Hufflepuff East Dorm|Barrel Room|Pantry|Cold Store|Washroom|Boiler Room|Vault',
 'Staff Room|Reception|Small Hall|Changing Room|Porter’s Lodge|Waiting Hall|Cloakroom|Entrance Hall|Parlour|Staff Lounge|Archives|Reception Room|Assembly Hall|Garden Hall',
 'Transfiguration|Practice Room|History of Magic|Map Room|Study|Seminar Room|Tutor’s Room|Classroom|Muggle Studies|Workshop|Staff Room|Classroom|Defence Against the Dark Arts|Equipment Store',
 'Hospital Wing|Infirmary|Matron’s Office|Recovery Room|Office|Study|Defence Office|Myrtle’s Bathroom|Ward|Dispensary|Classroom|Practice Room|Study|Bathroom',
 'Trophy Room|Armour|Gallery|Archives|Forbidden Corridor|Charms|Practice Room|Storeroom|Antiquities|Exhibition Hall|Seminar Room|Classroom|Practice Room|Tutor’s Room',
 'Library|Reading Room|Restricted Section|Stacks|Study|Unused Classroom|Manuscripts|Archives|Periodicals|Catalogue|Scriptorium|Reading Room|Study|Reference Room',
 'Tutor’s Room|Study|Music Room|Rehearsal Room|Prefects’ Bathroom|Linen Room|Bathroom|Office|Practice Room|Seminar Room|Arithmancy|Study|Ancient Runes|Classroom',
 'Study|Staff Room|Staff Room|Study|Studio|Office|Office|Staff Room|Study|Seminar Room|Charts|Study|Star Charts|Instrument Room',
 'Study|Gallery|Tutor’s Room|Ravenclaw Common Room|Divination|Study|Room of Requirement|Gallery|Ravenclaw Entrance|Study|Gryffindor Common Room|Portraits|Headmaster’s Entrance|Astronomy Stairs'
]
chinese.forEach((row,i)=>pair(row,floors[i]))
pair(titles,'B1 · Dungeons|G · Entrance & Great Hall|1F · Classrooms|2F · Hospital Wing|3F · Forbidden Corridor|4F · Library|5F · Prefects’ Bathroom|6F · Studies|7F · Gryffindor Tower|Below · Chambers')
pair(passages.flatMap(p=>p.slice(2)),'One-Eyed Witch → Honeydukes|Third floor to the cellar|Whomping Willow → Shrieking Shack|Lift the flap beneath the roots|Myrtle’s Bathroom → Chamber of Secrets|Through the pipe under the sink|Forbidden Corridor → Mirror of Erised|Six obstacles below the trapdoor|Room of Requirement → Hog’s Head|Opens in a later year|Behind the mirror · collapsed|Only the entrance is known. Four other routes to the village are uncharted.')
pair([...new Set(events.map(e=>e.date))],'1 September 1991|September 1991|31 October 1991|November 1991|25 December 1991|26 December 1991|27 December 1991|Winter term 1992|Spring 1992|Late spring 1992|A few days later|June 1992|June 1992 · Three days later|June 1992 · Leaving feast|June 1992 · Departure')
pair(events.filter(e=>e.aside).map(e=>e.aside),'The locked corridor|A new Seeker|Filch searches the trophies|Hermione is unaware|Snape heads upstairs|After the match|Filch at the door|Behind the door|Ron in hospital|Ron in the ward|The guard dog|Ron on the chessboard|The way back|Hermione returns for Ron')
for(const [c,chapter] of storyEnglish.entries()){
 for(const e of events.filter(e=>e.c===c)){
   words.set(e.chapter,chapter.title)
   const [title,text]=chapter.scenes[e.i]
   words.set(e.title,title);words.set(e.text,text)
 }
}
const groups=`
活点地图|Marauder’s Map
船 屋|Boathouse
霍格莫德站|Hogsmeade
打人柳下的密道|Beneath the Willow
校地卷 · 霍格沃茨全图|HOGWARTS · SCHOOL GROUNDS
活点地图 · 纸上霍格沃茨|Marauder’s Map · Paper Hogwarts
活点地图之魔法石 · 第一学年|Philosopher’s Stone · Year One
魔法石编年史|Philosopher’s Stone
点击签名突出足迹|Select a name to highlight its tracks
点签名突出足迹，再点取消 ✦ 行迹及未注明的房间位置为推演|Select a name to highlight tracks. Routes and some room locations are inferred.
篇章|Chapter
场景|Scene
返回地图|Back to map
看行迹|Route
看现场|Scene
上一幕|Previous scene
下一幕|Next scene
学年时间轴|Timeline
播放|Play
暂停|Pause
重读|Replay
回到本幕|Back to scene
光色|Lighting
开始或停止自动昼夜循环|Toggle the day and night cycle
昼夜|Cycle
白昼|Day
黄昏|Dusk
月夜|Night
城堡内部|Castle Interior
秘密通道|Secret Passages
进入密道|Take passage
潜入地下|Descend
地下穿行|Underground
走进门厅|Walk inside
走出城堡|Walk outside
走上楼梯|Climb stairs
走下楼梯|Descend stairs
选目的地|Destination
魔法石|Year One
城堡视图|Castle views
俯视|Plan
斜剖|Section
整堡|Castle
逐层|Floors
剖景|Cutaway
隐去房名|Hide labels
标注房名|Show labels
整堡局部放大|Castle details
楼层|Floors
上一段|Previous leg
下一段|Next leg
合上索引|Close
校 地 索 引|Places
找房间、庭院或校外地点|Find a room, court or landmark
查找地点|Search places
三人同行|Party of three
方向键行走 · / 选择目的地 · Esc 返回|Arrows to walk · / Destination · Esc to exit
隐藏地名|Hide places
校地按旧图方位推算，参见左下比例尺。剖景展开了部分翼楼。右键拖动旋转，滚轮缩放。|The grounds follow the old map. Some wings fold out. Right-drag to rotate and scroll to zoom.
地图工具|Map controls
全景|Overview
跟随足迹|Follow
重播|Replay
校地|Grounds
校地近览|Explore
掠夺者|Marauder
守林人|Keeper
巡夜人|Patrol
选择掠夺者的目的地|Send the Marauder to…
让掠夺者去这里|Send here
选择目的地|Choose destination
到达|Arrived
未找到地点。|No matching places.
掀开打人柳翻板|Open the Willow passage
地底夹页|Underground
西翼|West Wing
主塔|Keep
东翼|East Wing
东塔|East Tower
地牢|Dungeons
湖岸|Lakeside
本层|Floor
去宿舍|Dormitory
进校长室|Office
回入口|Entrance
休息室|Common Room
上楼|Up
下楼|Down
进入门厅|Enter
返回|Back
点击房间继续行走|Select a room to continue
树根下|Beneath the roots
点房间细看 · 点空白回剖景|Select a room · Click outside to return
点房间细看 · 缩放看整堡细节|Pick a room · Zoom for detail
点房间进入 · 点空白回剖景|Enter a room · Click outside to return
点空白返回|Click outside to return
2F 接西廊|2F west gallery
5F 接高架桥|5F viaduct
纸页下方 · 地下石阶|Below the paper · Stone steps
跟随掠夺者 · 点全景返回|Following · Overview to return
滑动平移 · 双指缩放 · 点脚印跟随|Pan · Pinch · Tap tracks to follow
方向键或 WASD 行走 · / 选择目的地|Arrows or WASD to walk · / Destination
礼堂|Great Hall
厨房|Kitchens
中央楼梯|Central Staircase
西塔|West Tower
天文塔|Astronomy Tower
拉文克劳|Ravenclaw
大理石楼梯|Marble Stairs
东南塔|Southeast Tower
北塔|North Tower
橡木大门|Oak Doors
前庭|Forecourt
独眼女巫|One-Eyed Witch
镜后通道|Mirror Passage
猫头鹰棚屋|Owlery
拉文克劳旋梯|Ravenclaw Stairs
北塔旋梯|North Tower Stairs
校长室|Headmaster’s Office
格兰芬多宿舍|Gryffindor Dormitory
拉文克劳宿舍|Ravenclaw Dormitory
密室|Chamber of Secrets
蛇纹水池|Serpent Sink
魔鬼网|Devil’s Snare
飞钥匙室|Winged Keys
巨型棋盘|Chessboard
巨怪室|Troll Room
魔药谜题|Potion Riddle
厄里斯魔镜|Mirror of Erised
大楼梯|Grand Staircase
大图书馆|Library
格兰芬多|Gryffindor
斯莱特林|Slytherin
赫奇帕奇|Hufflepuff
女厕所|Girls’ Bathroom
麦格的办公室|McGonagall’s Office
盔甲廊|Armour Gallery
礼堂旁的小屋|Antechamber
塔楼走廊|Tower Corridor
哈利·波特|Harry Potter
罗恩·韦斯莱|Ron Weasley
赫敏·格兰杰|Hermione Granger
纳威·隆巴顿|Neville Longbottom
米勒娃·麦格|Minerva McGonagall
鲁伯·海格|Rubeus Hagrid
阿不思·邓布利多|Albus Dumbledore
珀西·韦斯莱|Percy Weasley
西弗勒斯·斯内普|Severus Snape
德拉科·马尔福|Draco Malfoy
阿格斯·费尔奇|Argus Filch
奎里纳斯·奇洛|Quirinus Quirrell
弗雷德·韦斯莱|Fred Weasley
乔治·韦斯莱|George Weasley
皮皮鬼|Peeves
路威|Fluffy
牙牙|Fang
费伦泽|Firenze
洛丽丝夫人|Mrs Norris
查理的朋友|Charlie’s friends
`
for(const row of groups.trim().split('\n')){
 const [zh,en]=row.split('|');words.set(zh,en)
}
export let english=false
export const translate=s=>words.get(s?.replace(/\s+/g,' ').trim())??s
export const t=s=>english?translate(s):s
const labels=[]
export function onLanguageChange(redraw){labels.push(redraw)}
export function setupLanguage(onChange){
 const page=document.documentElement
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
   const node=walker.currentNode
   if(node.parentElement.tagName==='SCRIPT'||!/\p{Script=Han}/u.test(node.nodeValue))continue
   const original=node.nodeValue
   labels.push(()=>{node.nodeValue=t(original)})
 }
 const title=document.title
 for(const el of document.querySelectorAll('[title],[aria-label],[placeholder]')){
   for(const attr of ['title','aria-label','placeholder']){
     const original=el.getAttribute(attr)
     if(original)labels.push(()=>el.setAttribute(attr,t(original)))
   }
 }
 function apply(){
   page.lang=english?'en':'zh-CN'
   document.title=t(title)
   for(const label of labels)label()
   for(const button of document.querySelectorAll('.language')){
     button.textContent=english?'中文':'EN'
     button.title=english?'切换至中文':'Switch to English'
   }
 }
 try{english=localStorage.getItem('atlas.language')==='en'}catch{}
 for(const button of document.querySelectorAll('.language'))button.onclick=()=>{
   english=!english
   try{localStorage.setItem('atlas.language',english?'en':'zh-CN')}catch{}
   apply();onChange()
 }
 apply()
}

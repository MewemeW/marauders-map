// Short cast captions in the book, full signatures on the paper.
const full={
 哈利:'哈利·波特',罗恩:'罗恩·韦斯莱',赫敏:'赫敏·格兰杰',纳威:'纳威·隆巴顿',
 麦格:'米勒娃·麦格',海格:'鲁伯·海格',邓布利多:'阿不思·邓布利多',珀西:'珀西·韦斯莱',斯内普:'西弗勒斯·斯内普',
 马尔福:'德拉科·马尔福',费尔奇:'阿格斯·费尔奇',奇洛:'奎里纳斯·奇洛',弗雷德:'弗雷德·韦斯莱',乔治:'乔治·韦斯莱'
}
const trio='哈利、罗恩、赫敏',four=trio+'、纳威'
const groups={'韦斯莱兄弟':'弗雷德、乔治','三人组':trio,'四名学生':'哈利、赫敏、纳威、马尔福','四名新生':four,'新生们':four,'一年级新生':four,'格兰芬多新生':trio,'全校师生':trio,'留校师生':'哈利、罗恩、弗雷德、乔治'}
const other={'4:E':'路威','2:G':'麦格','4:A':'费尔奇','3:N':'赫敏','hut':'海格、'+trio,'5:A':'费尔奇','5:F':'哈利','3:A':'罗恩','trial2':'罗恩'}
export function principals(e,branch){
 if(!branch&&e.title==='南瓜灯下')return [full.哈利,full.罗恩,full.奇洛]
 const names=(e.id==='lake'||e.id==='dock')?four+'、海格':branch?(e.aside.startsWith('斯内普')?'斯内普':e.aside.startsWith('赫敏折返')?'赫敏、罗恩':other[e.other]):e.cast
 return names.split('、').flatMap(n=>(groups[n]||n).split('、')).map(n=>full[n]||n)
}

// These assignments stage the cohorts in the scene, not an official seating plan.
const classmates=[
 ['西莫·斐尼甘','Seamus Finnigan'],['迪安·托马斯','Dean Thomas'],
 ['拉文德·布朗','Lavender Brown'],['帕瓦蒂·佩蒂尔','Parvati Patil'],
 ['德拉科·马尔福','Draco Malfoy'],['文森特·克拉布','Vincent Crabbe'],
 ['格雷戈里·高尔','Gregory Goyle'],['潘西·帕金森','Pansy Parkinson']
]
export const supporting=[...classmates,['奥利弗·伍德','Oliver Wood'],['霍琦夫人','Madam Hooch'],['菲利乌斯·弗立维','Filius Flitwick'],['庞弗雷夫人','Madam Pomfrey'],['欧文·里德','Owen Reed'],['艾达·贝尔','Ada Bell'],['利奥·韦尔','Leo Vale'],['梅·哈特','May Hart']]
const pupils=classmates.map(([name])=>name)
const year=[...four.split('、'),...pupils]
const feast=[...year,'麦格','斯内普','邓布利多','珀西','弗雷德','乔治']
const company={
 '橡木大门':year,'等候分院':pupils,'帽檐下的选择':feast,'一条禁令':feast,
 '肖像后的炉火':['纳威',...pupils.slice(0,4)],'第一夜':['纳威',...pupils.slice(0,2)],
 '第一堂魔药课':[...year],'记忆球':['霍琦夫人',...year],
 '盔甲倒下':['哈利','赫敏'],'又一声警报':four.split('、'),
 '一根羽毛':['菲利乌斯·弗立维','哈利','纳威',pupils[0],pupils[1]],
 '南瓜灯下':feast.filter(n=>n!=='赫敏'),'地牢警报':feast.filter(n=>n!=='赫敏'),
 '脱离队伍':['珀西','纳威',...pupils.slice(0,4)],'一个谎言':['哈利','罗恩','斯内普','奇洛'],
 '第一场比赛':['斯内普','奇洛','奥利弗·伍德','弗雷德','乔治'],
 '圣诞大餐':['珀西','邓布利多','麦格','海格'],'失踪的徽章':['哈利','罗恩'],
 '盔甲前的岔路':['斯内普','费尔奇'],'塔顶交接':['艾达·贝尔','利奥·韦尔','梅·哈特'],'走廊里的争执':['哈利','赫敏'],'皮皮鬼让路':['皮皮鬼'],
 '三天以后':['庞弗雷夫人'],'给纳威的十分':['纳威',...feast],'回程车票':['纳威',...pupils,'珀西','弗雷德','乔治']
}
export function castAt(e,branch=false){
 const main=principals(e,branch)
 const extra=branch?[]:e.id==='lake'||e.id==='dock'?pupils:company[e.title]||[]
 const names=[...new Set([...main,...extra.map(n=>full[n]||n)])]
 return names.map(n=>n==='查理的朋友'?'欧文·里德':n)
}

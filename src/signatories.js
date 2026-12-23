// Short cast captions in the book, full signatures on the paper.
const full={
 哈利:'哈利·波特',罗恩:'罗恩·韦斯莱',赫敏:'赫敏·格兰杰',纳威:'纳威·隆巴顿',
 麦格:'米勒娃·麦格',海格:'鲁伯·海格',邓布利多:'阿不思·邓布利多',珀西:'珀西·韦斯莱',斯内普:'西弗勒斯·斯内普',
 马尔福:'德拉科·马尔福',费尔奇:'阿格斯·费尔奇',奇洛:'奎里纳斯·奇洛',弗雷德:'弗雷德·韦斯莱',乔治:'乔治·韦斯莱'
}
const trio='哈利、罗恩、赫敏',four=trio+'、纳威'
const groups={'韦斯莱兄弟':'弗雷德、乔治','三人组':trio,'四名学生':'哈利、赫敏、纳威、马尔福','四名新生':four,'新生们':'哈利、罗恩','一年级新生':four,'格兰芬多新生':trio,'全校师生':trio,'留校师生':'哈利、罗恩、弗雷德、乔治'}
const other={'4:E':'路威','2:G':'麦格','4:A':'费尔奇','3:N':'赫敏','hut':'海格、'+trio,'5:A':'费尔奇','5:F':'哈利','3:A':'罗恩','trial2':'罗恩'}
export function castAt(e,branch){
 const names=branch?(e.aside.startsWith('斯内普')?'斯内普':e.aside.startsWith('赫敏折返')?'赫敏、罗恩':other[e.other]):e.cast
 return names.split('、').flatMap(n=>(groups[n]||n).split('、')).map(n=>full[n]||n)
}

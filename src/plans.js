// Local chronicle.ts floor register, with its tower corrections and A–N keys.
const chinese=['魔药课|储藏|宿舍|宿舍|宿舍|斯莱特林|赫奇帕奇|宿舍|木桶|食品室|冷库|洗涤间|锅炉|金库','教工室|接待|小礼堂|更衣室|门房|等候厅|衣帽间|前厅|会客厅|教工休息室|档案|会客室|集会厅|花园厅','变形术|练习室|魔法史|地图室|自习室|研讨室|导师室|教室|麻瓜研究|工坊|教工室|教室|黑魔法防御|器材室','校医院|医务室|护士长室|康复室|办公室|自习室|防御术办公室|桃金娘盥洗室|病房|药房|教室|练习室|自习室|盥洗室','奖品陈列室|盔甲|长廊|档案|禁廊|魔咒课|练习室|储藏|古物|展厅|研讨室|教室|练习室|导师室','图书馆|阅览室|禁书区|书库|自习室|闲置教室|手稿|档案|期刊|目录|抄写室|阅览室|自习室|参考室','导师室|自习室|音乐室|排练厅|级长浴室|布草间|盥洗室|办公室|练习室|研讨室|算术占卜|自习室|古代如尼文|教室','自习室|教工室|教工室|自习室|工作室|办公室|办公室|教工室|自习室|研讨室|图表|自习室|星图|仪器室','自习室|长廊|导师室|北厅|自习室|自习室|有求必应屋|长廊|拉文克劳入口|自习室|格兰芬多|肖像|校长室入口|天文塔楼梯'].map(s=>s.split('|'))
const levels=['地下室','门厅与礼堂','教学区','校医院','禁廊','图书馆','级长浴室','书房','格兰芬多塔']
const plans=[
 // Underground vaults and lake-side cells
 {rooms:[[284,300],[524,216],[1100,211],[1360,310],[144,652],[408,770],[631,713],[1412,645],[150,470],[1260,535],[1022,482],[1110,650],[786,239],[570,451]],
 pts:{S:[785,465],a:[401,418],b:[405,590],c:[820,634],d:[1024,328],e:[1250,397],g:[806,817],T:[1090,819]},
 paths:'A a B;I a b E;b F;b G;a N S M;S c g T;T L K S;K J e D;e d C;d S;J H;L J',stairs:'b d g',width:36},
 // The oak doors open into the entrance, then east into the Great Hall
 {rooms:[[306,262],[544,253],[1056,258],[1290,258],[312,742],[545,741],[1334,691],[1350,512],[148,504],[535,490],[727,227],[873,227],[1440,364],[1080,514]],
 pts:{S:[800,456],a:[308,380],b:[538,380],c:[800,380],d:[1062,380],e:[1290,380],h:[308,612],i:[538,612],g:[800,767],T:[1080,770],z:[800,912],Z:[606,912]},
 paths:'A a b c d e D;B b J i F;I a h E;h i S;c S g T;K c L;C d N;M e H G;N H;g z Z',stairs:'a e',width:55},
 // West teaching cloister, east transept
 {rooms:[[260,242],[518,242],[953,209],[1287,252],[260,788],[519,788],[963,811],[1345,771],[121,513],[398,513],[769,231],[769,791],[1451,462],[1169,561]],
 pts:{S:[767,511],a:[260,374],b:[518,374],c:[260,654],d:[518,654],e:[518,511],f:[260,511],g:[962,356],h:[966,664],i:[1142,356],k:[1350,562]},
 paths:'A a b B;a f c d e b;c E;d F;I f J e S;K S L;S g i D;g C;S h G;h N k H;k M;i N',stairs:'f g k',width:33},
 // Long infirmary gallery and detached washroom spur
 {rooms:[[271,249],[587,250],[855,249],[1117,250],[422,782],[710,766],[954,662],[1380,787],[148,590],[414,588],[660,590],[1165,587],[1391,268],[1410,506]],
 pts:{S:[795,431],a:[271,430],b:[590,431],c:[1107,431],d:[1302,430],e:[276,587],f:[541,589],g:[1280,683]},
 paths:'A a b S c d M;B b;C S;D c;a e I;e J f K;J E;K F;S G;L c;d N g H;L g',stairs:'a g',width:45},
 // Gallery on the west, single dead end to the trapdoor
 {rooms:[[332,250],[590,249],[997,229],[1277,305],[1374,786],[435,773],[715,806],[1030,798],[130,417],[215,645],[735,412],[941,560],[1454,480],[504,537]],
 pts:{S:[756,588],a:[309,425],b:[491,381],c:[962,384],d:[1247,478],e:[1144,654],f:[440,638],u:[1153,266]},
 paths:'I a A;a b B;a J f F;f N b;b K S G;K c C;c u D;D d M;d e E;e H;L e;S L',stairs:'b d',width:36},
 // North library range; the west side and spine meet in front of the unused room
 {rooms:[[327,242],[579,242],[1047,241],[1314,241],[249,795],[520,802],[1025,804],[1326,789],[138,443],[144,634],[690,533],[943,534],[1447,471],[1315,617]],
 pts:{S:[814,657],a:[327,398],b:[579,398],c:[814,398],d:[1047,398],e:[1314,398],f:[317,550],g:[317,690],h:[520,690],i:[814,690],k:[1030,688],m:[1314,533]},
 paths:'A a b c d e D;B b;C d;e m M;m N H;N k G;k i S;c S;K S L;I f J;a f g h i;g E;h F',stairs:'f m',width:40},
 // Two bath courts linked by a bent promenade
 {rooms:[[318,247],[682,219],[1081,222],[1374,295],[365,741],[740,799],[1136,788],[1395,640],[128,466],[539,406],[856,370],[919,676],[1455,451],[610,643]],
 pts:{S:[770,525],a:[319,408],b:[325,534],c:[611,528],d:[1110,383],e:[1269,458],f:[1133,602]},
 paths:'I a A;a J c b a;b E;c N F;B J;c S K d C;d e D;e M;e f H;f G;f L S',stairs:'c e',width:32},
 // Observatory causeway and stepped rows of studies
 {rooms:[[182,309],[451,228],[821,230],[1206,247],[381,791],[662,727],[1051,810],[1374,773],[159,593],[516,523],[680,375],[876,595],[1399,424],[1128,509]],
 pts:{S:[764,494],a:[360,379],b:[358,649],c:[659,508],d:[1008,347],e:[1101,673],f:[1276,618]},
 paths:'A a B;a b I;b E;b J c K;K C;c S;S L e G;e f H;f M;N f;S d D;d N;c F',stairs:'a e d',width:27},
 // Tower landings, portrait passage and room threshold
 {rooms:[[240,293],[490,249],[965,211],[1201,298],[376,781],[750,808],[1041,800],[1356,757],[127,530],[979,483],[553,505],[559,687],[1405,466],[1153,606]],
 pts:{S:[777,521],a:[324,520],b:[530,365],c:[752,357],d:[976,350],e:[1210,470],f:[1038,656],g:[747,665]},
 paths:'I a A;a b B;b c d C;c S;D d J e M;e N H;N f G;f g F;S g L K;E L',stairs:'a d e',width:29}
]
// Atlas tower order: west, south-east, Ravenclaw, astronomy, north, grand stair.
// Each vertical line has a single centre and diameter for the entire building.
const shafts=[
 ['W',42,829,89,'西塔','West Tower'],
 ['E',1558,829,89,'东南塔','South East'],
 ['R',42,177,91,'拉文克劳','Ravenclaw'],
 ['A',1558,177,91,'天文塔','Astronomy'],
 ['N',800,130,81,'北塔','North Tower'],
 ['G',800,886,81,'大理石楼梯','Grand Stair']
]
const spine=[800,510]
const connectors=['E H A D M g','E G A D K g','E H A D K L','E H A M C F','J E A D C G','E H A D c i','E H A D B F','E H A D C F','E H A D C F']
for(let [i,p] of plans.entries()){
 p.pts.S=spine
 if(i<2){p.pts.T=[1080,771];p.pts.g=[800,762]}
 // Pull upper storeys away from the vertical circulation voids.
 if(i===0){p.rooms[12]=[800,286];p.rooms[11]=[1095,617]}
 if(i===1){p.rooms[10]=[699,259];p.rooms[11]=[901,259];p.pts.z=[800,1004];p.pts.Z=[592,1004];p.paths=p.paths.replace("g z Z","@G z Z")}
 if(i===2){p.rooms[10]=[800,267];p.rooms[11]=[800,728]}
 if(i===3){p.rooms[2]=[870,267];p.rooms[7]=[1342,778];p.rooms[5]=[662,749]}
 if(i===4){p.rooms[6]=[690,758];p.rooms[4]=[1339,770];p.rooms[10]=[711,374];p.rooms[11]=[985,540];p.pts.e=[1132,632]}
 if(i===5){p.rooms[10]=[641,535];p.rooms[11]=[969,534];p.pts.c=[800,398];p.pts.i=[800,690]}
 if(i===6){p.rooms[1]=[617,234];p.rooms[5]=[688,749]}
 if(i===7){p.rooms[2]=[844,260];p.rooms[12]=[1371,410];p.rooms[0]=[212,316]}
 if(i===8){p.rooms[5]=[711,742];p.rooms[2]=[986,230];p.rooms[10]=[522,506]}
 for(let [j,[key,x,y]] of shafts.entries()){
 let k='@'+key;p.pts[k]=[x,y];p.paths+=';'+k+' '+connectors[i].split(' ')[j]
 }
}

export {chinese,levels,plans,shafts}

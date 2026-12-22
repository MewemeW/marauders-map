// North is -Z. One horizontal unit represents 20 m. Positions outside the keep are inferred.
export const places={
 castle:['霍格沃茨城堡',-4.84,.42],bridge:['拱桥',-1.025,2],gallery:['高架廊桥',.06,-4.48],
 court:['钟楼庭院',-10.72,.49],pitch:['魁地奇球场',-16.84,-5.55],glass:['草药温室',-7.85,-9.48],
 lake:['黑湖',-13,8],shore:['湖畔小径',-9,3.22],dock:['船屋',-8,5.27],station:['霍格莫德车站',-2.4,12.4],
 gate:['校门',5.7,7.28],hut:['海格小屋',8.1,.66],forest:['禁林',9.1,-5.3],
 north:['北方小径',5,-10.3],trail:['林间小径',13.1,-3.45],hollow:['蜘蛛谷',15,-8.1],
 grove:['马人林地',10.35,-10.3],willow:['打人柳',4,4.08],village:['霍格莫德',11.5,10.5],
 sweets:['蜂蜜公爵',10,9.5],inn:['猪头酒吧',14,10],shack:['尖叫棚屋',17.6,6.98],
 pub:['三把扫帚',12.2,8.9],garden:['南瓜园',9.23,.76],field:['飞行课草坪',15,2.4]
}
export const walks=[
 ['castle',[-4.8,1.55],[-4.02,2.03],[-2.5,2],'bridge',[.45,2],[1.53,2.18],[2.27,2.71],[4.4,2.43],[6.38,1.52],[7.72,1.37],[8.1,1.1],'hut'],
 [[-4.8,1.55],[-5.85,2.92],[-7.6,3.6],'shore','court',[-12.5,-2.1],'pitch'],
 [[-7.6,3.6],'dock'],['court',[-12.1,-3.18],[-11,-5.7],[-10.65,-8.1],'glass'],
 ['castle','gallery',[1.6,-4.65],[3,-3.5],'forest'],
 [[1.53,2.18],[1.58,.14],[1.83,-1.9],[3,-3.5],[4.78,-6.64],'north',[3.2,-14],[5,-18],[4,-26]],
 [[7.72,1.37],[6.85,-.36],[7.36,-3.55],'forest','grove','north'],
 ['forest','trail',[15.6,-4.65],'hollow','grove'],
 ['hut','garden',[11,.77],[12.5,-1.1],'trail'],
 [[4.4,2.43],'willow'],[[2.27,2.71],[1.15,4.6],[3.58,6.18],[5.34,6.78],'gate',[7.67,9.88],'village','inn',[16.3,9.85],'shack'],
 ['gate',[3.9,9.6],[.8,11.3],'station'],['station',[1.4,13.56],[7,13.17],'village'],
 ['village','sweets','pub','inn'],['garden',[11.4,2.1],'field',[15.9,5.2],'shack']
]
export const coord=p=>typeof p==='string'?places[p].slice(1):p
export const route=walks[0].map(coord)

import { asset } from '@/lib/paths';

export const methods = [
  {value:'clean', label:'Unmarked'}, {value:'tree', label:'Tree-Ring'},
  {value:'robin', label:'ROBIN'}, {value:'tide', label:'TIDE'},
] as const;
export type Method = typeof methods[number]['value'];

export const scenes = [
  {id:'car', en:'Sports car', zh:'跑车'}, {id:'interior', en:'Interior', zh:'室内'},
  {id:'guitar', en:'Guitarist', zh:'吉他手'}, {id:'street', en:'Street', zh:'街景'}, {id:'robot', en:'Robot', zh:'机器人'},
] as const;
export type Scene = typeof scenes[number];
export const sample = (method: Method, scene: Scene['id']) => asset('/images/tide-paper/'+method+'-'+scene+'.webp');

// Top-left of two 66 × 66 px windows in the original 226 × 226 px paper crops.
export const regions = {
  street: [
    {x:151,y:42,en:'Façade',zh:'建筑立面',
      note:{en:'In the reference, red bands wrap around the corner of the building. Follow one band to compare the height and shape of the façade.', zh:'参照图中的红色横带绕过楼角。沿其中一条横带看过去，可以对照两幅图中楼面的高度和轮廓。'}},
    {x:55,y:154,en:'Crossing',zh:'路口',
      note:{en:'The lane markings meet near the center of the street. Their angles locate the crossing even where the colors of the road surface change.', zh:'几条车道线在街道中央附近交会。即使路面颜色发生变化，仍可用它们的夹角对照路口的位置。'}},
  ],
  car: [
    {x:147,y:89,en:'Front wheel',zh:'前轮',
      note:{en:'The front wheel occupies the right side of the reference. Compare the arc of the tire with the body panel directly above it.', zh:'参照图的前轮位于画面右侧。轮胎的弧线和上方的车身面板可以用来对照车头朝向。'}},
    {x:24,y:86,en:'Bumper',zh:'保险杠',
      note:{en:'The red bumper meets a dark grille in the reference. Their boundary gives a landmark near the front of the car.', zh:'参照图中，红色保险杠与深色格栅相接。这条边缘标出了车头在画面中的位置。'}},
  ],
  guitar: [
    {x:55,y:133,en:'Guitar body',zh:'琴身',
      note:{en:'The light guitar body meets the darker sleeve. Its outline makes changes in the position of the instrument visible.', zh:'浅色琴身与较暗的衣袖相接。顺着琴身边缘，可以对照乐器在画面中的位置。'}},
    {x:143,y:102,en:'Fretboard',zh:'指板',
      note:{en:'The neck extends to the right past the fretting hand. Compare its angle against the edge of the image.', zh:'琴颈经过按弦的手，向画面右侧伸出。以画面边缘为参照，可以比较琴颈的倾斜角度。'}},
  ],
  interior: [
    {x:59,y:70,en:'Window',zh:'窗户',
      note:{en:'The bright window is framed by curtains. The position of its vertical bars gives a fixed place to compare the room layouts.', zh:'参照图中，窗帘围住明亮的窗户。竖直窗框在画面中的位置可以用来比较两幅图的室内布局。'}},
    {x:130,y:129,en:'Floor',zh:'地板',
      note:{en:'The floor and the low platform meet along an oblique edge. This edge shows how the foreground is arranged relative to the window.', zh:'地板与低台沿一条斜边相接。这条边缘勾出了前景与窗户之间的空间关系。'}},
  ],
} as const;

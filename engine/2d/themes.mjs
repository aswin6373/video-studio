// Colour worlds. Copy one, change colours, pass it to createLandscape({theme}).
// Hill colours run from the lit crest to the shaded foot. `near` is the ground people stand on.
const redHill={
  sky:['#0a62c8','#1590e6','#45bff5','#a8e2f4'],washes:['#5fd2fb','#0752b4','#0b6fd2','#4cc0f6','#63cdf8'],
  sun:{x:1130,y:300,r:138,core:'#fffdf6',rim:'#ffefcc',halo:'#fff3d6',wide:'#d9f3ea',far:'#7fdcf8',warm:'#ffb9a0',warmth:.36},
  clouds:[{light:'#a5e4fc',body:'#4aa9ec',shade:'#2688dd'},{light:'#bdedfd',body:'#5dbaf2',shade:'#3aa0ea'},{light:'#6fbdf0',body:'#3a8fdc',shade:'#2473c9'}],wisp:'#8fdcfa',birds:'#143a86',stars:0,
  hills:{peaks:['#2f74d6','#2461c2','#1f58ba','#2a6fce'],shoulder:['#2160c4','#1a4dab','#1a4cab','#2260c0'],far:['#1a4fae','#15409a','#133a90','#1a4da8'],middle:['#143d96','#0e2d7c','#0b2468','#0d2a72'],near:['#f4474a','#d92a40','#aa1a3a','#74123a']},
  mist:['#6fc0f5','#5aa9ee','#4b97e6','#2f74d0'],leaves:{air:'#1c56b4',rose:'#4b51b4',back:['#143a92','#0f2c78','#0a1c58'],leaf:['#2358bd','#143a8e','#0f2a70'],lit:['#2d66cb','#1c479f','#133584'],wood:'#0b1b52'},pines:[['#2a63c8','#10306f'],['#3f7ddb','#1a4aa0'],['#173f97','#0a1f58']],
  grass:['#ff6a58','#c62342','#ff8a70'],flowers:['#ff5a52','#ff7f68','#ffb596'],pool:['#8fd8fb','#ffd9b8'],shadow:'#4a0c30',dust:['#ff9c86','#e2566a'],petals:['#ff5149','#ff826a'],
  tree:{leaf:['#fb4c4b','#ee3440','#cc1e3a'],lit:['#ff866a','#ff5a52','#ee3a44'],back:['#d42c43','#b51d3b','#8a1337'],bark:['#a01c40','#741440','#4a1040'],edge:'#ff6c5c',dark:'#3a0c34'}
}
const greenDay={...redHill,
  sky:['#3f9fe0','#6fbdec','#a5daf3','#e2f3ee'],washes:['#c9efff','#3b93d6','#5aaee4','#a6dcf5','#c4ebf8'],
  sun:{...redHill.sun,x:1380,y:220,r:92,warm:'#fff0c0',far:'#d6f2fb',wide:'#f4fbe8'},
  clouds:[{light:'#ffffff',body:'#d9edf7',shade:'#a9cfe6'},{light:'#ffffff',body:'#e4f2f9',shade:'#b7d8ea'},{light:'#eef7fb',body:'#c3dfee',shade:'#94bfdb'}],wisp:'#f2fbff',birds:'#33566f',
  hills:{peaks:['#8fb9d8','#7ba9cc','#6f9fc4','#8ab4d2'],shoulder:['#7fb0b8','#6a9fa6','#5f959a','#7aabb0'],far:['#6fae8c','#589a78','#4b8a6c','#5f9f80'],middle:['#4f9a5e','#3d844e','#317243','#3b7f4a'],near:['#8ccb5c','#66b04c','#468f42','#2e6a38']},
  mist:['#d5ecf4','#c5e5e4','#a9d8c2','#8bc79c'],leaves:{air:'#7fb3a6',rose:'#c9a08a',back:['#2f7a45','#256539','#1b4e2e'],leaf:['#57a550','#3d8a46','#2c6d3b'],lit:['#86c65e','#5fab50','#428d46'],wood:'#4a3a2a'},pines:[['#3d8a5a','#1f5638'],['#58a26a','#2c6b45'],['#2d7049','#173f2b']],
  grass:['#a4dc6a','#4e9a44','#c2ea88'],flowers:['#ffd95a','#ffffff','#ff9ab0'],pool:['#f8ffd8','#fff2c0'],shadow:'#1c4a2c',dust:['#e8dcae','#c7b684'],petals:['#ffffff','#ffd6e0'],
  tree:{leaf:['#79c257','#55a84c','#38873f'],lit:['#b4e272','#84c95a','#5db04e'],back:['#3f8f46','#2f783c','#205c30'],bark:['#8a6644','#664730','#443022'],edge:'#c79a68',dark:'#1d3f26'}
}
const sunset={...redHill,
  sky:['#3b2a78','#a03f86','#f2745f','#ffd08a'],washes:['#ff9a68','#33246e','#6a357f','#ff8a6a','#ffb27a'],
  sun:{...redHill.sun,x:1040,y:430,r:120,core:'#fffbe6',rim:'#ffd98a',halo:'#ffe0a0',wide:'#ffb070',far:'#ff8f68',warm:'#ff7a5a',warmth:.5},
  clouds:[{light:'#ffc79a',body:'#d9718a',shade:'#8c4487'},{light:'#ffd9ac',body:'#ee8a86',shade:'#a8508a'},{light:'#e88a88',body:'#a34f86',shade:'#6a3a7c'}],wisp:'#ffc9a0',birds:'#3a1c52',
  hills:{peaks:['#a5588f','#8c4a88','#7a4182','#94508a'],shoulder:['#84427f','#6d3775','#5f306e','#743c78'],far:['#663270','#532964','#47235b','#582c68'],middle:['#4a2458','#3a1c4b','#2f173f','#381b48'],near:['#d9704a','#a84a48','#6e2f48','#3c1b3c']},
  mist:['#ff9d80','#e87f86','#b45f8a','#7c4080'],leaves:{air:'#8a4a86',rose:'#b0567c',back:['#3c1d4c','#2e163e','#200f2e'],leaf:['#5c2c58','#44204a','#30173a'],lit:['#8a4260','#6a3054','#4c2348'],wood:'#1f0f2a'},pines:[['#5a2a58','#2a1438'],['#74365f','#3c1b46'],['#40204a','#1e0f2c']],
  grass:['#ffa45e','#8a3a44','#ffc27a'],flowers:['#ffd98a','#ff9a70','#fff0c0'],pool:['#ffc08a','#ffe0a8'],shadow:'#2a1030',dust:['#ffc79a','#c9705e'],petals:['#ffb070','#ffd9a0']
}
const night={...redHill,
  sky:['#050a24','#0a1840','#142c5e','#2c4f86'],washes:['#2a4f8c','#040820','#0a1538','#1c3a70','#24477e'],
  sun:{...redHill.sun,x:1330,y:230,r:74,core:'#fbfdff',rim:'#dbe6f8',halo:'#b9cdf0',wide:'#5f86c4',far:'#2f5596',warm:'#3a5a9c',warmth:.2},
  clouds:[{light:'#4a6ca4',body:'#243f72',shade:'#14284f'},{light:'#5a7cb4',body:'#2c4a80',shade:'#1a315c'},{light:'#304d80',body:'#1a3160',shade:'#0f2044'}],wisp:'#4e70a8',birds:'#060c24',stars:150,
  hills:{peaks:['#22406f','#1b3562','#172e58','#203b6a'],shoulder:['#182f58','#12264a','#102244','#162b52'],far:['#122546','#0d1c39','#0b1832','#10203f'],middle:['#0c1a36','#08132a','#060f22','#091530'],near:['#2f5a78','#1f4260','#142c48','#0a182c']},
  mist:['#3f649c','#2f5288','#223f70','#172e58'],leaves:{air:'#142a52',rose:'#2a2a5a',back:['#0c1a38','#08132a','#050c1e'],leaf:['#15294e','#0e1e3e','#09152e'],lit:['#274670','#1a3258','#112444'],wood:'#040916'},pines:[['#152a50','#071126'],['#1f3a66','#0c1a36'],['#0e1e3e','#050c1e']],
  grass:['#4f86a0','#16324c','#74a8bc'],flowers:['#cfe4ff','#9fc0f0','#ffffff'],pool:['#6f9ad8','#9fc0f0'],shadow:'#040a18',dust:['#8fb0c8','#4f7490'],petals:['#a8c8f0','#dce9ff'],
  tree:{leaf:['#3d6f8c','#285270','#183a56'],lit:['#7fb0c4','#4f86a0','#336280'],back:['#1f4460','#15324c','#0c2038'],bark:['#2a3a58','#1a2742','#0e172c'],edge:'#8fb8d8',dark:'#050a1a'}
}
const sun=o=>({...redHill.sun,...o}),cloud=(light,body,shade)=>({light,body,shade})
const rainBlue={...redHill,sky:['#0d2a63','#1c4a8c','#3a76ad','#86aeca'],washes:['#5f93bd','#0b2354','#153a78','#4a82b0','#6d9cc0'],sun:sun({x:1330,y:250,r:84,core:'#e9f1f6',rim:'#c8d8e4',halo:'#a9c3d6',wide:'#7ea5c4',far:'#5f8fb8',warm:'#5f86ac',warmth:.1}),clouds:[cloud('#6f92b8','#3c638f','#25466f'),cloud('#7fa0c2','#48709b','#2d527c'),cloud('#54789f','#2c5080','#1b3a63')],wisp:'#7395b8',
  hills:{...redHill.hills,peaks:['#3a679f','#2d578d','#264e82','#345f97'],shoulder:['#28538a','#1f4477','#1b3f70','#274f85'],near:['#b93a4b','#96293f','#6c1c36','#45122c']},grass:['#cf5257','#84203a','#d96a68'],mist:['#7fa6c8','#6590b8','#4d79a5','#35608f'],tree:{...redHill.tree,leaf:['#cf3a45','#b42a3b','#921d36'],lit:['#dc5f58','#cc4448','#b22f40'],back:['#9f2a3e','#841f37','#641433']}}
const violetDusk={...redHill,sky:['#1230a0','#3a55c8','#a06fc8','#ffb48c'],washes:['#ff9f8a','#0f2688','#3346b8','#c07cc4','#ffb8a0'],sun:sun({x:1180,y:330,r:150,core:'#fffaf0',rim:'#ffe2b4',halo:'#ffe0b8',wide:'#ffc0a0',far:'#e08fb8',warm:'#ff8f7a',warmth:.4}),clouds:[cloud('#ffc4b8','#b57fd0','#5c5cc0'),cloud('#ffd2c0','#cf8fcc','#7468c4'),cloud('#d79ad0','#7d6cc8','#4550b0')],wisp:'#ffc9bc',hills:{...redHill.hills,near:['#c2475c','#96304f','#661f46','#3c1438']},grass:['#d9606a','#96304f','#e88078']}
const redDusk={...redHill,sky:['#a3152f','#e2443a','#ff8a52','#ffd790'],washes:['#ff9a5c','#8a0f2c','#c52a36','#ff7a4c','#ffb070'],sun:sun({x:1010,y:430,r:215,core:'#fffbe8',rim:'#ffeeb8',halo:'#ffe8a8',wide:'#ffc878',far:'#ff9c60',warm:'#ff7a50',warmth:.4}),clouds:[cloud('#ffb88a','#f06a50','#b82c40'),cloud('#ffc89a','#f58060','#c83c44'),cloud('#f58a68','#d04848','#981c38')],wisp:'#ffc090',birds:'#3a0c34',
  hills:{...redHill.hills,peaks:['#b8405a','#9a3058','#862856','#a63858'],shoulder:['#7a2a5e','#64225a','#561d54','#702860'],far:['#432468','#351d5c','#2b1850','#3e2262'],middle:['#2a1c5a','#20154a','#180f3c','#241850']},mist:['#ff9a70','#e0705c','#a04868','#603470'],leaves:{air:'#6a3070',rose:'#8a3c68',back:['#2a1650','#201040','#160a30'],leaf:['#40206a','#301858','#241048'],lit:['#5c2c70','#48205f','#36184f'],wood:'#160a30'}}
const morning={...redHill,sky:['#2f8fe0','#79c4f0','#ffe3bd','#ffd19a'],washes:['#ffe6c0','#2a80d2','#58ace6','#ffd8b0','#ffe9cc'],sun:sun({x:1330,y:420,r:130,halo:'#fff0c4',wide:'#ffe8b8',far:'#ffd9a4',warm:'#ffc08a',warmth:.5}),clouds:[cloud('#fff6e8','#ffd9c0','#9fc4e8'),cloud('#fffaf0','#ffe0c8','#b0d0ec'),cloud('#f4e4e0','#c8cfe8','#8fb4e0')],wisp:'#fff2dc',hills:{...redHill.hills,peaks:['#7fb2e6','#6ba0dc','#6098d6','#78ace2'],shoulder:['#5a90d6','#4a80c8','#4278c0','#5488ce']}}
export const themes={redHill,greenDay,sunset,night,rainBlue,violetDusk,redDusk,morning}

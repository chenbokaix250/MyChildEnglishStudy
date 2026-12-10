const lessons = [
  [
    "礼貌询问",
    "Excuse me. Is this your pencil case?",
    "打扰一下，这是你的笔袋吗？",
    "Yes, it is. Thank you!",
    "是的，谢谢！"
  ],
  [
    "认领物品",
    "Is this your blue bag?",
    "这是你的蓝色包吗？",
    "No, it isn't. My bag is yellow.",
    "不是。我的包是黄色的。"
  ],
  [
    "道歉与归还",
    "Sorry, this isn't my umbrella.",
    "对不起，这不是我的雨伞。",
    "Here is your umbrella.",
    "你的雨伞在这儿。"
  ],
  [
    "确认物主",
    "Is this your lunch box?",
    "这是你的午餐盒吗？",
    "Yes, it is. My name is on it.",
    "是的。上面有我的名字。"
  ],
  [
    "初次见面",
    "Hello, I'm Lily. Nice to meet you.",
    "你好，我是莉莉。很高兴见到你。",
    "I'm Ben. Nice to meet you, too.",
    "我是本。我也很高兴见到你。"
  ],
  [
    "询问品牌",
    "What make is your bike?",
    "你的自行车是什么牌子的？",
    "It's a Giant.",
    "它是捷安特牌的。"
  ],
  [
    "你是老师吗",
    "Are you a teacher?",
    "你是老师吗？",
    "No, I'm not. I'm a student.",
    "不，我不是。我是学生。"
  ],
  [
    "询问职业",
    "What's your job?",
    "你是做什么工作的？",
    "I'm a nurse at a hospital.",
    "我在医院当护士。"
  ],
  [
    "日常问候",
    "How are you today?",
    "你今天好吗？",
    "I'm fine, thanks. How are you?",
    "我很好，谢谢。你呢？"
  ],
  [
    "看这里",
    "Look at that little cat.",
    "看看那只小猫。",
    "It's very cute.",
    "它很可爱。"
  ],
  [
    "这是谁的衣服",
    "Is that your jacket?",
    "那是你的夹克吗？",
    "No, it isn't. It's Mia's jacket.",
    "不是。那是米娅的夹克。"
  ],
  [
    "区分物主",
    "Whose hat is this?",
    "这是谁的帽子？",
    "This is his hat. That is her hat.",
    "这是他的帽子。那是她的帽子。"
  ],
  [
    "新衣服",
    "Look at my new coat.",
    "看看我的新外套。",
    "It's green. I like it!",
    "它是绿色的。我很喜欢！"
  ],
  [
    "询问颜色",
    "What colour is your school bag?",
    "你的书包是什么颜色的？",
    "It's red and white.",
    "它是红白相间的。"
  ],
  [
    "出示证件",
    "Your tickets, please.",
    "请出示你们的票。",
    "Here they are.",
    "给您。"
  ],
  [
    "问一群人",
    "Are you all students?",
    "你们都是学生吗？",
    "Yes, we are. We're in the same class.",
    "是的。我们在同一个班。"
  ],
  [
    "介绍新朋友",
    "This is my friend, Eva.",
    "这是我的朋友伊娃。",
    "How do you do, Eva?",
    "你好，伊娃。"
  ],
  [
    "他们做什么工作",
    "What are their jobs?",
    "他们是做什么工作的？",
    "They're bus drivers.",
    "他们是公交车司机。"
  ],
  [
    "说说感受",
    "Are you tired and thirsty?",
    "你累了、也渴了吗？",
    "Yes, we are. Let's have some water.",
    "是的。我们喝点水吧。"
  ],
  [
    "描述他们",
    "Look at them. Are they cold?",
    "看看他们。他们冷吗？",
    "Yes, they are. Their hands are cold.",
    "是的。他们的手很冷。"
  ],
  [
    "选择一本书",
    "Which book would you like?",
    "你想要哪一本书？",
    "The blue one, please.",
    "请给我蓝色那本。"
  ],
  [
    "递给谁",
    "Give her a pencil, please.",
    "请给她一支铅笔。",
    "Which one? The short one?",
    "哪一支？短的那支吗？"
  ],
  [
    "选择几件物品",
    "Which cups do you want?",
    "你想要哪几只杯子？",
    "The small ones on the tray.",
    "托盘上那几只小的。"
  ],
  [
    "递给他们一些",
    "Give them some crayons, please.",
    "请给他们一些蜡笔。",
    "Which ones? The orange ones?",
    "哪几支？橙色的那些吗？"
  ],
  [
    "厨房里有什么",
    "There is a bowl on the kitchen table.",
    "厨房的桌上有一只碗。",
    "There is a spoon in the bowl.",
    "碗里有一把勺子。"
  ],
  [
    "它在哪里",
    "Where is the milk?",
    "牛奶在哪里？",
    "It's in the fridge, next to the juice.",
    "它在冰箱里，挨着果汁。"
  ],
  [
    "客厅里有什么",
    "There are two cushions on the sofa.",
    "沙发上有两个靠垫。",
    "There is a lamp next to the sofa.",
    "沙发旁边有一盏灯。"
  ],
  [
    "它们在哪里",
    "Where are my shoes?",
    "我的鞋子在哪里？",
    "They're under the chair.",
    "它们在椅子下面。"
  ],
  [
    "整理房间",
    "Open the window, please.",
    "请打开窗户。",
    "Put the toys in the box.",
    "把玩具放进箱子里。"
  ],
  [
    "我必须做什么",
    "What must I do first?",
    "我必须先做什么？",
    "You must wash your hands first.",
    "你必须先洗手。"
  ],
  [
    "花园里",
    "Where is Leo?",
    "利奥在哪里？",
    "He is feeding the birds in the garden.",
    "他正在花园里喂鸟。"
  ],
  [
    "正在做什么",
    "What is the girl doing?",
    "那个女孩正在做什么？",
    "She is drawing a boat.",
    "她正在画一艘小船。"
  ],
  [
    "晴天去公园",
    "The sun is shining over the park.",
    "阳光照在公园上。",
    "Two children are running near the lake.",
    "两个孩子正在湖边跑步。"
  ],
  [
    "他们在做什么",
    "What are the boys doing?",
    "男孩们正在做什么？",
    "They are playing football by the trees.",
    "他们正在树旁踢足球。"
  ],
  [
    "我们的村庄",
    "Our village is beside a river.",
    "我们的村庄在河边。",
    "A little bridge crosses the river.",
    "一座小桥横跨这条河。"
  ],
  [
    "说说在哪里",
    "Where is the kite?",
    "风筝在哪里？",
    "It is between the two trees.",
    "它在两棵树之间。"
  ],
  [
    "做一个书架",
    "I am going to make a bookcase.",
    "我打算做一个书架。",
    "I am going to paint it blue.",
    "我打算把它漆成蓝色。"
  ],
  [
    "放学后的打算",
    "What are you going to do after school?",
    "放学后你打算做什么？",
    "I am going to water the flowers.",
    "我打算给花浇水。"
  ],
  [
    "小心拿稳",
    "Be careful with that bowl.",
    "拿那个碗时小心一点。",
    "Don't drop it on the floor.",
    "别把它摔到地板上。"
  ],
  [
    "打算怎么收拾",
    "Are you going to close the door?",
    "你打算关门吗？",
    "Yes, and I am going to turn off the light.",
    "是的，我还打算关灯。"
  ],
  [
    "看看袋子里",
    "There is a bottle of juice in my bag.",
    "我的包里有一瓶果汁。",
    "There are two bars of chocolate, too.",
    "还有两块巧克力。"
  ],
  [
    "里面有没有",
    "Is there a tin of beans in the cupboard?",
    "橱柜里有一罐豆子吗？",
    "Yes, it is next to the jar of jam.",
    "有，就在那罐果酱旁边。"
  ],
  [
    "快来准备",
    "Hurry up! Our friends are coming.",
    "快点！我们的朋友要来了。",
    "There are some clean cups on the table.",
    "桌上有几只干净的杯子。"
  ],
  [
    "篮子里有什么",
    "Are there any apples in the basket?",
    "篮子里有苹果吗？",
    "No, but there are some pears.",
    "没有，不过有几只梨。"
  ],
  [
    "一封信",
    "Can you type this letter for me?",
    "你能帮我把这封信打出来吗？",
    "Yes, I can do it now.",
    "可以，我现在就能做。"
  ],
  [
    "你能搬动吗",
    "Can you carry this box?",
    "你能搬动这个箱子吗？",
    "No, I cannot. It is too heavy.",
    "我搬不动，它太重了。"
  ],
  [
    "想喝点什么",
    "Do you want a cup of tea or coffee?",
    "你想喝杯茶还是咖啡？",
    "Tea, please. I like tea with milk.",
    "请给我茶。我喜欢加牛奶的茶。"
  ],
  [
    "说说你喜欢什么",
    "Do you like fresh carrots?",
    "你喜欢新鲜的胡萝卜吗？",
    "Yes, I do. They are sweet.",
    "喜欢。它们很甜。"
  ],
  [
    "在肉店买东西",
    "Do you want any chicken today?",
    "你今天想买些鸡肉吗？",
    "Yes, and I would like some beef, please.",
    "是的，我还想买些牛肉。"
  ],
  [
    "他喜欢吗",
    "Does your brother like tomatoes?",
    "你哥哥喜欢番茄吗？",
    "No, he prefers potatoes.",
    "不，他更喜欢土豆。"
  ],
  [
    "家乡的气候",
    "What is the climate like in your town?",
    "你们镇的气候怎么样？",
    "It is warm in spring and hot in summer.",
    "春天暖和，夏天炎热。"
  ],
  [
    "来自哪里",
    "Where do you come from?",
    "你来自哪里？",
    "I come from Canada, but I live in London.",
    "我来自加拿大，但我住在伦敦。"
  ],
  [
    "一年四季",
    "It often rains in autumn here.",
    "这里秋天经常下雨。",
    "In winter, it sometimes snows.",
    "冬天有时下雪。"
  ],
  [
    "不同国家的人",
    "Where does your aunt come from?",
    "你姑姑来自哪里？",
    "She comes from Australia and speaks English.",
    "她来自澳大利亚，会说英语。"
  ],
  [
    "一家人的日常",
    "Mia usually walks to school in the morning.",
    "米娅通常早上走路去上学。",
    "Her father goes to work by bus.",
    "她爸爸坐公共汽车去上班。"
  ],
  [
    "几点起床",
    "What time does Leo get up?",
    "利奥几点起床？",
    "He gets up at seven o'clock.",
    "他七点起床。"
  ],
  [
    "不一样的一天",
    "We usually eat lunch at school.",
    "我们通常在学校吃午饭。",
    "Today we are eating lunch in the park.",
    "今天我们正在公园里吃午饭。"
  ],
  [
    "平时和此刻",
    "Eva often reads after dinner.",
    "伊娃常在晚饭后阅读。",
    "Right now, she is writing a story.",
    "此刻，她正在写一个故事。"
  ],
  [
    "还要别的吗",
    "I would like some bread and a little jam.",
    "我想要一些面包和一点果酱。",
    "Would you like anything else?",
    "您还想要点别的吗？"
  ],
  [
    "现在几点钟",
    "What's the time now?",
    "现在几点了？",
    "It's half past four. Let's go home.",
    "现在四点半。我们回家吧。"
  ],
  [
    "感冒了",
    "I have a bad cold today.",
    "我今天感冒很严重。",
    "Mum says I should rest at home.",
    "妈妈说我该在家休息。"
  ],
  [
    "他们怎么了",
    "What's the matter with the twins?",
    "这对双胞胎怎么了？",
    "They both have a cough.",
    "他们俩都在咳嗽。"
  ],
  [
    "医生的建议",
    "The doctor says I must stay in bed.",
    "医生说我必须卧床休息。",
    "Thank you for coming to see me.",
    "谢谢您来看我。"
  ],
  [
    "请不要这样做",
    "Don't open the window just yet.",
    "先别开窗。",
    "Please be quiet. Ben is asleep.",
    "请安静。本睡着了。"
  ],
  [
    "我能自己做",
    "I'm old enough to pack my own bag.",
    "我已经能自己收拾书包了。",
    "I can get ready without help.",
    "我可以自己准备好。"
  ],
  [
    "几点回家",
    "What time must we be home?",
    "我们必须几点到家？",
    "We must be home by a quarter to nine.",
    "我们必须在八点四十五前到家。"
  ],
  [
    "上个周末",
    "Where were you on Saturday morning?",
    "星期六早上你在哪里？",
    "I was at the museum with my cousin.",
    "我和表亲在博物馆。"
  ],
  [
    "昨天几点",
    "What time was the film yesterday?",
    "昨天的电影几点开始？",
    "It was at a quarter past three.",
    "是三点一刻。"
  ],
  [
    "看汽车比赛",
    "There were many people at the car race.",
    "汽车比赛现场有很多人。",
    "A red car was the fastest.",
    "一辆红色汽车跑得最快。"
  ],
  [
    "他们何时到场",
    "When were they at the stadium?",
    "他们什么时候在体育场？",
    "They were there on Sunday afternoon.",
    "他们星期日下午在那里。"
  ],
  [
    "一个不礼貌的电话",
    "A boy called me three times last night.",
    "昨晚有个男孩给我打了三次电话。",
    "He was rude, so I ended the call.",
    "他说话不礼貌，所以我挂了电话。"
  ],
  [
    "你什么时候打电话",
    "When did you phone your aunt?",
    "你什么时候给姨妈打电话的？",
    "I phoned her after dinner.",
    "我晚饭后给她打的电话。"
  ],
  [
    "去图书馆怎么走",
    "Could you tell me the way to the library?",
    "您能告诉我去图书馆怎么走吗？",
    "Walk straight ahead and turn left at the bank.",
    "一直往前走，在银行那里左转。"
  ],
  [
    "他们昨天做了什么",
    "What did the children do yesterday?",
    "孩子们昨天做了什么？",
    "They visited the zoo and watched the monkeys.",
    "他们去了动物园，看了猴子。"
  ],
  [
    "鞋子太紧了",
    "I tried on these shoes, but they were too tight.",
    "我试穿了这双鞋，但它们太紧。",
    "Have you got a more comfortable pair?",
    "有更舒服的一双吗？"
  ],
  [
    "你何时买的",
    "When did you buy your new trainers?",
    "你什么时候买的新运动鞋？",
    "I bought them last Wednesday.",
    "我上周三买的。"
  ],
  [
    "牙疼",
    "I have a terrible toothache.",
    "我牙疼得厉害。",
    "Can I see the dentist this afternoon?",
    "我今天下午能看牙医吗？"
  ],
  [
    "上次看牙",
    "When did you last see the dentist?",
    "你上次看牙医是什么时候？",
    "I had an appointment two weeks ago.",
    "我两周前约过一次。"
  ],
  [
    "周末购物清单",
    "We need some flour and eggs for the cake.",
    "做蛋糕需要一些面粉和鸡蛋。",
    "Please put both on the shopping list.",
    "请把两样都记在购物清单上。"
  ],
  [
    "我得去商店",
    "I must go to the baker's for a loaf of bread.",
    "我得去面包店买一条面包。",
    "Then I must go to the greengrocer's for carrots.",
    "然后我得去蔬果店买胡萝卜。"
  ],
  [
    "晚餐吃什么",
    "We are having roast beef for dinner.",
    "我们晚餐吃烤牛肉。",
    "Would you like some potatoes with it?",
    "你想配一些土豆吗？"
  ],
  [
    "我吃过午饭了",
    "I had soup and a sandwich for lunch.",
    "我午饭吃了汤和一个三明治。",
    "Then I had a walk in the park.",
    "然后我在公园散了步。"
  ],
  [
    "假期出发前",
    "We're going on holiday next week.",
    "我们下周要去度假。",
    "Have you packed your passport yet?",
    "你已经把护照收好了吗？"
  ],
  [
    "你吃过早饭了吗",
    "Have you had breakfast yet?",
    "你吃过早饭了吗？",
    "Yes, I've already had some toast.",
    "吃过了，我已经吃了些吐司。"
  ],
  [
    "春天去旅行",
    "Have you ever been to Paris in spring?",
    "你春天去过巴黎吗？",
    "Yes, I went there with my family last April.",
    "去过，我去年四月和家人去了那里。"
  ],
  [
    "你已经做了什么",
    "What have you done this morning?",
    "你今天早上已经做了什么？",
    "I've cleaned my room and finished my homework.",
    "我已打扫房间并完成了作业。"
  ],
  [
    "路上的小事故",
    "A car has hit a gate near our school.",
    "一辆汽车撞上了学校附近的大门。",
    "Nobody was hurt in the accident.",
    "事故中没有人受伤。"
  ],
  [
    "这件事做了吗",
    "Have you called your dad yet?",
    "你给爸爸打过电话了吗？",
    "No, but I've sent him a message.",
    "还没有，但我已经给他发了消息。"
  ],
  [
    "有房子待售",
    "That house has been for sale since May.",
    "那套房子从五月起就在出售。",
    "We have lived next door for five years.",
    "我们已经在隔壁住了五年。"
  ],
  [
    "已经打包好了吗",
    "Have you packed the books yet?",
    "你已经把书打包好了吗？",
    "Yes, I've put them all in a box.",
    "是的，我已经把它们全装进一个箱子里了。"
  ],
  [
    "他下周要搬家",
    "Tom will move to another town next week.",
    "汤姆下周要搬去另一个镇。",
    "We will miss him at football practice.",
    "足球训练时我们会想念他。"
  ],
  [
    "他们什么时候到",
    "When will your grandparents arrive?",
    "你的祖父母什么时候到？",
    "They'll arrive on Friday evening.",
    "他们星期五晚上到。"
  ],
  [
    "我们的新邻居",
    "Our new neighbour came back from Japan last month.",
    "我们的新邻居上个月从日本回来。",
    "She will visit us on Sunday.",
    "她星期日会来看我们。"
  ],
  [
    "你何时去伦敦",
    "When did you go to London?",
    "你什么时候去的伦敦？",
    "I went in May, and I'll go again in July.",
    "我五月去过，七月还会再去。"
  ],
  [
    "在车站买票",
    "Two tickets to Brighton, please.",
    "请给我两张去布莱顿的票。",
    "Will the next train leave from platform two?",
    "下一班火车会从二号站台出发吗？"
  ],
  [
    "现在准确几点",
    "What's the exact time now?",
    "现在准确是几点？",
    "It's twenty-five past eight.",
    "现在八点二十五。"
  ],
  [
    "找行李箱",
    "I'm looking for a small grey suitcase.",
    "我在找一个灰色的小行李箱。",
    "There's a yellow tag on its handle.",
    "它的提手上有一个黄色标签。"
  ],
  [
    "这把伞是谁的",
    "Whose umbrella is this?",
    "这把雨伞是谁的？",
    "Mine is blue, so this one must be yours.",
    "我的是蓝色的，所以这把肯定是你的。"
  ],
  [
    "摔了一跤",
    "I slipped on the wet steps.",
    "我在湿台阶上滑倒了。",
    "My left ankle hurts when I walk.",
    "我走路时左脚踝疼。"
  ],
  [
    "转述别人说的话",
    "Eva says that her ankle feels better.",
    "伊娃说她的脚踝感觉好多了。",
    "Her brother says that he will carry her bag.",
    "她哥哥说他会帮她拿包。"
  ]
];

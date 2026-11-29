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
  ]
];

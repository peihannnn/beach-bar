// Who visits, what they say, and when. Everyone goes by what they do.
import type { Request, Result } from './drinks.ts';
import { LATER, LATER_NIGHTS } from './later.ts';
import type { Line } from './words.ts';

const t = (en: string, zh: string): Line => ({ en, zh });

export const GUESTS = {
	captain: { name: t('The ferry captain', '渡船船长'), spirit: false, note: t('Never far from the dog.', '和狗形影不离。') },
	seller: { name: t('The fruit seller', '水果摊主'), spirit: false, note: t('Sells sweet things, drinks anything but.', '卖的是甜的，喝的偏不要甜。') },
	dancer: { name: t('The dancer', '舞者'), spirit: false, note: t('Cannot hear music and sit still.', '一听见音乐就坐不住。') },
	keeper: { name: t('The lighthouse keeper', '守塔人'), spirit: false, note: t('Brings a lantern, even indoors.', '走到哪儿都提着灯。') },
	jelly: { name: t('The small light', '小光'), spirit: true, note: t('Collects warm words.', '喜欢收集暖和的词。') },
	tide: { name: t('The old tide', '老潮水'), spirit: true, note: t('Has been leaving for a thousand years.', '走了一千年，还没走成。') },
	wright: { name: t('The shipwright', '船匠'), spirit: false, note: t('Knocks on wood to hear what it has to say.', '爱敲木头，听它有什么话说。') },
	lamp: { name: t('The drowned lamp', '沉船灯'), spirit: true, note: t('Used to go first.', '从前总是走在最前面。') },
	postie: { name: t('The letter carrier', '邮差'), spirit: false, note: t('Never more than a day late, with one exception.', '从没晚过一天以上，只有一次例外。') },
	inspector: { name: t('The ferry inspector', '渡船检查员'), spirit: false, note: t('Ticked form ten.', '十号表上打了勾。') },
	painter: { name: t('The painter', '画家'), spirit: false, note: t('Thirty-one paintings of one cove.', '一个海湾，画了三十一幅。') },
	student: { name: t('The thesis writer', '写论文的人'), spirit: false, note: t('Knows one wave personally.', '跟其中一个浪很熟。') },
	fisher: { name: t('The fisher', '钓鱼人'), spirit: false, note: t('Has an understanding with a crab.', '和一只螃蟹有默契。') },
	guide: { name: t('The tour guide', '导游'), spirit: false, note: t('Eleven hats, last seen near a duck.', '十一顶帽子，最后出现在鸭子附近。') },
	echo: { name: t('The echo in the shell', '贝壳里的回声'), spirit: true, note: t('Went first, once.', '有一次，是它先开的口。') },
	fog: { name: t('The fog', '雾'), spirit: true, note: t('Was briefly one thing.', '曾经短暂地只当一样东西。') },
	moon: { name: t('The moon in the water', '水里的月亮'), spirit: true, note: t('Holds the coats.', '负责看外套。') },
	cloud: { name: t('The small cloud', '小雨云'), spirit: true, note: t('Is very sorry about the weather.', '为天气的事感到很抱歉。') }
} as const;
export type GuestId = keyof typeof GUESTS;
export const GUEST_IDS = Object.keys(GUESTS) as GuestId[];

export interface Visit {
	guest: GuestId;
	/** What the player can see before anyone speaks. */
	clue: Line;
	hello: Line[];
	/** Said instead of the first hello, by how an earlier visit went. */
	remembers?: { visit: VisitId; lines: Record<Result, Line> };
	ask: Line;
	request: Request;
	replies: Record<Result, Line[]>;
	/** What the player now knows about the old ferry, whatever was poured. */
	fact?: Line;
}

const visits = {
	captain1: {
		guest: 'captain',
		clue: t('The nose is bright red and peeling. The dog takes the next stool.', '鼻子晒得通红，还在脱皮。狗坐上了旁边的凳子。'),
		hello: [
			t("Last ferry's in. My nose says I had too much sun.", '末班船靠岸了。看我这鼻子，今天是晒过头了。'),
			t("Nice boat you've got. Shame about the other half.", '你这船不错啊，可惜只剩一半了。')
		],
		ask: t('Make me something like putting my whole face in the sea. Nothing hot. I am hot enough.', '来一杯，要像把整张脸埋进海里。别来热辣的，我已经够烫了。'),
		request: { wants: ['fresh'], avoids: 'warm' },
		replies: {
			fits: [
				t('Ah. That goes all the way down to my boots.', '啊……这一口，舒坦到靴子底了。'),
				t('The other half of your boat is in the west cove. I pass it twice a day. It has flowers in it now.', '你这船的另一半在西边的小湾里。我每天路过两趟，里面都长花了。')
			],
			close: [
				t('Cool at the front, a little sunburn at the back. We match.', '入口是凉的，后面又有点晒伤。跟我挺配。'),
				t('I know where the rest of your boat is, by the way. West cove. Go and see it.', '对了，我知道你这船剩下的在哪儿。西边小湾，去看看吧。')
			],
			surprise: [
				t("That's not the sea. That's my grandmother's kitchen in August.", '这不是海，这是八月里我外婆的厨房。'),
				t('She never let me leave hungry either. Leave it here. I am finishing it.', '她也从不让我饿着肚子走。别收，我要喝完。')
			]
		}
	},
	seller1: {
		guest: 'seller',
		clue: t('Sticky hands, a crate of mangoes, and a small step away from the honey jar.', '两手黏黏的，抱着一箱芒果，还悄悄离蜂蜜罐远了一步。'),
		hello: [
			t('Forty mangoes sold, and I tasted every one to be fair to the customers.', '卖了四十个芒果。为了对得起客人，每一个我都尝了。'),
			t('Do you know what a person wants after forty mangoes?', '你知道吃完四十个芒果的人想要什么吗？')
		],
		ask: t('Something grown-up. With a frown in it. If it reminds me of fruit, I will cry.', '来点大人喝的，带点皱眉的味道。再让我想起水果，我可要哭了。'),
		request: { wants: ['bitter'], avoids: 'sweet' },
		replies: {
			fits: [
				t('Oh, that is wonderfully unfriendly. Thank you.', '哇，真是不讨好人。谢谢你。'),
				t('I wanted to be a judge, you know. Same face, fewer wasps.', '我以前想当法官的。表情一样，就是没这么多马蜂。')
			],
			close: [
				t('There is the frown. And there, behind it, a mango waving at me.', '皱眉有了。可后面还有个芒果在跟我招手。'),
				t('It is all right. I suppose we are family by now.', '算了，我和它们也算一家人了。')
			],
			surprise: [
				t('You gave me a holiday. I asked for a tax office.', '我要的是税务局，你给了我一个假期。'),
				t('Fine. I have not had one in six years. What do people do on them?', '也行，我六年没放过假了。放假的人都干些什么？')
			]
		}
	},
	jelly1: {
		guest: 'jelly',
		clue: t('It glows a little brighter near the lamps, then hides behind the stool.', '它一靠近灯就亮一点，接着又躲到凳子后面。'),
		hello: [
			t('You are open. The windows on the hill are never open. They only shine.', '你开着门。山上的窗子从不开，只是亮着。'),
			t('I have come up from under. Is this where the yellow lives?', '我从下面上来的。黄色就住在这里吗？')
		],
		ask: t('I would like to drink a window. One with somebody home.', '我想喝一扇窗。里面有人在家的那种。'),
		request: { wants: ['warm', 'sweet'] },
		replies: {
			fits: [
				t('Someone is cooking in here. Someone said, sit down, sit down.', '里面有人在做饭。有人说，坐呀，快坐。'),
				t('I will carry it back and show the others. Carefully. It is the first one we have.', '我要带回去给大家看。小心地带。这是我们的第一扇窗。')
			],
			close: [
				t('The window is lit. I think they have just gone out.', '窗是亮的。人好像刚出门。'),
				t('I do not mind. I can wait on the step.', '没关系，我可以坐在门口等。')
			],
			surprise: [
				t('This is not a window. This is the weather outside it.', '这不是窗，这是窗外的天气。'),
				t('I had not thought of that. From inside, weather is beautiful.', '我从没想过。原来从屋里看，天气这么好看。')
			]
		}
	},
	dancer1: {
		guest: 'dancer',
		clue: t('One foot is already tapping. There is no music yet.', '还没放音乐，一只脚已经在打拍子了。'),
		hello: [
			t('Do not look at my foot. It started without me.', '别看我的脚，是它自己先动的。'),
			t('I had the evening off, so I walked here. I may have danced some of it.', '今晚休息，我走过来的。可能有几段是跳着来的。')
		],
		ask: t('Give me something that will not sit still. Cold toes, sharp elbows.', '来一杯坐不住的。脚趾要凉，胳膊肘要尖。'),
		request: { wants: ['sour', 'fresh'] },
		replies: {
			fits: [
				t('Ha! It jumped first. Did you see? It jumped first.', '哈！是它先跳的。你看见没？它先跳的。'),
				t('I have been practising so hard that I forgot it used to be fun. This is what it was like.', '最近练得太狠，都忘了跳舞本来是开心的。就是这种感觉。')
			],
			close: [
				t('It knows the steps. It is a little shy about them.', '舞步它都会，就是有点害羞。'),
				t('So was I. My first teacher told me to dance for the back wall.', '我以前也这样。第一个老师让我跳给后墙看。')
			],
			surprise: [
				t('This one wants to sit down and hold my hand.', '这杯想坐下来，握着我的手。'),
				t('All right. Just for one song. I do not remember the last time I sat through a whole one.', '好吧，就坐一首歌的时间。我都不记得上次坐着听完一首歌是什么时候了。')
			]
		}
	},
	keeper1: {
		guest: 'keeper',
		clue: t('A very long yawn. The lantern is lit although the sun is still up.', '打了一个很长的哈欠。太阳还没下山，灯就已经点着了。'),
		hello: [
			t('My shift starts when yours does. Nobody ever brings a lighthouse a drink.', '你开工的时候，我也开工。从来没人给灯塔送过喝的。'),
			t('I counted ships last night and got the same one nine times.', '昨晚我数船，同一条数了九遍。')
		],
		ask: t('I need to be awake until dawn. But kindly. Like a hand on the shoulder, not a bell.', '我得撑到天亮。不过要温柔一点，像有人拍拍肩膀，别像敲钟。'),
		request: { wants: ['bitter', 'warm'] },
		replies: {
			fits: [
				t('There it is. The hand on the shoulder.', '就是这个，肩上的那只手。'),
				t('Look up around two. I will blink the light once, just for this bar.', '两点左右抬头看看。我会让灯多闪一下，专门给你这儿。')
			],
			close: [
				t('Half of me is awake. I will let that half do the stairs.', '我醒了一半。就让这一半去爬楼梯吧。'),
				t('Two hundred and twelve steps. I talk to them by number.', '两百一十二级台阶。我跟它们说话都叫编号。')
			],
			surprise: [
				t('This would put a storm to sleep.', '这杯能把暴风雨哄睡着。'),
				t('Maybe the light can mind itself for ten minutes. It has never once asked me to stay.', '也许灯自己待十分钟也没事。它可从没求我留下来。')
			]
		}
	},
	tide1: {
		guest: 'tide',
		clue: t('Salt dries on the stool where it sits. It keeps looking at the clouds.', '它坐过的凳子上结了一层盐。它一直望着云。'),
		hello: [
			t('I come in. I go out. Tonight I thought, what if I sat.', '我来，我走。今晚我想，坐一坐又怎样。'),
			t('Do not worry about the boats. I left a small one of me behind.', '不用担心那些船。我留了一小片自己在那边。')
		],
		ask: t('I have been salt so long. Rain falls on me and I never catch the taste. Nothing dark, please. I have the deep for that.', '我咸了太久了。雨落在身上，我从来没尝出过味道。别太沉，深的东西我自己有。'),
		request: { wants: ['fresh'], avoids: 'bitter' },
		replies: {
			fits: [
				t('So that is what has been falling on me.', '原来一直落在我身上的，是这个。'),
				t('A thousand years of it. And I thought the sky was only being rude.', '落了一千年。我还以为天空只是没礼貌。')
			],
			close: [
				t('Rain, yes. Rain that has been through a harbour.', '是雨。路过港口的雨。'),
				t('I knew that harbour when it was one man and a rope.', '那个港口还只有一个人和一根绳子的时候，我就认识它了。')
			],
			surprise: [
				t('This is not rain. This is what people are like when it rains.', '这不是雨。这是下雨的时候，人的样子。'),
				t('They run, and then they stand together under one small roof. I have seen it from far away.', '他们先是跑，然后挤在一片小屋檐下。我远远地看见过。')
			]
		}
	},
	captain2: {
		guest: 'captain',
		clue: t('A paper hat is folded in the coat pocket. It is much too small for a captain.', '外套口袋里塞着一顶纸帽子，船长戴可太小了。'),
		remembers: {
			visit: 'captain1',
			lines: {
				fits: t("My nose has healed. I'm telling everyone it was your drink.", '鼻子好了。我逢人就说是你那杯酒的功劳。'),
				close: t('My nose is half healed. That drink of yours did its half.', '鼻子好了一半。你那杯酒出了一半力。'),
				surprise: t("I dreamt about my grandmother's kitchen all week. Your doing.", '这一周我老梦见外婆的厨房，都怪你。')
			}
		},
		hello: [
			t('You see, it is an important evening. Somebody turns seven.', '今晚可是大日子。有位朋友满七岁了。'),
			t('No, do not look at the dog. It is a surprise.', '别，别看狗。这是惊喜。')
		],
		ask: t('A birthday sort of drink. Cake, candles, everybody singing badly. No long faces.', '来一杯过生日的酒。蛋糕、蜡烛、大家一起跑调。可不许拉着脸。'),
		request: { wants: ['sweet'], avoids: 'bitter' },
		replies: {
			fits: [
				t('That is cake. That is cake in a glass!', '这是蛋糕，杯子里的蛋糕！'),
				t('I found that dog on the ferry, you know. No owner, no ticket. I still have not charged the fare.', '这狗是我在船上捡的。没主人，也没船票。票钱我到现在都没收。')
			],
			close: [
				t('A birthday at the office. Still a birthday.', '像在办公室里过的生日，不过也是生日。'),
				t('The dog came aboard seven years ago with no ticket. We have not discussed it.', '七年前这狗没买票就上了船。这事我们一直没谈过。')
			],
			surprise: [
				t('This is the speech before the cake.', '这是切蛋糕之前的讲话。'),
				t('So, a speech. Seven years ago, I was not much good at talking to anyone. Look at me now. It is mostly the dog.', '那我就讲两句。七年前，我跟谁都说不上话。你看我现在。主要还是靠这狗。')
			]
		}
	},
	seller2: {
		guest: 'seller',
		clue: t('The smile is enormous and stays exactly the same size.', '笑得特别大，而且大小一直不变。'),
		remembers: {
			visit: 'seller1',
			lines: {
				fits: t('I have been thinking about that unfriendly drink. Fondly.', '我一直惦记着上次那杯不讨好人的酒。很想念。'),
				close: t('No mangoes today. I checked behind the glass.', '今天没有芒果。杯子后面我都看过了。'),
				surprise: t('I took a holiday. It lasted until eleven. I sat on a wall.', '我放假了，放到上午十一点。我在墙上坐着来着。')
			}
		},
		hello: [
			t('Somebody told me my prices were too kind, and I said thank you. I smiled all day.', '有人说我的价格太好心，我说谢谢。我笑了一整天。'),
			t('My cheeks hurt.', '脸都笑疼了。')
		],
		ask: t('I want something that tells the truth. The kind that makes your whole face honest. Do not soften it for me.', '我想喝点说真话的。让整张脸都老实下来的那种。别替我往软里调。'),
		request: { wants: ['sour'], avoids: 'sweet' },
		replies: {
			fits: [
				t('Oh! Oh, there is my real face. Hello.', '哎哟！我自己的脸回来了。你好啊。'),
				t('The truth is I like the stall. I just do not like being nice about it by noon.', '说实话，我喜欢摆摊。就是不喜欢一到中午还得和和气气的。')
			],
			close: [
				t('The truth, with a ribbon on it.', '真话，还系了个蝴蝶结。'),
				t('That is how I tell it too. Perhaps that is the trouble.', '我也是这么说话的。问题可能就出在这儿。')
			],
			surprise: [
				t('You are being nice to me. I can taste it.', '你在对我客气，我尝出来了。'),
				t('The odd thing is, I believe you. Nobody has been nice to the person who sells the fruit all week.', '奇怪，我居然信了。这一周都没人对卖水果的人好过。')
			]
		}
	},
	jelly2: {
		guest: 'jelly',
		clue: t('It is holding something small and carefully folded: an old ferry ticket.', '它捧着一样叠得很小心的小东西：一张旧船票。'),
		remembers: {
			visit: 'jelly1',
			lines: {
				fits: t('The window you gave us still shines. We take turns standing in front of it.', '你给的窗还亮着。我们轮流站在它前面。'),
				close: t('I waited on the step. Nobody came, but the step was good.', '我在门口等过了。没人来，不过台阶很好坐。'),
				surprise: t('We kept the weather you gave me. It rains on us gently now, indoors.', '你给的天气我们留着。现在屋里也轻轻下着雨。')
			}
		},
		hello: [
			t('I found this. It says one person, one way. Is that a sad ticket?', '我捡到这个。上面写着：一人，单程。这是一张难过的票吗？'),
			t('I can only stay until the sky changes. I have never seen it finish.', '我只能待到天变色。它变完的样子，我从没见过。')
		],
		ask: t('What does the very end of the night taste like? When it is nearly good, and nearly gone.', '夜的最后一点是什么味道？快要变好，也快要没了的时候。'),
		request: { wants: ['bitter', 'sweet'] },
		replies: {
			fits: [
				t('Oh. It is the same taste as the ticket.', '啊，和这张票是一个味道。'),
				t('Then it is not a sad ticket. It is somebody who was going home.', '那它不是难过的票。是有人要回家。')
			],
			close: [
				t('This is ten minutes before. I can hear it getting ready.', '这是还差十分钟的时候。我听见它在准备了。'),
				t('Ten minutes is long. I can look at everything twice.', '十分钟很长。每样东西我都能看两遍。')
			],
			surprise: [
				t('This is the middle of the day! It is so loud!', '这是大白天！好吵！'),
				t('There are so many of you in it. You all live up here at the same time?', '里面有好多好多人。你们都是同时住在上面的吗？')
			]
		}
	},
	keeper2: {
		guest: 'keeper',
		clue: t('No yawn tonight, only very wide eyes and cold hands around the lantern.', '今晚没打哈欠，只是眼睛睁得很大，冰凉的手捂着灯。'),
		remembers: {
			visit: 'keeper1',
			lines: {
				fits: t('I blinked the light for you at two. Did you see it?', '两点的时候我让灯闪了一下。你看见了吗？'),
				close: t('The awake half climbed the stairs. The other half sends its thanks.', '醒着的那一半把楼梯爬完了。另一半托我谢谢你。'),
				surprise: t('I slept ten minutes. The light managed. I did not know how to feel.', '我睡了十分钟，灯也没事。我都不知道该怎么想。')
			}
		},
		hello: [
			t('They gave me the night off. A whole one. I have been sitting in the dark, guarding it.', '他们给我放了一晚假，整整一晚。我就摸黑坐着，守着它。'),
			t('My bed is there. I do not know what it is for at this hour.', '床就在那儿。这个钟点，我不知道它是干什么用的。')
		],
		ask: t('Something like a blanket that somebody else put on you. No thinking in it. I do enough of that.', '来一杯像别人给你盖上的毯子。别让我动脑子，我想得够多了。'),
		request: { wants: ['warm'], avoids: 'bitter' },
		replies: {
			fits: [
				t('Somebody tucked in the corners.', '连被角都掖好了。'),
				t('Would you turn my lantern down? Not out. Just down.', '帮我把灯调暗点好吗？别关，暗一点就行。')
			],
			close: [
				t('It is a blanket with a letter under it.', '毯子底下还压着一封信。'),
				t('I will read it tomorrow. I am allowed a tomorrow, they say.', '明天再看吧。他们说，我可以有个明天。')
			],
			surprise: [
				t('Now I am more awake than the sea.', '这下我比海还清醒了。'),
				t('Good. I have never seen the town at this hour from down here. It looks like something worth guarding.', '也好。我从没在这个钟点，从下面看过镇子。看着挺值得守的。')
			]
		}
	},
	dancer2: {
		guest: 'dancer',
		clue: t('A bandage on one ankle. The other foot is keeping very still, out of respect.', '一只脚踝缠着绷带。另一只脚一动不动，表示慰问。'),
		remembers: {
			visit: 'dancer1',
			lines: {
				fits: t('I danced for fun, the way your drink did. I jumped first. I landed second.', '我像你那杯酒一样，为了开心跳了一回。我先跳的，落地晚了点。'),
				close: t('I danced for the back wall, and the wall won.', '我跳给后墙看，结果墙赢了。'),
				surprise: t('I sat through a whole song, like you taught me. Then I stood up badly.', '我照你教的，坐着听完了一首歌。然后没站好。')
			}
		},
		hello: [
			t('Two weeks of sitting. Everyone is being so gentle that I could scream.', '得坐两个星期。大家都对我轻声细语，我都想喊了。'),
			t('You are not going to say poor thing, are you?', '你不会也要说“真可怜”吧？')
		],
		ask: t('I want a hug from somebody who is also cross with me. Teeth and all.', '我想要一个一边抱我，一边骂我的拥抱。得带牙的。'),
		request: { wants: ['warm', 'sour'] },
		replies: {
			fits: [
				t('Ow. Yes. Exactly. Thank you.', '嘶。对，就是这样。谢谢。'),
				t('My mother would pour this, if my mother poured things.', '我妈要是会调酒，调出来的就是这杯。')
			],
			close: [
				t('You are only pretending to be cross.', '你是假装生气的。'),
				t('That is all right. You are better at it than my brother. He cried.', '没事，你比我哥强。他哭了。')
			],
			surprise: [
				t('This one says, go on then, see what happens.', '这杯说：行啊，你去跳，看看会怎么样。'),
				t('I could dance with my hands. Nobody said anything about hands.', '我可以用手跳。没人说手不行。')
			]
		}
	},
	tide2: {
		guest: 'tide',
		clue: t('It has brought every stool a small, perfect shell.', '它给每张凳子都带了一枚小小的、完整的贝壳。'),
		remembers: {
			visit: 'tide1',
			lines: {
				fits: t('It rained on Tuesday. I kept my mouth open the whole time.', '星期二下雨了。我从头到尾张着嘴。'),
				close: t('I went to see that harbour. There are more ropes now.', '我去看了那个港口。现在绳子多了。'),
				surprise: t('I watched them under the small roof again. This time I knew what it tasted like.', '我又看见他们挤在小屋檐下。这次我知道那是什么味道了。')
			}
		},
		hello: [
			t('The summer moon is turning me. I must go out a long way, and it will take some time.', '夏天的月亮在推我了。我得退得很远，要花些时候。'),
			t('I have said goodbye to this beach every day. I do not think it believes me.', '我每天都跟这片沙滩道别。它大概不信。')
		],
		ask: t('What do you pour for someone who says goodbye and is smiling, and means neither?', '有人一边笑一边说再见，其实哪样都不是真心的。这种人，你给倒什么？'),
		request: { wants: ['sweet', 'sour'] },
		replies: {
			fits: [
				t('Yes. That is the face they make on the pier.', '对，他们在码头上就是这副表情。'),
				t('I will come back, then. It seems that is what this drink is for.', '那我会回来的。看来这杯酒就是这个意思。')
			],
			close: [
				t('One half of a goodbye. I will use the other half next time.', '半句再见。另外半句，下次再用。'),
				t('Keep the shells. They are what I have instead of a hand to wave.', '贝壳留着吧。我没有手可以挥，只有这个。')
			],
			surprise: [
				t('This does not say goodbye at all. It says, have you eaten?', '这杯根本没说再见。它问的是：吃了吗？'),
				t('In a thousand years nobody has asked me that. I will be back for the rest of the question.', '一千年了，没人这么问过我。剩下的半句，我会回来听的。')
			]
		}
	},
	captain3: {
		guest: 'captain',
		clue: t('The coat is buttoned to the top and the dog is under it.', '外套一直扣到最上面，狗也在里面。'),
		hello: [t('Wind got up on the last crossing. We shared the coat.', '最后一趟起风了，我们俩合穿一件外套。')],
		ask: t('Something to light the stove in here. It has gone out.', '来一杯，把我肚子里的炉子点上。它灭了。'),
		request: { wants: ['warm'] },
		replies: {
			fits: [t('There she goes. I can feel both ears again. All four, counting the dog.', '点着了。两只耳朵都有感觉了。算上狗，四只。')],
			close: [t('A small flame. We will blow on it.', '火苗不大，我们吹一吹。')],
			surprise: [t('That is more wind! Well. At least this wind is on my side.', '这是又灌了一口风！也好，起码这阵风是顺风。')]
		}
	},
	seller3: {
		guest: 'seller',
		clue: t('The hat is being used as a fan.', '草帽被摘下来当扇子用了。'),
		hello: [t('I have made peace with fruit. We are seeing each other again, slowly.', '我跟水果和好了。正在慢慢重新来往。')],
		ask: t('Something like shade with a picnic in it.', '来一杯树荫，树荫下还在野餐的那种。'),
		request: { wants: ['fresh', 'sweet'] },
		replies: {
			fits: [t('I can see the blanket. Somebody brought the good cheese.', '毯子我都看见了。还有人带了好奶酪。')],
			close: [t('Shade, or picnic. I will take whichever this is.', '要么是树荫，要么是野餐。是哪个我都收下。')],
			surprise: [t('This is the walk home, carrying everything. I like that part too.', '这是拎着大包小包回家的路。这段我也喜欢。')]
		}
	},
	dancer3: {
		guest: 'dancer',
		clue: t('New shoes, still shiny, tapping very gently.', '新鞋还亮着，轻轻地点着地。'),
		hello: [t('The ankle says yes. The doctor says slowly. I am saying both.', '脚踝说行，医生说慢点。我两边都答应。')],
		ask: t('I want to taste like the crowd clapping before I have done anything.', '我想喝一杯，像我还没开始跳，大家就已经鼓掌了。'),
		request: { wants: ['sweet'] },
		replies: {
			fits: [t('Oh, stop. No, do not stop.', '哎呀别鼓了。不，别停。')],
			close: [t('Somebody in the third row is clapping. I love that person.', '第三排有个人在鼓掌。我爱那个人。')],
			surprise: [t('Silence, and one cough. Good. Now I have to earn it.', '全场安静，有人咳了一声。好，这下得凭本事了。')]
		}
	},
	keeper3: {
		guest: 'keeper',
		clue: t('There is a list of ships, and a drawing of a cat next to number nine.', '手里有张船只清单，九号旁边画了一只猫。'),
		hello: [t('Eleven ships last night. Nine of them real.', '昨晚十一条船，九条是真的。')],
		ask: t('Something to sharpen a pencil with. I have a long night of small numbers.', '来一杯能削铅笔的。今晚有一长串小数字等着我。'),
		request: { wants: ['bitter'] },
		replies: {
			fits: [t('Every number just sat up straight.', '所有数字都坐直了。')],
			close: [t('Sharp enough for sevens. I will guess the eights.', '写七够尖了。八就靠猜吧。')],
			surprise: [t('Now I want to draw the cat again.', '现在我又想画那只猫了。')]
		}
	},
	jelly3: {
		guest: 'jelly',
		clue: t('It is trying on different expressions. None of them fit yet.', '它在试各种表情，还没有一个合适的。'),
		hello: [t('I have learned a new word. Zing. Do you have any?', '我学了一个新词：滋。你这里有吗？')],
		ask: t('I want my whole light to go small and then very big, like a wink.', '我想让整个光先缩得小小的，再一下子变大，像眨眼睛。'),
		request: { wants: ['sour'] },
		replies: {
			fits: [t('Zing! I winked! All of me winked!', '滋！我眨眼了！整个我都眨了！')],
			close: [t('Half a wink. Is that only called a blink?', '眨了一半。那是不是只能叫眯了一下？')],
			surprise: [t('No zing. This one goes hmmm. I will learn that word too.', '没有滋。这个是“嗯……”。这个词我也学会了。')]
		}
	},
	tide3: {
		guest: 'tide',
		clue: t('The water beyond the jetty is unusually still, as if it were listening.', '码头外的水静得出奇，好像在听。'),
		hello: [t('I said I would be a long way out. I was. It was not far.', '我说过会退得很远。确实退了，也没多远。')],
		ask: t('Pour me the hour when the sand is still hot and the wind has turned cold.', '给我倒一杯那个钟点：沙子还烫着，风已经凉了。'),
		request: { wants: ['warm', 'fresh'] },
		replies: {
			fits: [t('That hour. I always arrive just after it. Now I know what I miss.', '就是那个钟点。我总是晚到一步，现在知道错过了什么。')],
			close: [t('The sand, or the wind. One of them waited for me.', '沙子，或者风，总有一个等了我。')],
			surprise: [t('Another hour altogether. I did not know there were so many up here.', '这完全是另一个钟点。原来你们上面有这么多钟点。')]
		}
	}
};

export type VisitId = keyof typeof visits | keyof typeof LATER;
export const VISITS = { ...visits, ...LATER } as unknown as Record<VisitId, Visit>;
export const VISIT_IDS = Object.keys(VISITS) as VisitId[];

/** The season: people at sunset, then spirits after midnight. */
const WRITTEN: VisitId[][] = [
	['captain1', 'seller1', 'jelly1'],
	['dancer1', 'keeper1', 'tide1'],
	['captain2', 'seller2', 'jelly2'],
	['keeper2', 'dancer2', 'tide2'],
	['captain3', 'dancer3', 'jelly3'],
	['seller3', 'keeper3', 'tide3'],
	...LATER_NIGHTS
];
/** After the season the regulars keep coming, in turn. */
const REPEATING: VisitId[][] = [
	['captain3', 'dancer3', 'jelly3'],
	['seller3', 'keeper3', 'tide3'],
	['dancer3', 'captain3', 'tide3'],
	['keeper3', 'seller3', 'jelly3']
];
export const WRITTEN_NIGHTS = WRITTEN.length;

export const visitsOn = (night: number): VisitId[] =>
	WRITTEN[night - 1] ?? REPEATING[(night - 1 - WRITTEN_NIGHTS) % REPEATING.length];

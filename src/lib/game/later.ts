// Nights 7 to 21. The story of the old ferry, told by the people who each think it was their fault.
import type { Line } from './words.ts';

const t = (en: string, zh: string): Line => ({ en, zh });

export const LATER = {
	// ---- night 7, Lantern Night ----
	captain4: {
		guest: 'captain',
		clue: t('Two paper lanterns under one arm. One has a paw print on it.', '胳膊下夹着两盏纸灯笼，其中一盏上有个爪印。'),
		remembers: {
			visit: 'captain2',
			lines: {
				fits: t('The dog still talks about that cake.', '狗到现在还念叨着那个蛋糕。'),
				close: t('The dog thought the birthday was very well organised.', '狗觉得那场生日办得很有条理。'),
				surprise: t('I made another speech at breakfast. The dog left the room.', '早饭时我又讲了几句。狗走开了。')
			}
		},
		hello: [
			t('We float one tonight for everybody we miss. This is for my grandmother.', '今晚，想念谁就为谁放一盏灯。这盏是给我外婆的。'),
			t('She ran the ferry before me. The old one. You are standing in half of it.', '我之前是她开渡船，那条老船。你现在就站在半条船里。')
		],
		fact: t('Your bar is half of the old ferry. The captain’s grandmother was at the wheel. The other half lies in the west cove.', '你的酒吧是半条老渡船，当年掌舵的是船长的外婆。另一半躺在西边小湾里。'),
		ask: t('Something that glows, and does not go out when the wind gets at it.', '来一杯会发光的，风吹过来也不灭。'),
		request: { wants: ['warm', 'sweet'] },
		replies: {
			fits: [t('That one would cross any water.', '这一盏，什么水都漂得过去。'), t('She never told me how the ferry broke. She only said, everyone got home. Then she talked about soup.', '船是怎么断的，她从没告诉过我。只说大家都到家了，然后就开始讲汤。')],
			close: [t('It flickers a bit. So did she, before breakfast.', '有点一闪一闪的。她没吃早饭的时候也这样。'), t('I asked her about the wreck once. She said everyone got home, and gave me more soup.', '我问过她一次沉船的事。她说大家都到家了，又给我添了碗汤。')],
			surprise: [t('That one went out, and now I am sitting in the dark with it. It is rather nice.', '这盏灭了，我就陪它坐在黑里。还挺好。'), t('She liked the dark. She said it was the only time the island stopped asking her for things.', '她喜欢天黑。她说只有那时候，岛上才没人找她要这要那。')]
		}
	},
	wright1: {
		guest: 'wright',
		clue: t('Sawdust in the eyebrows. Knocks twice on the counter, and listens.', '眉毛里都是木屑。在吧台上敲两下，侧耳听了听。'),
		hello: [
			t('Good wood, this. I should know. I built her.', '好木头。我当然知道，这船是我造的。'),
			t('She was a ferry then. Now somebody has put shelves in my boat.', '那时候它还是渡船。现在有人在我的船里钉了架子。')
		],
		fact: t('The shipwright built the ferry, and does not much like to talk about it.', '渡船是船匠造的，不过船匠不太愿意提。'),
		ask: t('Pour me something plain. Strong as a plank. Do not decorate it.', '来杯实在的，像木板一样结实。别加花样。'),
		request: { wants: ['bitter'], avoids: 'sweet' },
		replies: {
			fits: [t('Hm. No nonsense in that. Straight grain all the way through.', '嗯，不啰嗦。木纹从头直到尾。'), t('The shelves are level, at least. I checked. Twice, while you poured.', '架子倒是水平的。你倒酒的时候，我量了两遍。')],
			close: [t('A good plank, with a bit of varnish on it.', '是块好木板，就是上了点漆。'), t('I will allow it. I varnished her myself, the summer she was launched.', '行吧。下水那年夏天，漆还是我亲手刷的。')],
			surprise: [t('That is a cushion. I asked for a plank.', '这是坐垫。我要的是木板。'), t('Nobody ever offered me a cushion on this boat. I will sit a while longer.', '在这条船上，还从没人给过我坐垫。那我再坐一会儿。')]
		}
	},
	lamp1: {
		guest: 'lamp',
		clue: t('An old ship’s lamp, floating at the height of a hand. There is seawater in the glass.', '一盏旧船灯，浮在手提着的高度。灯罩里装着海水。'),
		hello: [
			t('So many small lights on the water tonight. I came up to ask if one of them was me.', '今晚水面上有好多小灯。我上来问问，里面有没有我。'),
			t('I used to hang on a boat. I do not remember which way up.', '我以前挂在一条船上。哪边朝上，我不记得了。')
		],
		ask: t('I have been cold for so long. Could you light something, very low down in me?', '我冷了好久好久。能不能在我最底下，点着一点什么？'),
		request: { wants: ['warm'] },
		replies: {
			fits: [t('There. A small one. I had forgotten the sound it makes.', '亮了，小小的一点。我都忘了它会出声。'), t('It goes, hff. Listen. Hff.', '它会“呼”的一下。你听，呼。')],
			close: [t('It is lit, and it is thinking about it.', '点是点着了，它还在考虑。'), t('Thank you. I will not move until it decides.', '谢谢。在它决定之前，我一动都不动。')],
			surprise: [t('Oh. That is more sea.', '哦，又是海。'), t('It is good sea, though. You even put some sky in it.', '不过是很好的海。你连天空都放进去了一点。')]
		}
	},
	// ---- night 8, mist ----
	postie1: {
		guest: 'postie',
		clue: t('A wet bag, dry letters. One envelope has gone yellow.', '包是湿的，信是干的。有个信封已经发黄了。'),
		hello: [
			t('This fell out from behind the sorting shelf. It is thirty-one years late. I have never been more than a day late in my life.', '这封信从分拣架后面掉出来，晚了三十一年。我这辈子送信，从没晚过一天以上。'),
			t('It is addressed to the ferry, so I suppose that is you. It says, Hold the boat. I am coming, whatever the weather.', '收件人是渡船，那大概就是你了。上面写着：等等我，不管什么天气，我一定来。')
		],
		fact: t('On the night of the storm, somebody wrote to ask the ferry to wait for them.', '风暴那晚，有人写信请渡船等一等。'),
		ask: t('Pour me an apology that I can carry on a bicycle. Bright and quick.', '给我倒一份骑车也能带的道歉。要明亮，要利索。'),
		request: { wants: ['sour', 'fresh'] },
		replies: {
			fits: [t('Apology accepted. By me, from me. The bag feels lighter already.', '道歉收到。我向我道的歉。包都变轻了。')],
			close: [t('Half an apology. I will say the rest at the next house.', '半份道歉。剩下的我到下一家再说。')],
			surprise: [t('This is not an apology, this is somebody asking me to come in. Nobody ever asks the post to come in.', '这不是道歉，这是有人请我进屋坐。从来没人请邮差进屋坐。')]
		}
	},
	seller4: {
		guest: 'seller',
		clue: t('Ink on the fingers, and a price tag stuck to one sleeve.', '手指上沾着墨，袖子上粘着一张价签。'),
		remembers: {
			visit: 'seller2',
			lines: {
				fits: t('I wore my real face to work. Two customers asked if I had changed my hair.', '我带着自己真正的脸去上班。有两个客人问我是不是换发型了。'),
				close: t('I told somebody the truth today. I still put the ribbon on.', '今天我跟人说了真话。蝴蝶结还是系上了。'),
				surprise: t('I have been practising believing people. It takes up the whole morning.', '我在练习相信别人。一练就是一上午。')
			}
		},
		hello: [
			t('I have made a new sign. It says, These are sour, and so am I before nine.', '我写了块新牌子：果子是酸的，九点以前的我也是。'),
			t('I sold everything by ten.', '十点不到就卖光了。')
		],
		ask: t('I want to celebrate, but quietly, so that I do not frighten it off. A sweet thing, with a breeze through it.', '想庆祝一下，但要小声点，别把好事吓跑了。甜甜的，再透点风。'),
		request: { wants: ['sweet', 'fresh'] },
		replies: {
			fits: [t('That is it. Good news, with the window open.', '就是这个。开着窗的好消息。'), t('A trader from the mainland read my sign and laughed. Then asked what I wanted for the whole stall.', '有个大陆来的商人看了牌子直笑，然后问我，整个摊子卖多少钱。')],
			close: [t('Good news, standing in the doorway.', '好消息，还站在门口。'), t('There is a trader who wants to buy my stall. I said I would think. I am thinking so loudly.', '有个商人想买我的摊子。我说要想想。我想得好大声。')],
			surprise: [t('Well, this has startled it. But it is still here.', '这下把它吓了一跳。不过还在。'), t('Somebody wants to buy my stall, you see. I thought good news would feel more like fruit.', '是这样，有人想买我的摊子。我还以为好消息会更像水果一点。')]
		}
	},
	echo1: {
		guest: 'echo',
		clue: t('Somebody has put a large shell on the stool. Something inside it is breathing.', '凳子上放着一只大贝壳，里面有什么在呼吸。'),
		hello: [
			t('Hello? Hello. Oh, good. That second one was you.', '有人吗？有人吗。哦，太好了，第二声是你说的。'),
			t('I have only ever said the last thing that somebody else said. Tonight I would like to go first.', '我一直只会重复别人的最后一句。今晚我想先开口。')
		],
		ask: t('Something sharp enough to be the beginning of a sentence.', '来一杯够尖的，能当一句话的开头。'),
		request: { wants: ['sour'] },
		replies: {
			fits: [t('And so! You hear that? And so! Anything at all could come after that.', '“于是！”你听见没？“于是！”后面接什么都行。')],
			close: [t('Well. “Well” is nearly a beginning. People lean in for “well”.', '“嗯……”差不多也算开头。一听“嗯”，大家都会凑过来。')],
			surprise: [t('Mmm. That is the end of a sentence. I know all about those. Nobody ever gave me such a comfortable one.', '唔。这是一句话的结尾。结尾我最熟了，可从没人给过我这么舒服的。')]
		}
	},
	// ---- night 9 ----
	keeper4: {
		guest: 'keeper',
		clue: t('The lantern is off. There is earth on both knees.', '灯没有点。两个膝盖上都是泥。'),
		remembers: {
			visit: 'keeper2',
			lines: {
				fits: t('I slept until noon, with the corners tucked in. I did not know that noon had birds in it.', '我掖好被角，睡到了中午。原来中午有鸟叫。'),
				close: t('I read the letter under the blanket. It said, go outside in the daytime.', '毯子底下那封信我看了。上面说，白天出去走走。'),
				surprise: t('I still walk through the town at that hour. I nod to the bakery. It nods back.', '那个钟点我还是会去镇上走走。我朝面包店点点头，它也朝我点点头。')
			}
		},
		hello: [
			t('I have been gardening. In a place where nobody goes.', '我去种花了。在一个没人去的地方。'),
			t('Please do not ask me which place.', '请别问我是哪里。')
		],
		ask: t('I carried something heavy today. I want a drink that sits down beside me and says nothing sharp.', '今天搬了很重的东西。想要一杯能在我旁边坐下，不说一句尖话的。'),
		request: { wants: ['warm'], avoids: 'sour' },
		replies: {
			fits: [t('Good company. It did not ask either.', '真是好伴。它也没问。'), t('Pink ones and yellow ones, if you must know. They do not mind the salt.', '非要知道的话，粉的和黄的。它们不怕咸。')],
			close: [t('It very nearly said something. I saw it stop itself.', '它差点就开口了，我看见它忍住了。'), t('Flowers. I was planting flowers. There, now you have it.', '花。我在种花。好了，你知道了。')],
			surprise: [t('This one asks questions.', '这杯会问问题。'), t('All right. They are flowers. They are for a boat. That is as far as I can get tonight.', '好吧，是花，给一条船的。今晚只能说到这儿了。')]
		}
	},
	dancer4: {
		guest: 'dancer',
		clue: t('No bandage. A large envelope is being sat on, so that it cannot escape.', '绷带拆了。屁股底下压着一个大信封，怕它跑掉。'),
		remembers: {
			visit: 'dancer2',
			lines: {
				fits: t('I told my mother about your drink. She says you got it exactly right.', '我跟我妈说了你那杯酒。她说你调得一点没错。'),
				close: t('My brother has stopped crying. I sent him your regards, and he started again.', '我哥不哭了。我替你问了声好，他又哭了。'),
				surprise: t('I danced a whole evening with my hands. Somebody threw a flower. I caught it, naturally.', '我用手跳了一整晚。有人扔了朵花，我当然接住了。')
			}
		},
		hello: [
			t('It is from a dance company on the mainland. A real one, with curtains.', '是大陆一家舞团寄来的。正规的，有幕布的那种。'),
			t('I have not opened it. I have only danced around it.', '我还没拆，只是围着它跳了几圈。')
		],
		ask: t('I need the quick kind of courage, that is over before I notice. Nothing cosy, or I will never get up.', '我要那种快的勇气，还没回过神就过去了。别太暖，不然我就不想起来了。'),
		request: { wants: ['sour'], avoids: 'warm' },
		replies: {
			fits: [t('Ha! You open it. No, I will. I have. They want me!', '哈！你来拆。不，我来。拆了。他们要我！'), t('They want me when the summer ends. Oh. When the summer ends.', '夏天结束的时候去。哦。夏天结束的时候。')],
			close: [t('I got one corner open. I can see a comma.', '拆开了一个角，看见一个逗号。'), t('All right, all of it. They want me, when the summer ends. Why did it have to be such a nice summer?', '好，全拆了。他们要我，夏天一结束就去。这个夏天干吗要这么好呢？')],
			surprise: [t('That is not courage. That is somebody holding my coat while I decide.', '这不是勇气。这是有人替我拿着外套，等我决定。'), t('I have opened it. They want me at the end of the summer. Do not let go of the coat.', '我拆了。他们要我夏天结束就去。外套你先别松手。')]
		}
	},
	jelly4: {
		guest: 'jelly',
		clue: t('It has brought three friends. They are at the jetty, pretending to be bubbles.', '它带了三个朋友来，都在码头边假装是泡泡。'),
		remembers: {
			visit: 'jelly2',
			lines: {
				fits: t('I keep the ticket under our window. It looks at home.', '我把那张票放在我们的窗下面。它看起来像到家了。'),
				close: t('I used the ten minutes you gave me. I looked at everything twice, and at you three times.', '你给的十分钟我用了。每样东西看了两遍，你看了三遍。'),
				surprise: t('I told them about the loud middle of the day. They asked to hear it again, but quieter.', '我跟大家讲了那个好吵的大白天。他们说，再讲一遍，小声点。')
			}
		},
		hello: [t('I promised to bring them back a word that we do not have.', '我答应给它们带一个我们没有的词回去。')],
		ask: t('What do you say when somebody has been gone all day, and then the door opens? I want that one. With no edges on it.', '有人出去了一整天，然后门开了。那时候你们说什么？我想要那个词，不要带棱角的。'),
		request: { wants: ['sweet'], avoids: 'sour' },
		replies: {
			fits: [t('Oh! It is hardly a word. It is the sound of getting up quickly.', '啊！这都不算词，是一下子站起来的声音。'), t('They heard it from the jetty. Look, they are all glowing.', '它们在码头那边听见了。你看，全亮了。')],
			close: [t('It is the word, said from another room.', '是那个词，从隔壁房间说出来的。'), t('That is all right. We can hear through rooms.', '没关系，隔着房间我们也听得见。')],
			surprise: [t('This is the word for going out of the door.', '这是出门时说的词。'), t('We have that one. But nobody ever told us how it sounds to the person who stays.', '这个我们有。可从没人告诉我们，留下的那个人听起来是什么感觉。')]
		}
	},
	// ---- night 10, rain ----
	wright2: {
		guest: 'wright',
		clue: t('Comes in with wet shoulders, and goes straight to look at the joints.', '肩膀淋湿了，一进门先去看木头的接缝。'),
		remembers: {
			visit: 'wright1',
			lines: {
				fits: t('I have thought about that plain drink of yours. There are not many of those left.', '你那杯实在的酒，我一直想着。现在这样的不多了。'),
				close: t('Varnish and all, I slept well after that one.', '虽然上了漆，那晚我睡得不错。'),
				surprise: t('I have bought a cushion. I blame you.', '我买了个坐垫。都怪你。')
			}
		},
		hello: [
			t('Thirty-one years, and half of her missing, and she does not leak.', '三十一年了，还缺了一半，居然不漏水。'),
			t('Look behind your top shelf, under the blue paint. There is a word. HOME, it says.', '你看最上面那层架子后面，蓝漆底下有个词。写着 HOME，“归”。')
		],
		fact: t('Under the paint behind the top shelf is a word: HOME. It is only half of the ferry’s name.', '最上层架子后面的漆下有个词：HOME，“归”。这只是船名的一半。'),
		ask: t('Give me something with some depth to it. Dark at the bottom, and warm where you stand.', '来杯有深度的。底下是暗的，站的地方是暖的。'),
		request: { wants: ['bitter', 'warm'] },
		replies: {
			fits: [t('There is a keel in that.', '这杯有龙骨。'), t('The rest of her name went with the rest of her. Ask me another night.', '名字的另一半，跟着船的另一半走了。改天再问我吧。')],
			close: [t('It floats. I would want to look underneath.', '浮得起来。不过我想看看底下。'), t('It is half a name. I painted it, so I should know. Ask me another night.', '那是半个名字。我亲手写的，我当然知道。改天再问我吧。')],
			surprise: [t('That is all sail, and no keel.', '这全是帆，没有龙骨。'), t('She was like that too, on a good morning. There was a second word. I do not say it often.', '天气好的早晨，它也是这样。后面还有一个词，我不常说。')]
		}
	},
	inspector1: {
		guest: 'inspector',
		clue: t('A clipboard in a plastic bag. A very straight parting, slightly rained on.', '夹板套着塑料袋。头发分得笔直，淋了点雨。'),
		hello: [
			t('I am here to inspect the vessel. I was not told that the vessel had stools.', '我来检查这艘船。没人告诉我船上有凳子。'),
			t('Form nine: is it seaworthy? Form ten: is anybody happy on it? They added form ten last year, and nobody knows what to do with it.', '九号表：适合出海吗？十号表：船上有人开心吗？十号表是去年加的，谁都不知道怎么填。')
		],
		ask: t('Something correct, please. Crisp edges. Nothing sticky, because of the forms.', '请来一杯合规的。边缘清爽。不要黏的，我有表格。'),
		request: { wants: ['fresh'], avoids: 'sweet' },
		replies: {
			fits: [t('Correct. Entirely correct. I have ticked form ten, and I do not know why.', '合规，完全合规。十号表我打了勾，也不知道为什么。')],
			close: [t('Mostly correct. I have written, see over. There is nothing over.', '基本合规。我写了“见背面”。背面什么都没有。')],
			surprise: [t('There is no box for this. I shall have to draw one. I have not drawn anything since I was nine.', '表上没有这一格，我得自己画一个。九岁以后我就没画过东西了。')]
		}
	},
	lamp2: {
		guest: 'lamp',
		clue: t('It sways a little, as if something were still carrying it.', '它轻轻晃着，好像还有什么在载着它走。'),
		remembers: {
			visit: 'lamp1',
			lines: {
				fits: t('It is still lit, down there. Hff.', '底下那一点还亮着。呼。'),
				close: t('It decided. It took three days, but it decided.', '它决定了。花了三天，不过决定了。'),
				surprise: t('I have been practising with the bit of sky you gave me.', '你给我的那点天空，我一直在练习。')
			}
		},
		hello: [
			t('I have remembered something. There was a hook, and the hook was in the bow, and I was in front of everybody.', '我想起来一点。有个钩子，钩子在船头，我在所有人前面。'),
			t('I was the first thing that the dark met.', '黑暗最先碰到的，就是我。')
		],
		ask: t('I want to taste that again. Cold, and deep, and a little proud.', '我想再尝尝那个味道。冷冷的，深深的，还有点骄傲。'),
		request: { wants: ['bitter', 'fresh'] },
		replies: {
			fits: [t('Yes. That is the spray. That is everybody behind me, safe.', '对，这是浪花。这是大家都在我身后，平平安安。'), t('There was a bell, too. It was always too loud. I miss it.', '还有一口钟，总是太吵。我很想它。')],
			close: [t('I am going second. It is drier.', '我走在第二个。比较干。'), t('Somebody else must have gone first tonight. I hope they know how it is done.', '今晚一定有别人走在最前面。希望那位知道该怎么做。')],
			surprise: [t('This is what it was like at the back, with the blankets.', '这是船尾的感觉，那边有毯子。'), t('They were singing back there. I never knew. I only ever looked ahead.', '后面的人在唱歌呢。我从来不知道，我只顾着看前面。')]
		}
	},
	// ---- night 11, mist ----
	painter1: {
		guest: 'painter',
		clue: t('Blue up to the elbows. There is a painting on the next stool, still wet.', '胳膊肘以下全是蓝的。旁边凳子上放着一幅没干的画。'),
		hello: [
			t('I paint the same cove every year. This is the thirty-first. My family has asked me to stop giving them away.', '我每年都画同一个海湾，这是第三十一幅。家里人求我别再送了。'),
			t('I began the morning after the storm. I had sat up at the window all night. At ten o’clock the lighthouse went dark, and it was ten minutes before it came back.', '是从风暴第二天早上开始画的。那晚我在窗边坐了一夜。十点钟，灯塔灭了，过了十分钟才又亮起来。')
		],
		fact: t('On the night of the storm, the lighthouse was dark for ten minutes.', '风暴那晚，灯塔黑了十分钟。'),
		ask: t('I have run out of yellow. Could you pour me some? The fat kind, that you get at five o’clock.', '我的黄色用完了。能给我倒一点吗？要下午五点那种厚厚的黄。'),
		request: { wants: ['sweet', 'warm'] },
		replies: {
			fits: [t('That is five o’clock. Keep the painting. No, please do. My family will be so pleased.', '这就是五点钟。画送你了。真的，请收下，我家里人会很高兴。')],
			close: [t('Half past four. Still very good light.', '四点半。光线也很不错。')],
			surprise: [t('That is a colour I do not have. Hold it up. Higher. Do not move for an hour.', '这个颜色我没有。举起来，再高点。一个小时别动。')]
		}
	},
	captain5: {
		guest: 'captain',
		clue: t('The dog is carrying a soup ladle, with great importance.', '狗叼着一只汤勺，神情十分庄重。'),
		remembers: {
			visit: 'captain4',
			lines: {
				fits: t('Her lantern went all the way past the point, still lit.', '她那盏灯一直漂过了海角，还亮着。'),
				close: t('Her lantern flickered, and then it went on for miles.', '她那盏灯闪了几下，又漂了好几里。'),
				surprise: t('Her lantern went out by the jetty. I think she only wanted to stay near the bar.', '她那盏灯在码头边就灭了。我想，她只是想待在酒吧旁边。')
			}
		},
		hello: [
			t('I have been clearing out her kitchen. Forty ladles, and one logbook.', '我在收拾她的厨房。四十把汤勺，一本航海日志。'),
			t('The last page says: Waited for one. Left late. Everyone home. Who did she wait for?', '最后一页写着：等一人。晚开。全员到家。她等的是谁呢？')
		],
		fact: t('The last page of the ferry’s logbook: “Waited for one. Left late. Everyone home.”', '渡船日志的最后一页：“等一人。晚开。全员到家。”'),
		ask: t('I want her soup. You cannot make soup, I know. But try. It was never sweet.', '我想喝她煮的汤。我知道你不会煮汤，试试看。她的汤从来不甜。'),
		request: { wants: ['warm'], avoids: 'sweet' },
		replies: {
			fits: [t('More pepper than sense. That is her.', '胡椒放得没道理。这就是她。'), t('She would have told you that your floor needs sweeping. Then she would have liked you.', '她会先说你这地该扫了，然后就会喜欢上你。')],
			close: [t('It is her soup on the day after.', '是第二天的汤。'), t('That was the better day, she always said. I never believed her until now.', '她老说第二天的更好喝。我到现在才信。')],
			surprise: [t('That is not soup at all. That is what she drank when she thought I was asleep.', '这哪是汤。这是她以为我睡着了，自己喝的那个。'), t('I had forgotten that. The one glass in the sink. Thank you.', '我都忘了。水池里那只杯子。谢谢你。')]
		}
	},
	fog1: {
		guest: 'fog',
		clue: t('The stool is taken, but only up to a point. The edges keep drifting off.', '凳子上有人，但只坐到一定程度。边缘一直在飘走。'),
		hello: [
			t('Do excuse me. I am all over the place.', '不好意思，我有点到处都是。'),
			t('Everybody slows down when I arrive. I used to think that it was respect.', '我一来，大家都慢下来。我以前还以为那是尊敬。')
		],
		ask: t('I should like to be one thing, for the length of one drink. Something with an outline. Dark ink, if you have it.', '在一杯酒的时间里，我想只当一样东西。要有轮廓的。有浓墨最好。'),
		request: { wants: ['bitter'] },
		replies: {
			fits: [t('Good heavens. I have elbows.', '天哪，我有胳膊肘了。')],
			close: [t('I am very nearly a person. Or a coat on a hook. I am happy with either.', '我差一点就像个人了。也可能像挂着的外套。哪个我都高兴。')],
			surprise: [t('Oh, now I am in even more places. I can see your roof from here. Somebody has left a very nice shell on it.', '哎呀，这下更是到处都是了。我都看得见你的屋顶，上面有一枚很漂亮的贝壳。')]
		}
	},
	// ---- night 12 ----
	seller5: {
		guest: 'seller',
		clue: t('A contract, folded very small, and a seedling in a teacup.', '一份折得很小的合同，还有一棵种在茶杯里的小苗。'),
		remembers: {
			visit: 'seller4',
			lines: {
				fits: t('I left the window open for the good news. The trader climbed in, more or less.', '我给好消息留了窗。结果差不多是那个商人爬进来了。'),
				close: t('The good news came in and sat down. It has not taken its coat off.', '好消息进来坐下了，外套还没脱。'),
				surprise: t('I am still startled, since you ask.', '你问起来，我到现在还没缓过来。')
			}
		},
		hello: [
			t('The trader would pay enough for a whole year of not smiling at anyone.', '那商人给的钱，够我一整年不用对谁笑。'),
			t('I wrote yes. I wrote no. There is a hole in the paper now.', '我写了“好”，又写了“不”。现在纸上有个洞。')
		],
		ask: t('Let me taste that year. All that empty quiet, with nothing sour in it.', '让我尝尝那一年。空空的，静静的，一点酸的都没有。'),
		request: { wants: ['fresh'], avoids: 'sour' },
		replies: {
			fits: [t('So quiet. I could hear myself think, and what I thought was, who is watering the seedlings?', '真安静。我都听得见自己在想什么了。我在想：谁在给小苗浇水？'), t('How annoying.', '真讨厌。')],
			close: [t('It is quiet, with somebody moving about next door.', '安静是安静，就是隔壁有人走来走去。'), t('I think the somebody is me. I think I would be opening up again by Thursday.', '我想那个人就是我。我看撑不到星期四，我又要出摊了。')],
			surprise: [t('That is a market day. That is the whole street shouting.', '这是赶集的日子，整条街都在吆喝。'), t('And my first thought was, good, they have come. Oh dear. That is my answer, is it not?', '我第一个念头居然是：太好了，都来了。完了，这就是我的答案吧？')]
		}
	},
	dancer5: {
		guest: 'dancer',
		clue: t('Ten small shoes are hanging from one shoulder. None of them match.', '一边肩上挂着十只小鞋，没有一双是成对的。'),
		remembers: {
			visit: 'dancer4',
			lines: {
				fits: t('The letter is on my wall now. I jump when I walk past it.', '那封信贴在我墙上了。每次路过我都跳一下。'),
				close: t('I have read it all now. It was a very good comma.', '信我全看完了。那个逗号真不错。'),
				surprise: t('You can let go of the coat now. No. Not yet.', '外套你可以松手了。不，先别。')
			}
		},
		hello: [
			t('I have started teaching. Nine children, and the baker. The baker is the worst, and will not stop.', '我开始教跳舞了。九个小孩，加上面包师傅。师傅跳得最差，还停不下来。'),
			t('I was supposed to be packing.', '我本来该收拾行李的。')
		],
		ask: t('Make me something with everybody in it, all slightly out of time. Sugar and elbows.', '来一杯大家都在里面的，每个人都慢半拍。有糖，也有胳膊肘。'),
		request: { wants: ['sweet', 'sour'] },
		replies: {
			fits: [t('There is the baker, coming in late with both arms. Perfect.', '面包师傅来了，晚了一拍，两只胳膊一起上。完美。'), t('If I go, who is going to tell the baker about the left foot?', '我要是走了，谁来告诉师傅该出左脚？')],
			close: [t('That is the front row. They practised.', '这是第一排，他们练过的。'), t('I like the back row best. Nobody expects the back row to leave.', '我最喜欢后排。没人觉得后排的人会走。')],
			surprise: [t('That is the hall after they have all gone home.', '这是大家都回家以后的排练厅。'), t('One shoe on the floor. I stood there for an hour yesterday, so I know this one.', '地上落着一只鞋。昨天我在那儿站了一个小时，所以认得这个味道。')]
		}
	},
	tide4: {
		guest: 'tide',
		clue: t('The stool has been pulled a little towards the door. It does not seem to have noticed.', '凳子被往门口拖了一点。它自己好像没发觉。'),
		remembers: {
			visit: 'tide2',
			lines: {
				fits: t('I said that I would come back. I had never said it before. I only ever did it.', '我说过会回来。以前我从没说过，只是每次都回来了。'),
				close: t('I have used the other half of the goodbye. It was harder than the first.', '另外半句再见，我用掉了。比前半句难。'),
				surprise: t('I have come for the rest of the question. No. I have not eaten.', '我来听剩下的半句。还没，我还没吃。')
			}
		},
		hello: [
			t('People put lanterns on me the other night. I carried them as far as I could.', '那天晚上，大家把灯放在我身上。我尽量送得很远。'),
			t('I have carried heavier. Once I carried something the wrong way, on purpose. Nobody ever mentioned it.', '更重的我也送过。有一回，我故意往反方向送。从来没人提起。')
		],
		ask: t('I make everything round, in the end. Pour me something hot and jagged, that I cannot wash smooth.', '什么东西到我这儿，最后都会磨圆。来一杯又烫又扎的，让我磨不平。'),
		request: { wants: ['warm', 'sour'] },
		replies: {
			fits: [t('It has corners. I have turned it over and over, and it still has corners.', '它有棱角。我翻来覆去，棱角还在。'), t('I shall keep it with the anchors.', '我要把它和那些锚放在一起。')],
			close: [t('A pebble. But one that put up a fight.', '是颗卵石，不过抵抗过。'), t('I respect that. It is usually cliffs.', '我很佩服。一般只有悬崖才这样。')],
			surprise: [t('Ah. You have made it round already, to save me the work.', '啊，你先替我磨圆了，省得我动手。'), t('That is the kindest thing anyone has done for me since the breakwater.', '自从有了防波堤，这是别人为我做过的最体贴的事。')]
		}
	},
	// ---- night 13 ----
	student1: {
		guest: 'student',
		clue: t('Three pens in the hair, all red. A tower of books on the next stool.', '头发里插着三支笔，全是红的。旁边凳子上堆着一摞书。'),
		hello: [
			t('My thesis is on whether waves ever repeat. Four hundred pages. So far, no.', '我的论文研究海浪会不会重复。写了四百页，目前是不会。'),
			t('It is due tomorrow, and I have just seen one that I recognise.', '明天就要交了，可我刚才看到一个认识的浪。')
		],
		ask: t('I need my head rinsed out. Whatever is the opposite of a footnote.', '我需要把脑袋冲一冲。来一杯脚注的反义词。'),
		request: { wants: ['fresh'] },
		replies: {
			fits: [t('Empty. Gloriously empty. There is one sentence left in here, and it is the good one.', '空了，空得真痛快。里面只剩一句话，还正好是最好的那句。')],
			close: [t('Rinsed. There is still a small footnote behind one ear.', '冲干净了。耳朵后面还夹着一条小脚注。')],
			surprise: [t('That is a whole new chapter. I am furious. May I borrow a pen?', '这是全新的一章。气死我了。能借支笔吗？')]
		}
	},
	keeper5: {
		guest: 'keeper',
		clue: t('A very old logbook. One page is folded over, and held shut with a clip.', '一本很旧的值班日志。有一页折了起来，用夹子夹着。'),
		remembers: {
			visit: 'keeper4',
			lines: {
				fits: t('I told the flowers about you. You are the only ones who know about each other.', '我跟花说起过你。只有你们知道彼此。'),
				close: t('You have not told anyone about the flowers. I have been listening.', '花的事你没跟别人说。我一直听着呢。'),
				surprise: t('That drink asked me questions. I have been answering them all week.', '那杯酒问了我好多问题，我答了一个星期。')
			}
		},
		hello: [
			t('The painter brought a cake up to the lighthouse. Nobody brings me cake unless they know something.', '画家给灯塔送了块蛋糕。没事谁会给我送蛋糕，一定是知道了什么。'),
			t('There is a page here that I have not read in thirty-one years. I know what it says. I wrote it.', '这里有一页，我三十一年没看了。写的什么我知道，是我自己写的。')
		],
		ask: t('I do not want to read it tonight. I want to want to. Something that is bitter, and then is not.', '今晚我还不想看。我想先有想看的心。来一杯先是苦，后来就不苦的。'),
		request: { wants: ['bitter', 'sweet'] },
		replies: {
			fits: [t('First the one, and then the other. So it can be done.', '先是这个，再是那个。原来是可以的。'), t('Soon, then. Not tonight. But I have taken off the clip.', '那就快了。今晚不行。不过夹子我拿下来了。')],
			close: [t('It is still only the first half.', '还只到前一半。'), t('That is all right. I am good at waiting up.', '没关系，我最会熬夜等了。')],
			surprise: [t('This one has never done anything wrong in its life.', '这杯一辈子都没做过错事。'), t('I would like to get to know it. I think that we could do each other good.', '我想跟它认识认识。我们俩说不定能互相帮帮忙。')]
		}
	},
	lamp3: {
		guest: 'lamp',
		clue: t('The water in the glass has gone down by half.', '灯罩里的水少了一半。'),
		remembers: {
			visit: 'lamp2',
			lines: {
				fits: t('I have found the bell. It is in the mud. It is still too loud.', '我找到那口钟了，在泥里。还是太吵。'),
				close: t('I asked who went first that night. Nobody down there will say.', '我问过那晚是谁走在最前面。底下谁都不肯说。'),
				surprise: t('I have been learning the song from the back of the boat. I have the low part.', '我在学船尾那首歌。我唱低音。')
			}
		},
		hello: [
			t('I remember the rain now. And a hand, putting me on the hook, and a voice that said, keep up, little one.', '我想起那场雨了。有只手把我挂到钩子上，有个声音说：跟紧点，小家伙。'),
			t('And after that I do not remember, because I went out.', '后来的事我就不记得了，因为我灭了。')
		],
		fact: t('The ferry’s own lamp went out that night, too.', '那晚，渡船自己的灯也灭了。'),
		ask: t('Do you have anything for a lamp that went out when it was needed? Please do not be bitter with me.', '有人正需要灯的时候，灯却灭了。有没有给这种灯喝的？请别对我太苦。'),
		request: { wants: ['warm'], avoids: 'bitter' },
		replies: {
			fits: [t('It does not say that it was not my fault. It says, come in, you are soaked.', '它没说不是我的错。它说：快进来，你都湿透了。'), t('That is better. I would not have believed the other one.', '这样更好。要是说前面那句，我也不会信。')],
			close: [t('It is kind, and it is also looking at the clock.', '它挺和气，就是一直在看钟。'), t('I understand. Somebody had to be looking at the clock.', '我明白。总得有人看着钟。')],
			surprise: [t('That one says, well, what did you expect? It was a storm.', '这杯说：不然呢？那可是风暴。'), t('Nobody has ever put it like that. What did I expect?', '从没人这么跟我说过。是啊，不然呢？')]
		}
	},
	// ---- night 14, Long Moon ----
	dancer6: {
		guest: 'dancer',
		clue: t('Barefoot. Silver paint up to the knees.', '光着脚，膝盖以下涂满了银色。'),
		hello: [
			t('Long Moon! We dance until the moon gets bored. It has never once got bored.', '长月夜！我们要一直跳到月亮看腻为止。它从来没看腻过。'),
			t('The baker is on the left. Pray for us all.', '面包师傅站左边。为我们祈祷吧。')
		],
		ask: t('Quick, something to dance on. Light feet, sweet breath.', '快，来一杯能跳舞的。脚要轻，气要甜。'),
		request: { wants: ['fresh', 'sweet'] },
		replies: {
			fits: [t('Oh, it weighs nothing! Watch me. Watch the baker. No, watch me.', '哇，一点重量都没有！看我。看师傅。不，看我。'), t('When I came off, the whole beach was still clapping. That company has curtains. It does not have this.', '我下场的时候，整片沙滩还在鼓掌。那家舞团有幕布，可没有这个。')],
			close: [t('It is light in one foot. I will hop.', '只有一只脚是轻的。那我单脚跳。'), t('I looked out, and I knew every single face. I am not sure that happens, with curtains.', '我往下一看，每张脸都认识。有幕布的地方，大概不会这样吧。')],
			surprise: [t('This makes me want to dance slowly. At Long Moon! It will be a scandal.', '这杯让我想跳慢的。在长月夜！要出大事了。'), t('I did it. It went so quiet that I heard the moon. Do they have that on the mainland?', '我跳了。静得都能听见月亮。大陆那边有这个吗？')]
		}
	},
	wright3: {
		guest: 'wright',
		clue: t('A clean shirt, worn like a borrowed one.', '穿了件干净衬衫，穿得像是借来的。'),
		remembers: {
			visit: 'wright2',
			lines: {
				fits: t('I have been down to the cove at last. The keel is sound.', '我总算去了趟小湾。龙骨还是好的。'),
				close: t('I went and looked underneath, at the other half of her.', '我去看了看底下。船的另一半的底下。'),
				surprise: t('I keep thinking about that second word. It is a long time since I said it aloud.', '我老想着第二个词。很久没说出口了。')
			}
		},
		hello: [
			t('I do not dance. I came to hear it through the hull. It sounds well, through the hull.', '我不跳舞。我是来隔着船板听的。隔着船板，真好听。'),
			t('Somebody has been planting flowers in my boat. Every year, in very straight rows. That is a person who is sorry about something.', '有人在我的船里种花。每年都种，一排一排特别直。这人一定是为什么事过意不去。')
		],
		ask: t('I want something to say thank you with, that does not make a fuss. Warm, with some air round it.', '想要一杯能用来道谢，又不小题大做的。暖暖的，旁边留点空。'),
		request: { wants: ['warm', 'fresh'] },
		replies: {
			fits: [t('That is the size of it. Pour one for whoever it is, if they come in.', '就是这个分量。那人要是来了，替我倒一杯。'), t('You know who. You have the face of someone who knows who.', '你知道是谁。你脸上写着呢。')],
			close: [t('It makes a small fuss. I can live with a small fuss.', '有一点小题大做。一点点，我受得了。'), t('I do not mind the flowers. Tell them that. I only mind the straight rows.', '花我不介意，你告诉那人。我只介意排得那么直。')],
			surprise: [t('That is a brass band.', '这简直是铜管乐队。'), t('Well. Perhaps thirty-one years of flowers ought to get a brass band.', '也是。种了三十一年的花，也该有个铜管乐队。')]
		}
	},
	moon1: {
		guest: 'moon',
		clue: t('The moon is in the sky. It is also on the stool, slightly wet.', '月亮在天上。月亮也在凳子上，有点湿。'),
		hello: [
			t('I am the one in the water. Everybody looks up at the other one, and then walks into me.', '我是水里的那个。大家都抬头看那一个，然后一脚踩到我。'),
			t('It is the other one’s festival, really. I hold the coats.', '其实今晚过节的是那一个。我负责看外套。')
		],
		ask: t('I have been cold silver all my life. What does gold taste like?', '我这辈子都是冷冷的银色。金色是什么味道？'),
		request: { wants: ['sweet'] },
		replies: {
			fits: [t('So that is what it is like to be looked at on purpose.', '原来被人特意看一眼，是这种感觉。')],
			close: [t('Brass, I think. But very well polished.', '大概是铜吧，不过擦得很亮。')],
			surprise: [t('More silver! Better silver. Do you know, I had never seen it from the inside.', '还是银色！更好的银色。你知道吗，我从没在里面看过自己。')]
		}
	},
	// ---- night 15 ----
	fisher1: {
		guest: 'fisher',
		clue: t('A bucket with no fish in it, and one polite crab.', '桶里没有鱼，只有一只有礼貌的螃蟹。'),
		hello: [
			t('Twenty years on that jetty, and never caught a thing. It is going very well.', '在那个码头钓了二十年，一条都没钓到。相当顺利。'),
			t('People worry, so I keep a crab in the bucket. The crab is in on it.', '怕大家担心，我就在桶里放只螃蟹。螃蟹是知情的。')
		],
		ask: t('Pour me an afternoon when nothing happened. Mild, please. No sharp bits.', '给我倒一个什么都没发生的下午。温和点，别带尖。'),
		request: { wants: ['sweet'], avoids: 'sour' },
		replies: {
			fits: [t('Nothing. Not one thing. You have a real gift.', '什么都没有，一件都没有。你真有天赋。')],
			close: [t('Something nearly happened there, but you stopped it in time.', '差点发生了点什么，还好你及时拦住了。')],
			surprise: [t('Goodness, a bite! What does a person do with a bite?', '天哪，上钩了！上钩了该怎么办？')]
		}
	},
	captain6: {
		guest: 'captain',
		clue: t('The logbook is on the counter before the cap is. The dog is guarding it.', '航海日志比帽子还先放上吧台。狗在旁边守着。'),
		remembers: {
			visit: 'captain5',
			lines: {
				fits: t('I found her recipe. It says pepper, then pepper.', '我找到她的菜谱了。上面写着：胡椒，再加胡椒。'),
				close: t('I make soup on Sundays now, and eat it on Mondays.', '我现在星期天煮汤，星期一才喝。'),
				surprise: t('I washed that glass from her sink, and put it on my own shelf.', '我把她水池里那只杯子洗了，放在我自己的架子上。')
			}
		},
		hello: [
			t('I asked the whole market who she waited for. Everybody suddenly needed onions.', '我问遍了集市，她等的是谁。大家忽然都急着买洋葱。'),
			t('Then the shipwright put a coin in my hand and said, that is for one ticket. I never paid for it.', '后来船匠往我手里放了一枚硬币，说：这是一张票钱，当年没付。')
		],
		fact: t('The passenger the ferry waited for was the shipwright.', '渡船等的那位乘客，就是船匠。'),
		ask: t('I cannot tell if I am angry. Clear my head. Nothing that puts an arm round me.', '我分不清自己是不是在生气。让我头脑清楚点。别来搂我肩膀那种。'),
		request: { wants: ['bitter'], avoids: 'warm' },
		replies: {
			fits: [t('No. Look at that. I am not angry. I am only sad, and it is much tidier.', '咦，你看，我没生气。我只是难过，这就清爽多了。'), t('Thirty-one years of good mornings. I thought that they were normal good mornings.', '互相说了三十一年的早安。我还以为就是普通的早安。')],
			close: [t('A little angry. About this much.', '有一点生气。大概这么多。'), t('It will pass. You cannot stay angry in front of a dog. They take it personally.', '会过去的。在狗面前不能一直生气，它会以为是自己的错。')],
			surprise: [t('Now I want to laugh. That cannot be right.', '我怎么想笑了，不应该啊。'), t('She would have laughed. She waited for someone in a storm, and they have been too shy to say so ever since.', '她也会笑的。她在风暴里等了一个人，那人不好意思到现在才说。')]
		}
	},
	jelly5: {
		guest: 'jelly',
		clue: t('It is wearing a bottle top as a hat.', '它把一个瓶盖当帽子戴着。'),
		remembers: {
			visit: 'jelly4',
			lines: {
				fits: t('We all get up quickly now, when somebody comes in. It is very tiring and very good.', '现在一有人进来，我们全都一下子站起来。很累，很好。'),
				close: t('We moved our rooms closer together, so that we can hear the word.', '我们把房间挪近了，好听见那个词。'),
				surprise: t('We tried being the one who stays. We waited and waited, and then I came in!', '我们试着当留下的那一个。等呀等，然后我就进来了！')
			}
		},
		hello: [t('I have a question. It was too big, so I brought it in two trips. If the morning comes every day, why do you all still look at it?', '我有一个问题，太大了，我分两趟搬来的。早晨天天都来，你们为什么还要看它？')],
		ask: t('I always have to leave just before the sun. Can I drink that part? Cold at the edge, and warm in the middle.', '太阳出来之前，我总是得走。我可以喝那一段吗？边上是凉的，中间是暖的。'),
		request: { wants: ['fresh', 'warm'] },
		replies: {
			fits: [t('There is a line of gold on the edge, and then it is gone. That is exactly what happens.', '边上有一道金色，然后就没了。真的就是这样。'), t('One day I will stay. I told the others. They said, do not be silly. They said it very quietly.', '总有一天我要留下来。我跟大家说了。它们说别傻了，说得很小声。')],
			close: [t('That is the part before the part before.', '这是那一段的前面的前面。'), t('I know that one. That is when I start saying goodbye to the chairs.', '这段我认识。这时候我就要开始跟椅子们说再见了。')],
			surprise: [t('This is yesterday’s morning!', '这是昨天的早晨！'), t('I did not know that you kept them.', '原来你们都留着呀。')]
		}
	},
	// ---- night 16, rain ----
	keeper6: {
		guest: 'keeper',
		clue: t('Soaked through. The logbook is under the coat, perfectly dry.', '全身湿透。日志揣在外套里，一点没湿。'),
		remembers: {
			visit: 'keeper5',
			lines: {
				fits: t('First the one, and then the other. So here is the one.', '先是这个，再是那个。那我先来这个。'),
				close: t('I have waited up long enough.', '我熬得够久了。'),
				surprise: t('I did get to know someone who never did anything wrong. I did not care for them.', '我真去认识了一个从没犯过错的人。不怎么喜欢。')
			}
		},
		hello: [
			t('I will read it quickly. Ten o’clock. Storm from the west. I sat down. Ten past ten. I woke up.', '我读快一点。十点。西面来风暴。我坐下了。十点十分。我醒了。'),
			t('There was a ferry out there. I have not sat down on a shift since. I plant the flowers instead.', '海上有一条渡船。从那以后，我值班再没坐下过。我就去种花。')
		],
		fact: t('The keeper fell asleep for those ten minutes, and has planted flowers in the wreck every year since.', '那十分钟，是守塔人睡着了。之后每年，守塔人都去沉船里种花。'),
		ask: t('Do not pour me forgiveness. No sugar. Pour me something dark and warm that stays in the room.', '别给我倒原谅，别加糖。给我一杯又浓又暖，不会转身走开的。'),
		request: { wants: ['bitter', 'warm'], avoids: 'sweet' },
		replies: {
			fits: [t('It stayed.', '它没走。'), t('I read it out loud, and the roof did not fall in. I honestly thought that it might.', '我读出声了，屋顶没塌。我真以为会塌的。')],
			close: [t('It went as far as the door, and came back.', '它走到门口，又回来了。'), t('That is more than I managed, most years.', '大多数年份，我连这都做不到。')],
			surprise: [t('That is forgiveness. I said not to.', '这是原谅。我说了不要的。'), t('No, leave it there. I am only going to look at it.', '别，放着吧。我就看看。')]
		}
	},
	wright4: {
		guest: 'wright',
		clue: t('Stands in the doorway for a long while, looking at the wet footprints that lead to the stool.', '在门口站了很久，看着那串通向凳子的湿脚印。'),
		hello: [
			t('I passed the keeper on the steps. We have said good evening for thirty-one years. Tonight we said it properly.', '我在台阶上碰见守塔人了。我们说了三十一年的晚上好，今晚才算真正说了一次。'),
			t('I was the one on the boat. I was leaving for good, with my tools in a bag. I knew that there was a weak seam, and I did not say so.', '船上那个人是我。我背着工具，打算再也不回来。我知道有一条接缝不牢，可我没说。')
		],
		fact: t('The shipwright was leaving the island for good that night, and knew of a weak seam in the hull.', '那晚船匠打算永远离开小岛，也知道船身有一条接缝不牢。'),
		ask: t('I want to stand on that jetty once more. Cold air, black water. Then I will come back in.', '我想再去那个码头站一次。冷的风，黑的水。然后我就回来。'),
		request: { wants: ['bitter', 'fresh'] },
		replies: {
			fits: [t('That is the jetty, at ten at night, with a bag.', '这就是晚上十点的码头，手里提着包。'), t('In the morning I walked back to my workshop and hung the tools on the same nails. Nobody asked. I never told.', '第二天早上，我走回工坊，把工具挂回原来的钉子上。没人问，我也没说。')],
			close: [t('That is the jetty, in better weather.', '是那个码头，天气好一些的时候。'), t('I should have liked to leave in better weather. I would have been miserable, and very dry.', '我倒想在好天气里走。那样我会很难过，而且很干爽。')],
			surprise: [t('That is not the jetty. That is the kitchen she sat me down in, afterwards.', '这不是码头，这是后来她让我坐下的那间厨房。'), t('She gave me soup and said, well, you had better stay, then. I have been a bit cross about it ever since, and very happy.', '她给我一碗汤，说：那你还是留下吧。从那以后，我一直有点不服气，也一直很快活。')]
		}
	},
	lamp4: {
		guest: 'lamp',
		clue: t('No water left in the glass. It is listening to the rain as if it knew the tune.', '灯罩里一滴水都没有了。它听着雨，好像会唱这首歌。'),
		remembers: {
			visit: 'lamp3',
			lines: {
				fits: t('Come in, you are soaked. I say it to the fish now.', '“快进来，你都湿透了。”我现在也这么跟鱼说。'),
				close: t('I have made my peace with the clock.', '我跟那口钟和好了。'),
				surprise: t('What did I expect? I have been saying it all week. It helps.', '“不然呢？”我说了一个星期，很管用。')
			}
		},
		hello: [
			t('The one from the tower was here. I can smell the oil. I looked for that light, that night, and it was dark.', '塔上那位来过，我闻到灯油味了。那晚我找过那盏大灯，是黑的。'),
			t('I thought, if the big one is out, then what am I for? So I went out too.', '我想，连大灯都灭了，还要我干什么？我就也灭了。')
		],
		ask: t('Do you have the kind of drink that two lamps could share? Gold all the way down.', '有没有两盏灯可以分着喝的？从上到下都是金色的。'),
		request: { wants: ['sweet', 'warm'] },
		replies: {
			fits: [t('Half for me. Half for the tower. Will you say that I was only a minute behind?', '一半给我，一半给灯塔。你能不能转告它，我只比它晚灭了一分钟？'), t('No. I will say it. I will blink.', '不，我自己说。我闪给它看。')],
			close: [t('It is a little more for one than for two.', '分成两份，有点不一样多。'), t('Then the tower can have the larger half. It has been awake for a long time.', '那大的一半给灯塔。它醒了太久了。')],
			surprise: [t('This is for three! Who is the third?', '这是三个人的份！第三个是谁？'), t('Oh. The one who hung me up. Yes. She would want some.', '哦，是把我挂上去的那个人。对，她也会想喝的。')]
		}
	},
	// ---- night 17, rain ----
	guide1: {
		guest: 'guide',
		clue: t('A small flag on a stick, held very high. There is nobody behind it.', '一面小旗举得高高的，后面一个人也没有。'),
		hello: [
			t('If you see eleven people in matching hats, they are mine.', '要是看见十一个戴同款帽子的人，那是我的团。'),
			t('I told them to meet at the rock shaped like a duck. There is no rock shaped like a duck. I panicked.', '我让他们在鸭子形状的石头那儿集合。根本没有鸭子形状的石头，我一慌就瞎说了。')
		],
		ask: t('I need to look calm, at least from the outside. Something sweet, that is not at all bitter about it.', '我得看起来很镇定，起码外表要像。来杯甜的，别有一点苦相。'),
		request: { wants: ['sweet'], avoids: 'bitter' },
		replies: {
			fits: [t('I am calm. I am a calm person with a flag.', '我很镇定。我是一个拿着旗子的镇定的人。')],
			close: [t('I am calm down to about here. Do not look at the feet.', '我从头镇定到这里。别看脚。')],
			surprise: [t('Now I look like somebody having an adventure. That may be better. Listen, they are cheering. I think that they have found the duck.', '现在我看着像在冒险，说不定更好。你听，他们在欢呼。好像真找到鸭子了。')]
		}
	},
	seller6: {
		guest: 'seller',
		clue: t('No contract tonight. The seedling has two new leaves, and its own stool.', '今晚没带合同。小苗长了两片新叶子，还单独坐一张凳子。'),
		remembers: {
			visit: 'seller5',
			lines: {
				fits: t('I have decided to have that quiet year on Sundays.', '那安静的一年，我决定放在每个星期天过。'),
				close: t('I did try a day off. I had opened up again by eleven.', '我真试着休了一天。十一点就又出摊了。'),
				surprise: t('I told the trader that my answer was a market day. They wrote it down, and then they left.', '我跟商人说，我的答案是赶集日。对方记了下来，然后走了。')
			}
		},
		hello: [
			t('I said no. Then I had to sit down. Then I said no again, to hear it.', '我说了“不”。然后得坐下缓缓。然后又说了一遍“不”，给自己听。'),
			t('I have asked the village for some ground instead, by the west cove. There is a boat there that already knows about flowers.', '我跟村里要了块地，在西边小湾。那里有条船，已经很懂种花了。')
		],
		ask: t('Something for putting down roots. Dark, like good earth, with one sweet thing buried in it.', '来一杯能扎根的。深深的，像好土，里面埋一样甜的东西。'),
		request: { wants: ['bitter', 'sweet'] },
		replies: {
			fits: [t('There it is. In it goes. Pat it down.', '就是它。埋进去，拍一拍。'), t('It takes six years to get one mango. Six years! I have never been so pleased about a number.', '等一个芒果要六年。六年！我从没为一个数字这么高兴过。')],
			close: [t('Good earth, or the good thing in it. One of them is running late.', '好土，或者土里的好东西，总有一个迟到了。'), t('I met the keeper there, with a trowel. We did not say much. We did the whole row.', '我在那儿碰见守塔人，手里拿着小铲子。我们没说几句话，种完了一整排。')],
			surprise: [t('That is not the earth. That is the mango already.', '这不是土，这已经是芒果了。'), t('You are six years early. I will drink it slowly.', '你早了六年。我慢慢喝。')]
		}
	},
	cloud1: {
		guest: 'cloud',
		clue: t('A small cloud, dripping on the floor and trying to catch it.', '一朵小云，一边往地上滴水，一边想接住。'),
		hello: [
			t('I am so sorry about the weather. It is me.', '天气的事，真对不起。都是我。'),
			t('The others went over the hill. I stopped to look at your lamps, and now I have rained on everybody.', '别的云都翻过山去了。我停下来看你的灯，结果淋了大家一身。')
		],
		ask: t('Do you have anything for being less heavy? Something that goes up your nose.', '有没有喝了能变轻的？冲鼻子的那种。'),
		request: { wants: ['fresh', 'sour'] },
		replies: {
			fits: [t('Oh! Oh, I am going up! Goodbye! Thank you! Goodbye!', '哇！哇，我升起来了！再见！谢谢！再见！')],
			close: [t('I am lighter. I have stopped dripping on the left.', '轻一点了。左边不滴水了。')],
			surprise: [t('That made me cry. But it is what I do, and now it is all out. Look, I am quite white.', '喝哭了。不过哭是我的本行，哭完就好了。你看，我都变白了。')]
		}
	},
	// ---- night 18 ----
	dancer7: {
		guest: 'dancer',
		clue: t('A suitcase with one thing in it. It rattles.', '一只行李箱，里面只有一样东西，晃起来哐当响。'),
		remembers: {
			visit: 'dancer5',
			lines: {
				fits: t('The baker has found the left foot. We all cried.', '面包师傅终于出对左脚了。我们都哭了。'),
				close: t('I danced in the back row last night. You can see everyone from there.', '昨晚我在后排跳的。从那儿看得见所有人。'),
				surprise: t('I went back for the shoe on the floor. Its owner was hopping about outside.', '我回去捡那只落下的鞋。鞋的主人正在外面单脚蹦。')
			}
		},
		hello: [
			t('I have started packing. So far, it is a spoon. I panicked.', '我开始收拾行李了。目前只有一把勺子。我一慌就拿了它。'),
			t('At the jetty they asked, one way? And I said, I will let you know.', '码头的人问：单程吗？我说：我再告诉你。')
		],
		ask: t('Make me brave in the slow way this time. Something that stays warm for the whole crossing, and does not sting.', '这次给我慢的那种勇气。一路上都暖着，不扎人。'),
		request: { wants: ['warm'], avoids: 'sour' },
		replies: {
			fits: [t('That will keep.', '这个能放很久。'), t('I think that a person can go somewhere without leaving. Is that a thing that people do?', '我想，一个人可以去别的地方，又不算离开。有人这样吗？')],
			close: [t('It will last as far as the point. After that I will have to be brave by hand.', '够撑到海角那儿。再往后，我得自己动手勇敢了。'), t('I can do that. I have very good hands. You have seen them.', '没问题。我的手很厉害，你见过的。')],
			surprise: [t('No, that is the quick kind again. I have already said yes, out loud, just now. You heard me.', '不对，又是快的那种。我刚才已经大声说“我去”了，你也听见了。'), t('But with a ticket back. Write that down somewhere.', '不过要带回程票。你帮我记下来。')]
		}
	},
	captain7: {
		guest: 'captain',
		clue: t('Two bowls, two spoons, and the face of somebody about to be polite.', '两只碗，两把勺，一张准备客气起来的脸。'),
		remembers: {
			visit: 'captain6',
			lines: {
				fits: t('It was only sadness, you were right. I took it for a walk with the dog.', '你说得对，只是难过。我带着它和狗一起散了步。'),
				close: t('I was angry until about Tuesday.', '我大概气到星期二。'),
				surprise: t('I laughed in the street, right in front of the shipwright. Then we both did.', '我在街上当着船匠的面笑了出来。后来我们俩都笑了。')
			}
		},
		hello: [
			t('I have asked the shipwright to supper. There is soup. I put in pepper, and then pepper.', '我请船匠来吃晚饭。有汤。我放了胡椒，又放了胡椒。'),
			t('And I found the ferry’s whole name, inside the cover of the logbook. I will tell you at the party. I want to see your face.', '我还在日志封皮里找到了渡船的全名。聚会那天再告诉你，我要看看你的表情。')
		],
		ask: t('Something for good manners. I want to be fresh, and I do not want to be sharp.', '来杯有礼貌的。我想清清爽爽，不想带刺。'),
		request: { wants: ['fresh'], avoids: 'sour' },
		replies: {
			fits: [t('That is manners.', '这就是礼貌。'), t('I am going to say, sit down, sit down, before they can say sorry. It has to be quick.', '我要抢在对不起前面说：坐，快坐。得快。')],
			close: [t('Manners, with one eyebrow up.', '有礼貌，就是挑着一边眉毛。'), t('She had that eyebrow. I suppose that it will be at the table too.', '她就有那样的眉毛。看来今晚它也会上桌。')],
			surprise: [t('That is not manners. That is a hug at the door.', '这不是礼貌，这是门口的一个拥抱。'), t('Right. Change of plan. Hug first, then bowls.', '好，计划改了。先抱，再端碗。')]
		}
	},
	tide5: {
		guest: 'tide',
		clue: t('It sits very still, the way large things do when they are about to be honest.', '它坐得一动不动。大的东西要说实话之前，都是这样。'),
		remembers: {
			visit: 'tide4',
			lines: {
				fits: t('I have still not worn down those corners.', '那些棱角，我到现在都没磨平。'),
				close: t('The pebble says hello. In its way.', '那颗卵石向你问好，用它的方式。'),
				surprise: t('I went and looked at the breakwater again. You are still kinder.', '我又去看了看防波堤。还是你更体贴。')
			}
		},
		hello: [
			t('They are all up there being sorry. I hear it at night. It comes down through the sand.', '他们都在上面过意不去。夜里我听得见，从沙子里渗下来的。'),
			t('The great light went out, and the small light went out, and she struck the rock. So I picked her up.', '大灯灭了，小灯也灭了，船撞上了礁石。我就把它抱起来了。'),
			t('Half here, half there, where it was soft. It was against the moon. I would do it again.', '一半放这儿，一半放那儿，都挑软的地方。那是跟月亮对着干的。再来一次，我还会这么做。')
		],
		fact: t('The tide carried both halves of the ferry ashore, against the moon. That is how everyone got home.', '是潮水逆着月亮，把两截船都送上了岸。大家就是这样回家的。'),
		ask: t('What do you pour for a thing that nobody knows to say thank you for?', '有件事，没人知道该为它道谢。你会倒杯什么？'),
		request: { wants: ['sweet'] },
		replies: {
			fits: [t('So that is a thank you. It is smaller than I thought. It goes in very far.', '原来谢谢是这样的。比我想的小，却走得很深。'), t('Tell them that they were so heavy with being sorry, I nearly missed the beach.', '告诉他们，他们的过意不去太沉了，害我差点没靠上岸。')],
			close: [t('That is, thank you, but what were you doing there?', '这是在说：谢谢，不过你当时在那儿干什么？'), t('I was only passing. I am always only passing.', '我只是路过。我永远都只是路过。')],
			surprise: [t('That is not thank you. That is, sit down, you must be tired.', '这不是谢谢。这是：坐吧，你一定累了。'), t('I am. Do you know, I am. I have not put anything down since.', '是啊，你知道吗，我真的累了。从那以后，我什么都没放下过。')]
		}
	},
	// ---- night 19 ----
	wright5: {
		guest: 'wright',
		clue: t('Paint on the nose, that nobody has mentioned.', '鼻子上沾了油漆，谁都没告诉船匠。'),
		remembers: {
			visit: 'wright4',
			lines: {
				fits: t('My tools are still on their nails. I like the sound of that, now.', '工具还挂在那些钉子上。现在我喜欢这句话了。'),
				close: t('Better weather today. I noticed that I was not leaving in it.', '今天天气好。我发现，我并没有要走。'),
				surprise: t('I have had that soup again, at the captain’s. Pepper, and then pepper.', '我又喝到那碗汤了，在船长家。胡椒，再加胡椒。')
			}
		},
		hello: [
			t('I was told, sit down, sit down, before I could get one word out. I had been working on that word for thirty-one years.', '我一个字还没说，就被按着“坐，快坐”。那个字我准备了三十一年。'),
			t('Then I went to the cove and put my hand in that seam. It held. All this time. It was only ever the rock.', '后来我去小湾，把手伸进那条接缝。是牢的，一直都是牢的。原来就是礁石。')
		],
		fact: t('The seam never gave way. It was the rock. It was nobody’s fault.', '接缝根本没裂，是礁石。谁都没有错。'),
		ask: t('I am painting a board for the party. I want something to work by. Sharp as a new blade, no sugar on it.', '我在为聚会漆一块板子。来杯干活喝的，像新刀一样利，别沾糖。'),
		request: { wants: ['sour'], avoids: 'sweet' },
		replies: {
			fits: [t('That takes a good clean shaving off the day.', '这一口，把今天刨下薄薄一层，干净。')],
			close: [t('It wants ten minutes on the stone. So do I.', '还得在磨石上磨十分钟。我也是。')],
			surprise: [t('I cannot work to this. I can only sit and look at the sea. Well. The paint is wet anyway.', '喝这个没法干活，只能坐着看海。也好，反正漆还没干。')]
		}
	},
	keeper7: {
		guest: 'keeper',
		clue: t('No lantern. A cat, asleep, in the crook of one arm.', '没带灯。臂弯里有一只睡着的猫。'),
		remembers: {
			visit: 'keeper6',
			lines: {
				fits: t('It is still in the room, that page. I have got used to it.', '那一页还在屋里。我习惯了。'),
				close: t('I read the page to the cat. It went as far as the door, and came back.', '我把那页念给猫听。猫走到门口，又回来了。'),
				surprise: t('I only looked at it, the forgiveness. Then I had a little. Do not tell anyone.', '那份原谅，我本来只是看看，后来尝了一点。别告诉别人。')
			}
		},
		hello: [
			t('This is ship number nine. It was on the railing. I had been counting its eyes.', '这就是九号船。它蹲在栏杆上，我数的是它的眼睛。'),
			t('The shipwright climbed all two hundred and twelve steps to tell me, it was the rock, and I like the flowers. Then we both had to sit down. On shift.', '船匠爬了两百一十二级台阶来告诉我：是礁石的错，还有，花我很喜欢。然后我们俩都得坐下。还在值班呢。')
		],
		ask: t('I slept last night. On purpose. What does such a person drink? Something a bit silly, I expect. Sweet, with a squeak.', '昨晚我睡觉了，故意的。这种人该喝什么？大概要有点傻气。甜甜的，再吱一声。'),
		request: { wants: ['sweet', 'sour'] },
		replies: {
			fits: [t('It is silly. I feel silly. The cat approves.', '是有点傻。我也觉得自己有点傻。猫批准了。'), t('I have asked the harbour to train somebody up. Two of us, in turns. Imagine, turns.', '我请港口再培养一个人。两个人，轮流来。想想看，轮流。')],
			close: [t('It is nearly silly. It is wearing a tie.', '差一点就傻了，还系着领带呢。'), t('I shall work up to it. There are four nights in my diary that say, off.', '我慢慢来。我的日历上有四个晚上写着：休息。')],
			surprise: [t('That is a serious drink for a serious person.', '这是给严肃的人喝的严肃的酒。'), t('I can be that tomorrow. Tomorrow does not start until the sun is up, I have discovered.', '明天再严肃吧。我发现，太阳出来以后才算明天。')]
		}
	},
	jelly6: {
		guest: 'jelly',
		clue: t('It has heard about the party, and has started being excited early. The stool is humming.', '它听说有聚会，已经提前兴奋起来了。凳子嗡嗡响。'),
		remembers: {
			visit: 'jelly5',
			lines: {
				fits: t('I have been practising staying. I can do four minutes.', '我在练习留下来。现在能留四分钟。'),
				close: t('I said goodbye to the chairs in advance, to save time.', '我提前跟椅子们说过再见了，省点时间。'),
				surprise: t('We have finished yesterday’s morning. May we have some more old ones?', '昨天的早晨我们喝完了。还有别的旧早晨吗？')
			}
		},
		hello: [
			t('The old lamp says that if I sit inside its glass, the sun will not notice me. I fit. I have tried.', '旧船灯说，我坐在它的灯罩里，太阳就不会发现我。我坐得下，试过了。'),
			t('So I am going to see the whole thing. I am frightened. Is it still frightened, when it is also lovely?', '所以我要把它整个看完。我有点怕。如果又怕又觉得很美，那还叫怕吗？')
		],
		ask: t('Can I taste that? One that fizzes, and holds my hand.', '我能尝尝那个吗？会冒泡，又会牵着我的手。'),
		request: { wants: ['sour', 'warm'] },
		replies: {
			fits: [t('Yes! There is a hand in it!', '有！里面有一只手！'), t('I will hold on the whole time. You will not have to do anything. Only be there.', '我会一直牵着。你什么都不用做，在就行。')],
			close: [t('It is mostly the one, and a bit of the other.', '这个多一点，那个少一点。'), t('Good. I think that I had enough of the other already.', '正好。少的那个，我自己已经够多了。')],
			surprise: [t('This is only lovely. Where did you put the frightened?', '这杯只有美。怕去哪儿了？'), t('Oh. You drank it for me.', '哦，你替我喝掉了。')]
		}
	},
	// ---- night 20 ----
	seller7: {
		guest: 'seller',
		clue: t('Forty paper hats in a crate. One of them is a mango.', '一箱子纸帽子，四十顶。其中一顶是芒果。'),
		remembers: {
			visit: 'seller6',
			lines: {
				fits: t('I look at the seedling every morning. It has not done a thing. It is wonderful.', '我每天早上都去看小苗。它什么都没干，真了不起。'),
				close: t('The keeper and I have done four rows now. We have said eleven words.', '我和守塔人已经种了四排。一共说了十一个字。'),
				surprise: t('I am still drinking that mango. Slowly. In my head.', '那个芒果我还在喝，慢慢地，在脑子里。')
			}
		},
		hello: [
			t('I am doing the fruit for tomorrow. I have written the sign. It says, FREE. DO NOT BE POLITE ABOUT IT.', '明天的水果归我管。牌子写好了：免费，别客气，真的别客气。')
		],
		ask: t('Try something on me, for a whole beach of people who will be sad by midnight. Light, and sweet, and easy to carry.', '拿我试试酒吧。一整片沙滩的人，到午夜都会有点难过。要轻，要甜，端着就能走。'),
		request: { wants: ['fresh', 'sweet'] },
		replies: {
			fits: [t('Yes. That. Make forty.', '对，就这个。来四十杯。'), t('I used to think that a judge is somebody who decides. I think it is only somebody who tastes everything first.', '我以前以为，法官是做决定的人。现在觉得，不过是先把每样都尝一遍的人。')],
			close: [t('Make thirty of that, and ten with more of something.', '这个来三十杯，另外十杯多加点什么。'), t('I will find out what the something is. I have until tomorrow, and a great many limes.', '加什么，我再想想。我有一整天，还有好多好多青柠。')],
			surprise: [t('That will make them sad by nine.', '喝这个，九点就要难过了。'), t('Good. Then they can be happy again by midnight. That is a better order, actually.', '挺好，那到午夜就又高兴了。其实这个顺序更好。')]
		}
	},
	dancer8: {
		guest: 'dancer',
		clue: t('Two tickets, held very carefully, as if they might be hot.', '小心翼翼捏着两张票，好像票会烫手。'),
		remembers: {
			visit: 'dancer7',
			lines: {
				fits: t('It is a thing that people do. I asked everyone. Even the baker.', '真的有人这样。我问了所有人，连面包师傅都问了。'),
				close: t('I have been practising being brave by hand.', '我一直在练习自己动手勇敢。'),
				surprise: t('You wrote it down, did you not? With a ticket back.', '你记下来了吧？要带回程票。')
			}
		},
		hello: [
			t('There, and back. You see? There is a there, and there is a back.', '去，还有回。你看，有去，也有回。'),
			t('I go in the morning, after the party. I come home for Long Moon, and whenever the baker writes to say that it is an emergency.', '聚会完了，明天早上就走。长月夜我会回来。面包师傅写信说有急事，我也会回来。')
		],
		ask: t('I want to remember this stool. The cool bit of the counter, and the warm bit where my elbow goes.', '我想记住这张凳子。吧台上凉凉的那块，还有我放胳膊肘的那块，暖的。'),
		request: { wants: ['fresh', 'warm'] },
		replies: {
			fits: [t('There is my elbow.', '我的胳膊肘就在这儿。'), t('My foot was dancing in here before there was any music. Do you remember? It started without me.', '这儿还没放音乐，我的脚就跳起来了。你还记得吗？是它自己先动的。')],
			close: [t('That is the next stool along.', '这是旁边那张凳子。'), t('I have sat on that one too, when the captain’s dog was on mine.', '那张我也坐过，那天船长的狗占了我的。')],
			surprise: [t('That is not this stool. That is the first stool I will sit on over there.', '这不是这张凳子，是我到那边要坐的第一张凳子。'), t('It is not this one. But it is not bad.', '它不是这张。不过也不坏。')]
		}
	},
	lamp5: {
		guest: 'lamp',
		clue: t('It is lit. All of it, from the wick to the brass. It does not seem to have noticed.', '它亮了，从灯芯到黄铜，整个都亮了。它自己好像还不知道。'),
		remembers: {
			visit: 'lamp4',
			lines: {
				fits: t('I blinked at the tower. It blinked back. We went on until four.', '我朝灯塔闪了闪，它也朝我闪了闪。我们一直闪到四点。'),
				close: t('The tower had the larger half. It said that nobody had ever shared with it before.', '大的那一半给灯塔了。它说，以前从没人跟它分过东西。'),
				surprise: t('I still save some for her. The third one.', '我还是会给她留一点。给第三个人。')
			}
		},
		hello: [
			t('There is a hook in your roof, above the step. It is an old one. I think that it is mine.', '你屋檐下，台阶上方，有个旧钩子。我想那是我的。'),
			t('I do not want to go in front any more. I should like to be the light that people come back to.', '我不想再走在最前面了。我想当大家回来时看见的那盏灯。')
		],
		ask: t('Something to hang still by. The end of the night, and a little sugar for whoever is late.', '来一杯能让我静静挂着的。夜的尽头，再给晚归的人加点糖。'),
		request: { wants: ['bitter', 'sweet'] },
		replies: {
			fits: [t('There. Now I am not swaying. It is the rest of you that are swaying.', '好了，我不晃了。晃的是你们。')],
			close: [t('One small swing, now and then. For the look of it.', '偶尔轻轻晃一下，好看。')],
			surprise: [t('That one is still at sea. Never mind. Somebody has to remember the way.', '这杯还在海上呢。没关系，总得有谁记得路。')]
		}
	},
	// ---- night 21, the last ferry ----
	wright6: {
		guest: 'wright',
		clue: t('A long board under a sheet. Everyone on the beach is pretending not to look at it.', '一块长木板，盖着布。沙滩上每个人都装作没在看。'),
		hello: [
			t('We went and fetched her. The other half of her name. The keeper took one end and I took the other.', '我们去把它抬回来了，名字的另一半。守塔人抬一头，我抬一头。'),
			t('The captain can pull the sheet off. I have given that family enough surprises.', '布让船长来揭吧。我给他们家的惊吓够多了。')
		],
		ask: t('One more plain one. You know how I like it.', '再来一杯实在的。我喜欢什么样，你知道。'),
		request: { wants: ['bitter'] },
		replies: {
			fits: [t('Straight grain. I built the place, and you finished it.', '木纹笔直。这地方是我造的，是你把它完成的。')],
			close: [t('Near enough straight. Nothing on a boat ever really is. That is the secret.', '差不多直了。船上其实没有一样东西是真正直的，这是秘密。')],
			surprise: [t('That is nothing like what I asked for. It is what I wanted. That keeps happening to me in here.', '跟我点的完全不一样，可正是我想要的。在你这儿老是这样。')]
		}
	},
	keeper8: {
		guest: 'keeper',
		clue: t('Shoes off. The lighthouse is lit, and somebody else is in it.', '鞋子脱了。灯塔亮着，里面是别人。'),
		hello: [
			t('I can see it from here. Round, and round, and round. Is that what I look like?', '从这儿看得见它。一圈，一圈，又一圈。我平时就是这样的吗？'),
			t('It looks like somebody saying, I am here, I am here.', '看起来像有人在说：我在，我在。')
		],
		ask: t('I would like what everybody else is having. I have never been able to say that before.', '大家喝什么，我就喝什么。以前我从来没机会说这句话。'),
		request: { wants: ['sweet', 'fresh'] },
		replies: {
			fits: [t('So this is what everybody else was having, all those years. It is very good.', '原来这些年，大家喝的是这个。真好喝。')],
			close: [t('It is not quite what they have. I think that you made this one for me.', '跟大家的不太一样。我想，这杯是你特意给我调的。')],
			surprise: [t('Nobody else is having this. Well. I can be everybody else tomorrow.', '没有别人在喝这个。好吧，明天再当“大家”。')]
		}
	},
	captain8: {
		guest: 'captain',
		clue: t('Full uniform. The dog is in full uniform too.', '穿着全套制服。狗也穿着全套制服。'),
		hello: [
			t('Ready? I am going to pull the sheet. Stand back. Dog, stand back.', '准备好了吗？我要揭布了。往后站。狗，往后站。'),
			t('There. HOME EARLY. That boat was late every day of her life, and my grandmother painted that on her, and laughed until she had to sit down.', '你看，HOME EARLY，早归。这船天天晚点，我外婆偏给它写上这个名字，笑得直不起腰。')
		],
		fact: t('The ferry was called Home Early. Your bar is the HOME half. Now the whole name hangs at the door.', '渡船的名字叫“早归”，HOME EARLY。你的酒吧是“归”的那一半。现在，完整的名字挂在门口了。'),
		ask: t('To all of it, then. The cold start, and the warm end.', '那就敬这一路吧。敬冷冷的开头，也敬暖暖的结尾。'),
		request: { wants: ['fresh', 'warm'] },
		replies: {
			fits: [t('Everyone home, she wrote. I never noticed that it was the only line she underlined.', '“全员到家”，她写的。我才发现，整本日志只有这一句划了线。'), t('It is nearly midnight. We are all terribly late. Good.', '快到午夜了，我们全都晚了好多。真好。')],
			close: [t('That is most of the crossing. We can swim the rest.', '走了大半程了，剩下的游过去。'), t('Everyone home. That is what she wrote. Look at them all.', '“全员到家”，她是这么写的。你看看大家。')],
			surprise: [t('That is a different boat entirely. I would sail on it.', '这完全是另一条船。我愿意上。'), t('This old thing made one more crossing than anyone asked of it. It brought you here, did it not?', '这条老船，比大家要求的还多渡了一次。它把你带来了，不是吗？')]
		}
	},
	tide6: {
		guest: 'tide',
		clue: t('The whole sea has come up to the step. It is being very careful of the chairs.', '整片海都涨到了台阶边，小心翼翼地绕开椅子。'),
		hello: [
			t('I was told that there was a party, and I thought, I will only stand at the door.', '听说有聚会。我想，就在门口站一站吧。'),
			t('Somebody gave me a paper hat. It has dissolved. They all said thank you, every one of them, to the sea, out loud.', '有人给了我一顶纸帽子，已经化了。他们每个人都对着海，大声说了谢谢。')
		],
		ask: t('I know how to come in, and I know how to go out. There is a third thing, is there not? The warm, sweet one. Pour me that.', '我会来，也会走。还有第三样，是不是？又暖又甜的那样。给我倒那个。'),
		request: { wants: ['warm', 'sweet'] },
		replies: {
			fits: [t('Staying. So it was staying.', '留下。原来是留下。'), t('I cannot do it. But I have tasted it now. I will be back for it twice a day.', '我做不到。不过我尝过了。我会每天回来两次，就为这个。')],
			close: [t('That is leaving, but with its coat off.', '这是要走，只是脱了外套。'), t('I can do that one. I will do it twice a day, if you keep the step clear.', '这个我会。你把台阶留出来，我每天来两次。')],
			surprise: [t('Oh. That is only coming in again, but as if for the first time.', '哦，这就是再来一次，却像第一次来。'), t('So I have been doing the third thing every morning. Somebody might have said.', '原来第三样，我每天早上都在做。怎么没人告诉我。')]
		}
	},
	jelly7: {
		guest: 'jelly',
		clue: t('It is sitting inside the old lamp, with its face against the glass. The sky has gone pale at one edge.', '它坐在旧船灯里，脸贴着玻璃。天边有一道开始发白。'),
		hello: [
			t('It has started. Do not look away. I am not going to look away.', '开始了。你别眨眼，我也不眨。'),
			t('I thought that it would be like a door. It is like somebody being very careful not to wake you.', '我以为它会像开门一样。结果它像一个人，轻手轻脚的，怕吵醒你。')
		],
		ask: t('Quickly, while it is happening. What does the first minute taste like?', '快，趁现在。早晨的第一分钟是什么味道？'),
		request: { wants: ['fresh'] },
		replies: {
			fits: [t('It has no yesterday in it at all. I did not know that you could get them like that.', '里面一点昨天都没有。原来还有这样的。'), t('I saw it finish. It did not finish! It just turned into everybody.', '我看到它变完了。它没有变完！它变成了大家。')],
			close: [t('It is the first minute, with a bit of last night left in the glass. I like that better. I was in last night.', '是第一分钟，杯底还剩一点昨晚。这样更好，昨晚有我。'), t('I saw it finish. It did not finish! It just turned into everybody.', '我看到它变完了。它没有变完！它变成了大家。')],
			surprise: [t('That is not the first minute. That is you, being up this late with me.', '这不是第一分钟。这是你，陪我熬到这么晚。'), t('I will take that one home. I can see a morning any day now.', '这杯我要带回家。早晨嘛，我现在哪天都能看了。')]
		}
	}
} as const;

/** Nights 7 to 21: people at sunset, then spirits. The last night is the longest. */
export const LATER_NIGHTS: (keyof typeof LATER)[][] = [
	['captain4', 'wright1', 'lamp1'],
	['postie1', 'seller4', 'echo1'],
	['keeper4', 'dancer4', 'jelly4'],
	['wright2', 'inspector1', 'lamp2'],
	['painter1', 'captain5', 'fog1'],
	['seller5', 'dancer5', 'tide4'],
	['student1', 'keeper5', 'lamp3'],
	['dancer6', 'wright3', 'moon1'],
	['fisher1', 'captain6', 'jelly5'],
	['keeper6', 'wright4', 'lamp4'],
	['guide1', 'seller6', 'cloud1'],
	['dancer7', 'captain7', 'tide5'],
	['wright5', 'keeper7', 'jelly6'],
	['seller7', 'dancer8', 'lamp5'],
	['wright6', 'keeper8', 'captain8', 'tide6', 'jelly7']
];

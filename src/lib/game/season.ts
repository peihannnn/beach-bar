// What happens around the visits: chapters, festivals, weather, morning news, keepsakes and endings.
import type { ItemId, Result } from './drinks.ts';
import type { Line } from './words.ts';

const t = (en: string, zh: string): Line => ({ en, zh });

/** Read on the morning after these nights. The last one is the ending. */
export const CHAPTERS: { after: number; title: Line; text: Line[]; go: Line }[] = [
	{
		after: 7,
		title: t('Chapter two: The other half', '第二章：另一半'),
		text: [
			t('The lanterns have gone out past the point. Your bar turns out to be half of something: an old ferry that broke in two, in a storm, thirty-one years ago.', '灯笼都漂过了海角。原来你的酒吧是某样东西的一半：三十一年前，一艘老渡船在风暴里断成了两截。'),
			t('Everyone got home that night. Nobody seems to want to say how.', '那晚所有人都平安到了家。至于是怎么回来的，好像谁都不愿意说。')
		],
		go: t('Open the shutters', '推开窗板')
	},
	{
		after: 14,
		title: t('Chapter three: Ten minutes', '第三章：十分钟'),
		text: [
			t('The moon has danced itself thin. The evenings start a little sooner now, and the last ferry of the season is one week away.', '月亮跳舞跳瘦了。天黑得早了一点，离这一季的末班船还有一个星期。'),
			t('There were ten dark minutes on the night of the storm. More than one of your guests has been carrying them around.', '风暴那晚，有十分钟是全黑的。你的客人里，不止一位一直把这十分钟背在身上。')
		],
		go: t('Put the kettle on', '烧壶水')
	},
	{
		after: 21,
		title: t('Home Early', '早归'),
		text: [
			t('The last ferry left at sunrise, and it left on time. The whole beach stood and waved until there was nothing to wave at, and then a bit longer.', '末班船在日出时开走了，还很准时。整片沙滩的人都在挥手，一直挥到看不见船，又多挥了一会儿。'),
			t('This is how it went on, for the people who sat at your bar.', '后来，坐过你吧台的各位是这样的。')
		],
		go: t('Stay open', '继续营业')
	}
];
export const SEASON = CHAPTERS[CHAPTERS.length - 1].after;

export const FESTIVALS: Record<number, Line> = {
	7: t('Lantern Night', '放灯夜'),
	14: t('Long Moon', '长月夜'),
	21: t('The Last Ferry', '末班船之夜')
};
/** Put up for a festival by the whole village, and taken down in the morning. */
export const FESTIVE = ['bunting', 'lanterns', 'torches'] as const;

export type Sky = 'clear' | 'rain' | 'mist' | 'lights' | 'glow' | 'fireworks';
const SKIES: Record<number, Sky> = { 7: 'lights', 8: 'mist', 10: 'rain', 11: 'mist', 14: 'glow', 16: 'rain', 17: 'rain', 21: 'fireworks' };
export const skyOn = (night: number): Sky => SKIES[night] ?? 'clear';

/** One line each morning. */
export const NEWS: Record<number, Line> = {
	3: t('The ferry brought a crate marked FRAGILE. It was full of smaller crates.', '渡船送来一只写着“易碎”的箱子，里面装满了更小的箱子。'),
	4: t('Somebody has drawn a smile on the supply boat. It suits it.', '有人在货船上画了个笑脸，还挺合适。'),
	5: t('The baker is selling yesterday’s buns as “experienced”.', '面包师傅把昨天的面包叫作“有阅历的”，照样卖。'),
	6: t('Paper and string have sold out at the market. Tomorrow is Lantern Night.', '集市上的纸和线都卖光了。明天是放灯夜。'),
	7: t('Tonight is Lantern Night. The village has hung up its lamps at your bar without asking.', '今晚是放灯夜。村里人问都没问，就把灯挂到你的酒吧来了。'),
	8: t('A lantern has come back with the tide, still lit. Nobody will say whose it is.', '有一盏灯跟着潮水回来了，还亮着。没人肯说是谁的。'),
	9: t('The mist took the far hill and returned it by breakfast.', '雾把远处的山借走了，早饭前又还了回来。'),
	10: t('The cat at the lighthouse has been seen looking busy.', '有人看见灯塔的猫一副很忙的样子。'),
	11: t('It rained all night. Your roof did not let in one drop.', '下了一夜的雨，你的屋顶一滴都没漏。'),
	12: t('The painter has given the baker a painting. The baker has hung it facing the wall, to save it for later.', '画家送了面包师傅一幅画。面包师傅把它朝墙挂着，说要留着以后看。'),
	13: t('The supply boat was early. Everyone agreed to pretend it was not.', '货船早到了。大家约好装作没看见。'),
	14: t('Tonight is Long Moon. The beach has been swept, which is a strange thing to do to a beach.', '今晚是长月夜。沙滩被扫过了。给沙滩扫地，也真是怪事。'),
	15: t('The whole village has sore feet, and is proud of them.', '全村人的脚都酸了，还都很得意。'),
	16: t('Clouds from the west. Somebody has brought in your chairs for you.', '西边来了云。有人替你把椅子收进来了。'),
	17: t('There are two sets of footprints on the lighthouse path, side by side.', '去灯塔的小路上有两行脚印，并排着。'),
	18: t('One very small cloud has been seen hurrying over the hill after the others.', '有人看见一朵很小的云，匆匆忙忙翻过山，追别的云去了。'),
	19: t('There was laughing from the captain’s kitchen until late, and a strong smell of pepper.', '船长家的厨房笑到很晚，还飘出很浓的胡椒味。'),
	20: t('The timetable on the jetty says LAST FERRY in chalk. Someone has added a small heart.', '码头的时刻表上用粉笔写着“末班船”。有人在旁边画了颗小小的心。'),
	21: t('Tonight is the party. Tables have been arriving since six, some of them on their own.', '今晚就是聚会。从早上六点起，桌子陆续到了，有几张好像是自己走来的。')
};

/** From the third drink on, one ingredient opens a story of each regular's own. */
export interface Secret {
	with: ItemId;
	hint: Line;
	lines: Line[];
	gift: Line;
}
export const SECRETS = {
	captain: {
		with: 'baijiu',
		hint: t('Once caught the smell of osmanthus baijiu, and went quiet.', '有一回闻到桂花白酒的香味，忽然不说话了。'),
		lines: [
			t('Osmanthus. My grandmother had one tree, and she shook it over everything she cooked.', '桂花。我外婆有一棵桂花树，做什么菜都要摇几朵下来。'),
			t('Here, this was hers. Two blows means, come back, you have forgotten something. Mostly it meant me.', '给，这是她的。吹两下就是“回来，你落东西了”。多半说的就是我。')
		],
		gift: t('The grandmother’s whistle', '外婆的哨子')
	},
	seller: {
		with: 'passion',
		hint: t('Says nothing about the passion fruit, very loudly.', '对百香果一个字都不提，不提得很大声。'),
		lines: [
			t('I have sold that fruit for eleven years and never tasted it. What if I liked it?', '这种果子我卖了十一年，从没尝过。万一我喜欢呢？'),
			t('I like it. Oh no. Here, have my very first sign. It only says FRUIT. I was so young.', '我喜欢。完了。来，送你我的第一块招牌，上面只写了“水果”。那时候真年轻。')
		],
		gift: t('The very first sign', '第一块招牌')
	},
	dancer: {
		with: 'tequila',
		hint: t('Taps faster whenever the tequila is opened.', '一有人开龙舌兰，脚就点得更快。'),
		lines: [
			t('My first stage was a table. This was the bottle standing on it.', '我的第一个舞台是一张桌子，桌上放的就是这种酒。'),
			t('The heel came off in the second song. Keep it for me. If I ever get too grand, post it to me.', '跳到第二首，鞋跟掉了。你帮我留着。哪天我架子大了，就把它寄给我。')
		],
		gift: t('A red heel', '一只红鞋跟')
	},
	keeper: {
		with: 'mint',
		hint: t('Smells of mint when it rains, and has never explained it.', '一下雨，身上就有薄荷味，从没解释过。'),
		lines: [
			t('That grows by my door. I planted it so that the stairs would smell of something at four in the morning.', '我门口就种着这个。种它，是想让楼梯在凌晨四点能有点味道。'),
			t('You may have this. It is meant to be a chart of ships. It is nine drawings of the cat.', '这个给你。本来该是船只图，结果是九张猫。')
		],
		gift: t('Nine drawings of a cat', '九张猫的画')
	},
	wright: {
		with: 'sake',
		hint: t('Looks at the sake the way people look at an old letter.', '看清酒的眼神，像在看一封旧信。'),
		lines: [
			t('You pour this over the bow, the day a boat is launched. One cup for her, and one for you.', '新船下水那天，要往船头浇这个。一杯给船，一杯给自己。'),
			t('This is the first nail I ever put in her. It was lying on the beach the next morning. It can live here.', '这是我给它钉的第一颗钉子。第二天早上，它就躺在沙滩上。让它住在你这儿吧。')
		],
		gift: t('The first nail', '第一颗钉子')
	},
	jelly: {
		with: 'honey',
		hint: t('Leans towards the honey jar until somebody notices.', '慢慢歪向蜂蜜罐，直到被人发现。'),
		lines: [
			t('It is thick light. You had thick light here all this time!', '这是稠稠的光。原来你这儿一直有稠稠的光！'),
			t('I made you a window too. It is very small. Hold it up. There is somebody home. It is you.', '我也给你做了一扇窗，很小很小。你举起来看，里面有人在家。是你。')
		],
		gift: t('A very small window', '一扇很小很小的窗')
	},
	tide: {
		with: 'plum',
		hint: t('Turns faintly pink beside the plum wine.', '一靠近梅酒，就泛出淡淡的粉色。'),
		lines: [
			t('There was a plum tree on a cliff. I wanted it for two hundred years. When it fell in at last, I put it back.', '悬崖上有一棵梅树，我想要了两百年。它终于掉下来的时候，我把它送回去了。'),
			t('I kept one stone. I have held it so carefully that it is not round at all.', '我只留了一颗梅核。握得很小心，所以它一点都没磨圆。')
		],
		gift: t('A plum stone, not worn at all', '一颗没磨圆的梅核')
	},
	lamp: {
		with: 'rum',
		hint: t('The flame jumps when the dark rum is opened.', '一开黑朗姆，火苗就跳一下。'),
		lines: [
			t('She used to put one drop of this in my oil when it was cold. Only one. I sang.', '天冷的时候，她会往我的灯油里滴一滴这个。就一滴，我就唱起歌来。'),
			t('There was a button in my glass when I woke up. It is from her coat. You keep it. You have a coat.', '我醒来的时候，灯罩里有一颗扣子，是她外套上的。你留着吧，你有外套。')
		],
		gift: t('A brass button', '一颗铜扣子')
	}
} satisfies Record<string, Secret>;
export type RegularId = keyof typeof SECRETS;
export const REGULARS = Object.keys(SECRETS) as RegularId[];
/** How many drinks a regular has had before the story can open. */
export const TRUST = 2;

/** How things went on, by what the player's drinks were mostly like for them. */
export const ENDINGS: Record<RegularId, Record<Result, Line>> = {
	captain: {
		fits: t('The captain rings twice when passing the bar. You always seem to know what is meant.', '船长路过酒吧总会拉两声汽笛。是什么意思，你好像总能听懂。'),
		close: t('The captain is on time, nearly. You both agree that nearly is a friendly word.', '船长差不多准时。你们俩都觉得，“差不多”是个亲切的词。'),
		surprise: t('The captain has stopped asking for anything in particular. You pour, and there is another story about the grandmother.', '船长不再点什么了。你随手倒一杯，就又能听到一个外婆的故事。')
	},
	seller: {
		fits: t('The seedling has nine leaves. The fruit seller comes by to report each one, without smiling, which is how you know.', '小苗长到九片叶子了。每长一片，水果摊主都来报告，脸上不笑。你一看就知道是真高兴。'),
		close: t('There is a new sign at the stall: NEARLY RIPE. SO AM I.', '水果摊换了新招牌：快熟了。我也是。'),
		surprise: t('The fruit seller now labels one crate each week GUESS. It always sells out first.', '水果摊每周都有一箱贴着“你猜”，总是最先卖完。')
	},
	dancer: {
		fits: t('A postcard from the mainland: “They have curtains. I told them about your counter. Home for Long Moon.”', '大陆寄来一张明信片：“这儿有幕布。我跟他们讲了你的吧台。长月夜就回来。”'),
		close: t('A postcard from the mainland: “I am in the second row. You can see everyone from here too.”', '大陆寄来一张明信片：“我在第二排。从这儿也看得见所有人。”'),
		surprise: t('A postcard from the mainland: “I did the slow one. They were so quiet. Tell the baker.”', '大陆寄来一张明信片：“我跳了慢的那支，全场好安静。告诉面包师傅。”')
	},
	keeper: {
		fits: t('The keeper sleeps four nights a week, and still blinks the light once at two, just for the bar.', '守塔人每周能睡四个晚上。轮到值班，两点钟还是会为酒吧闪一下灯。'),
		close: t('The keeper is learning to do nothing. There are notes on it, in two colours.', '守塔人在学习什么都不做，还用两种颜色做了笔记。'),
		surprise: t('The keeper has taken up dancing with the baker. Neither of them is good. Neither has noticed.', '守塔人开始跟面包师傅学跳舞。两个人都跳得不好，两个人都没发现。')
	},
	wright: {
		fits: t('The shipwright is building a boat, a small one, to go out in and come back.', '船匠正在造一条船，小小的，用来出海，再回来。'),
		close: t('The shipwright has mended your loose step. There is now a different loose step, so that there is a reason to come by.', '船匠修好了你那级松动的台阶。现在松的是另一级，这样才有理由再来。'),
		surprise: t('There is a cushion on the shipwright’s workbench. Nobody is allowed to mention it.', '船匠的工作台上多了一个坐垫。谁都不许提。')
	},
	jelly: {
		fits: t('The small light teaches the others one warm word a week. This week it is “sit down, sit down”.', '小光每星期教大家一个暖和的词。这星期学的是“坐呀，快坐”。'),
		close: t('The small light has seen eleven mornings now. It says none of them were finished.', '小光已经看过十一个早晨了。它说，没有一个是看得完的。'),
		surprise: t('There is a window lit at the bottom of the bay. If you look long enough, somebody waves.', '海湾底下亮着一扇窗。看久了，里面会有人朝你挥手。')
	},
	tide: {
		fits: t('The tide still goes out twice a day. It has started looking back.', '潮水还是一天退两次，只是开始会回头看一眼。'),
		close: t('Every morning there is one good shell on the step. Only one. It is a large sea, trying to be tactful.', '每天早上，台阶上都有一枚好看的贝壳，只有一枚。这么大的海，在努力表现得含蓄。'),
		surprise: t('On quiet nights the tide comes up as far as the third stool, and asks whether you have eaten.', '安静的夜里，潮水会漫到第三张凳子那儿，问你吃了没有。')
	},
	lamp: {
		fits: t('The old lamp hangs over your step. People say that they were only passing, and then they come in.', '旧船灯挂在你门口的台阶上方。大家都说只是路过，然后就进来了。'),
		close: t('The old lamp hangs over your step and sways when there is no wind. It says it is thinking.', '旧船灯挂在你门口，没风的时候也会晃。它说它在想事情。'),
		surprise: t('The old lamp burns a slightly different colour every night. It says that it learned that here.', '旧船灯每晚的颜色都有点不一样。它说，这是在你这儿学会的。')
	}
};

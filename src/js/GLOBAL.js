/**
 * GLOBAL.js - 全局变量和函数定义
 * 包含游戏中的所有全局状态、资源、UI 菜单、语音功能等
 */

const GLOBAL = {
	// 游戏世界对象数组
	trees: [],      // 树木列表
	stones: [],     // 石头列表
	units: [],      // 玩家单位列表
	enemies: [],    // 敌人单位列表
	buildings: [],  // 建筑列表
	boat: undefined, // 船只对象

	// UI 菜单数组
	trainMenu: [],      // 训练菜单
	buildMenu: [],      // 建筑菜单
	townHallMenu: [],   // 城镇大厅菜单
	spellMenu: [],      // 法术菜单
	unitStatusPanel: new UnitStatusPanel(),  // 单位状态面板

	state: 0,  // 当前游戏状态
	day: 0,    // 当前天数，用于事件驱动系统
	bossSpawnedThisPeriod: false,  // 本周期是否已生成Boss

	// 资源数量
	wood: 24,   // 木材
	stone: 16,  // 石头
	food: 5,    // 食物
	mana: 5,    // 魔法值

	// 语音相关
	voiceIndex: 47,     // 默认语音索引
	phrases: {},        // 缓存的语音短语
	voices: [],         // 可用的语音列表

	// 消息显示
	messageTimer: new Timer(),  // 消息显示定时器
	message: '',                // 当前消息文本

	// 胜利画面相关
	origCameraScale: 0,     // 原始相机缩放
	maxCameraScale: 0,      // 最大相机缩放
	minCameraScale: 0,      // 最小相机缩放
	dScale: 0,              // 缩放变化率
	desiredCameraPos: cameraPos,  // 期望的相机位置

	// 选择框相关
	startSelect: undefined,  // 选择开始位置

	// 计算工人数量的函数
	countWorkers() {
		let count = 0;
		for (let i = 0; i < GLOBAL.units.length; i++) {
			// 如果单位没有武器，则认为是工人
			if (!GLOBAL.units[i].weapon) {
				count++;
			}
		}
		return count;
	},

	// 计算支持的人口数量
	getSupportedPop() {
		let supported = 0;
		for (let i = 0; i < GLOBAL.buildings.length; i++) {
			const building = GLOBAL.buildings[i];
			// 只计算已建造完成的建筑的人口支持
			supported += building.needsBuilt ? 0 : building.popSupport;
		}
		return supported;
	},

	// 语音播放函数
	speak(phrase, voiceIndex, pitch, rate) {
		// 如果语音未加载，跳过（注释掉的检查）
		/*if (!GLOBAL.voicesLoaded) {
			return;
		}*/

		phrase = phrase.toLowerCase();

		// 获取语音合成对象
		const T2S = window.speechSynthesis || speechSynthesis;
		// 从缓存中获取或创建新的语音对象
		var utter = GLOBAL.phrases[phrase] || new SpeechSynthesisUtterance(phrase);
		GLOBAL.phrases[phrase] = utter;

		// 注释：36 Rocko, 47 Zarvox
		//const voices = T2S.getVoices();
		// TODO: 移动端和 Safari/Firefox 的语音支持
		voiceIndex = voiceIndex || GLOBAL.voiceIndex || 47;
		// 检查语音是否可用，否则随机选择
		voiceIndex = voiceIndex > GLOBAL.voices.length - 1 ? randInt(0, GLOBAL.voices.length) : voiceIndex;

		const voices = T2S.getVoices();
		if (!voices.length) {
			return;
		}
		utter.voice = voices[voiceIndex];
		let index = 0;
		// 查找英语语音
		while (utter.voice.lang.substr(0, 2) != 'en') {
			utter.voice = voices[index++];
		}
		// 设置语音参数
		utter.pitch = pitch || 1.5;  // 音调
		utter.volume = .5;           // 音量
		utter.rate = rate || 2;      // 语速
		T2S.cancel();  // 取消之前的语音
		T2S.speak(utter);  // 播放语音
	},

	// 显示消息函数
	showMessage(message) {
		GLOBAL.message = message;
		GLOBAL.messageTimer = new Timer(3);  // 显示3秒
	},

	// 游戏进度保存和加载
	saveGame() {
		const saveData = {
			day: this.day,
			bossSpawnedThisPeriod: this.bossSpawnedThisPeriod,
			warriorIndex: this.warriorIndex,
			resources: {
				wood: this.wood,
				stone: this.stone,
				food: this.food,
				mana: this.mana
			},
			units: this.units.map(unit => ({
				pos: { x: unit.pos.x, y: unit.pos.y },
				hitPoints: unit.hitPoints,
				selected: unit.selected,
				wood: unit.wood || 0,
				stone: unit.stone || 0,
				food: unit.food || 0,
				shelter: unit.shelter ? { x: unit.shelter.pos.x, y: unit.shelter.pos.y } : null
			})),
			buildings: this.buildings.map(building => ({
				pos: { x: building.pos.x, y: building.pos.y },
				type: building.constructor.name,
				hitPoints: building.hitPoints,
				needsBuilt: building.needsBuilt || 0
			}))
		};

		localStorage.setItem('wendolVillageSave', JSON.stringify(saveData));
		this.speak('Game saved!', 1, 1, 1);
	},

	loadGame() {
		const saveData = localStorage.getItem('wendolVillageSave');
		if (!saveData) {
			this.speak('No save data found!', 1, 1, 1);
			return false;
		}

		try {
			const data = JSON.parse(saveData);

			// 恢复基本数据
			this.day = data.day;
			this.bossSpawnedThisPeriod = data.bossSpawnedThisPeriod;
			this.warriorIndex = data.warriorIndex;
			this.wood = data.resources.wood;
			this.stone = data.resources.stone;
			this.food = data.resources.food;
			this.mana = data.resources.mana;

			// 恢复单位
			this.units = [];
			data.units.forEach(unitData => {
				const unit = new PlayerUnit(vec2(unitData.pos.x, unitData.pos.y));
				unit.hitPoints = unitData.hitPoints;
				unit.selected = unitData.selected;
				unit.wood = unitData.wood;
				unit.stone = unitData.stone;
				unit.food = unitData.food;
				this.units.push(unit);
			});

			// 恢复建筑
			this.buildings = [];
			data.buildings.forEach(buildingData => {
				let building;
				switch (buildingData.type) {
					case 'Building':
						building = new Building(vec2(buildingData.pos.x, buildingData.pos.y), vec2(1), tile(50));
						break;
					case 'Building_Barracks':
						building = new Building_Barracks(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_Farm':
						building = new Building_Farm(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_TownHall':
						building = new Building_TownHall(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_Temple':
						building = new Building_Temple(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_MagicTower':
						building = new Building_MagicTower(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_CannonTower':
						building = new Building_CannonTower(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_Watchtower':
						building = new Building_Watchtower(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_Shelter':
						building = new Building_Shelter(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					case 'Building_UpgradedHouse':
						building = new Building_UpgradedHouse(vec2(buildingData.pos.x, buildingData.pos.y));
						break;
					default:
						building = new Building(vec2(buildingData.pos.x, buildingData.pos.y), vec2(1), tile(50));
				}
				building.hitPoints = buildingData.hitPoints;
				building.needsBuilt = buildingData.needsBuilt;
				this.buildings.push(building);
			});

			// 恢复单位庇护所引用
			data.units.forEach((unitData, index) => {
				if (unitData.shelter) {
					const shelter = this.buildings.find(b =>
						b.pos.x === unitData.shelter.x && b.pos.y === unitData.shelter.y
					);
					if (shelter) {
						this.units[index].shelter = shelter;
					}
				}
			});

			this.speak('Game loaded!', 1, 1, 1);
			return true;
		} catch (error) {
			console.error('Failed to load game:', error);
			this.speak('Failed to load game!', 1, 1, 1);
			return false;
		}
	},

	// 绘制生命条函数
	drawHealthBar(center, hitPoints, maxHitPoints) {
		// 只有当生命值不满时才绘制生命条
		if (hitPoints < maxHitPoints) {
			const pos = center.subtract(vec2(maxHitPoints / 24, 0));

			// 绘制黑色背景
			drawRect(center, vec2((maxHitPoints + 2) / 12, 3 / 12), new Color(0, 0, 0));
			// 绘制红色背景
			drawRect(center, vec2(maxHitPoints  / 12, 1 / 12), new Color(.7, .2, .2));
			// 绘制绿色生命值
			for (let i = 0; i < hitPoints; i++) {
				drawRect(pos, vec2(1 / 12), new Color(.4, .7, .2));
				pos.x += 1 / 12;
			}
		}
	},

	// 当前播放的音乐
	musicPlaying: false,
};

// 音乐定义数据
var musicDef = [
		[
			// 乐器定义
			[.3, 0, 400], [.1, 0, 220, , .33, , 2]
		],
		[
			// 模式定义
			[
				[, , 3, , , , , , 3, , 15, , , , , , 3, , , , , , , , 3, , 15, , , , , , , , 2, , , , , , 2, , 14, , , , , , 2, , , , , , , , 2, , 14, , , , , , , ,],
				[1, , 25, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , 24, , 22, , 20, , 17, , , , , , , , , , , , , , , , , , , , , , , , , ,],
			],
			[
				,//[, , 3, , , , , , 3, , 15, , , , , , 3, , , , , , , , 3, , 15, , , , , , , , 2, , , , , , 2, , 14, , , , , , 2, , , , , , , , 2, , 14, , , , , , , ,],
				[1, , 17, , , , 20, , , , 20, , , , 20, , , , , , , , , , , , , , , , , , , , 17, , , , 18, , 17, , , , , , 18, , , , 17, , , , , , 18, , 17, , , , 15, , , ,],
			]
		],
		[0, 0, 1, 1],  // 其他参数
		116  // BPM
	],

// 完成歌曲设置
screenClicked,
musicPat0 = musicDef[1][0],
musicPat1 = musicDef[1][1];
musicPat1[0] = musicPat0[0];

// 创建第一首音乐
GLOBAL.music = new Music(musicDef);
// 交换乐器创建第二首音乐（战斗音乐）
musicDef[0].reverse();

musicPat0.splice(1);
musicPat1.splice(1);
musicDef[3] = 160;  // 改变 BPM
GLOBAL.music2 = new Music(musicDef);
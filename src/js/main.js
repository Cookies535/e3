

// main.js - Wendol Village 游戏主文件
// 包含游戏初始化、更新逻辑、建筑、单位管理等核心功能

// 初始化引擎函数
// 启动 LittleJS 游戏引擎，传入游戏的核心函数
function doEngineInit() {
	// 使用 LittleJS 引擎初始化，传入游戏初始化函数、每帧更新函数、后渲染函数
	engineInit(gameInit, gameUpdate, gameRenderPost);
}

// 游戏初始化函数
// 设置全局变量、UI 界面、菜单按钮、相机等
function gameInit() {
	// 设置 UI 字体图像
	GLOBAL.uiFont = new FontImage(GLOBAL.fontImage);

	// 初始化地图管理器，用于处理地图相关逻辑
	GLOBAL.mapMan = new MapManager();

	// UI 初始化 - 训练菜单
	// 添加训练弓箭手的按钮
	GLOBAL.trainMenu.push(
		new Button_Train(128, 96, tile(12), tile(vec2(72, 72), 24), () => {
			// 遍历所有玩家单位，找到选中的单位，将其转换为弓箭手
			for (let i = 0; i < GLOBAL.units.length; i++) {
				const unit = GLOBAL.units[i];
				if (unit.selected) {
					// 从单位列表中移除旧单位
					GLOBAL.units.splice(GLOBAL.units.indexOf(unit), 1);
					// 创建新的弓箭手单位，继承位置和庇护所
					const newUnit = new Unit_Archer(unit.pos);
					newUnit.shelter = unit.shelter;
					GLOBAL.units.push(newUnit);
					// 销毁旧单位
					unit.destroy();
					// 重置游戏状态
					GLOBAL.state = 0;
				}
			}
		}),
		// 添加训练士兵的按钮
		new Button_Train(256, 96, tile(14), tile(vec2(0, 24), 24), () => {
			// 类似逻辑，将选中单位转换为士兵
			for (let i = 0; i < GLOBAL.units.length; i++) {
				const unit = GLOBAL.units[i];
				if (unit.selected) {
					GLOBAL.units.splice(GLOBAL.units.indexOf(unit), 1);
					const newUnit = new Unit_Soldier(unit.pos);
					newUnit.shelter = unit.shelter;
					GLOBAL.units.push(newUnit);
					unit.destroy();
					GLOBAL.state = 0;
				}
			}
		}),
	);

	// 计算按钮间距，根据屏幕宽度调整
	const dx = min(128, Math.round(128 * innerWidth / 900));

	// 建筑菜单初始化
	GLOBAL.buildMenu.push(
		// 房屋建筑按钮
		new Button_Build(dx, 96, tile(50), 6, 4, 0, () => {
			GLOBAL.showMessage('HOUSE IS LIVING SPACE');
			GLOBAL.state = DEFS.STATES.BUILD_HOUSE;
		}),
		// 农场建筑按钮
		new Button_Build(dx*2, 96, tile(vec2(24, 96), vec2(24)), 6, 4, 0, () => {
			GLOBAL.showMessage('FARM IS FOR FOOD');
			GLOBAL.state = DEFS.STATES.BUILD_FARM;
		}),
		// 墙壁建筑按钮
		new Button_Build(dx*3, 96, tile(51), 2, 1, 0, () => {
			GLOBAL.showMessage('WALL IS FOR PROTECTION');
			GLOBAL.state = DEFS.STATES.BUILD_WALL;
		}),
		// 兵营建筑按钮
		new Button_Build(dx*4, 96, tile(vec2(0, 96), vec2(24)), 6, 10, 0, () => {
			GLOBAL.showMessage('PUT WORKERS INTO\nBARRACKS TO TRAIN');
			GLOBAL.state = DEFS.STATES.BUILD_BARRACKS;
		}),
		// 魔法塔建筑按钮
		// new Button_Build(dx*5, 96, tile(vec2(24, 96), vec2(18)), 4, 6, 3, () => {
		// 	GLOBAL.showMessage('MAGIC TOWER ATTACKS\nENEMIES AUTOMATICALLY');
		// 	GLOBAL.state = DEFS.STATES.BUILD_MAGICTOWER;
		// }),
		// 大炮塔建筑按钮
		// new Button_Build(dx*6, 96, tile(vec2(48, 96), vec2(18)), 8, 8, 2, () => {
		// 	GLOBAL.showMessage('CANNON TOWER HAS\nHEAVY FIREPOWER');
		// 	GLOBAL.state = DEFS.STATES.BUILD_CANNONTOWER;
		// }),
		// 瞭望塔建筑按钮
		// new Button_Build(dx*7, 96, tile(vec2(72, 96), vec2(16)), 6, 3, 0, () => {
		// 	GLOBAL.showMessage('WATCHTOWER EXTENDS\nYOUR VISION');
		// 	GLOBAL.state = DEFS.STATES.BUILD_WATCHTOWER;
		// }),
		// 庇护所建筑按钮
		// new Button_Build(dx*8, 96, tile(vec2(96, 96), vec2(20)), 8, 6, 0, () => {
		// 	GLOBAL.showMessage('SHELTER PROTECTS\nCIVILIANS IN DANGER');
		// 	GLOBAL.state = DEFS.STATES.BUILD_SHELTER;
		// }),
		// 升级房屋建筑按钮
		// new Button_Build(dx*9, 96, tile(vec2(50, 96), vec2(14)), 10, 6, 0, () => {
		// 	GLOBAL.showMessage('UPGRADED HOUSE\nSUPPORTS MORE PEOPLE');
		// 	GLOBAL.state = DEFS.STATES.BUILD_UPGRADEDHOUSE;
		// }),
	);

	// 城镇大厅菜单 - 创建工人按钮
	GLOBAL.townHallMenu.push(
		new Button_CreateWorker(128, 96, tile(4), () => {
			// 消耗食物创建新工人
			GLOBAL.food -= 5 * GLOBAL.units.length;
			GLOBAL.units.push(new PlayerUnit(DEFS.HOME.add(vec2(rand(-1, 1), - 1))));
			// 播放语音
			GLOBAL.speak(rand() > .5 ? 'hi' : 'hello?');
		}),
		// 保存游戏按钮
		new Button_SaveGame(128, 128, () => {
			GLOBAL.saveGame();
		}),
		// 加载游戏按钮
		new Button_LoadGame(128, 160, () => {
			GLOBAL.loadGame();
		})
	);

	// 法术菜单初始化
	GLOBAL.spellMenu.push(
		// 创建食物法术
		new Button_Spell(innerWidth - dx, innerHeight - 192, tile(90), 5, () => {
			GLOBAL.mana -= 5;
			GLOBAL.food += 10;
			// 播放音效
			zzfx(...[.9, , 588, , .03, .14, , 3.9, , -1, 650, .05, .04, , , , .08, .84, .3]);
			GLOBAL.showMessage('FOOD CREATED');
		}),
		// 治疗法术
		new Button_Spell(innerWidth - dx, innerHeight - (192 + dx), tile(91), 8, () => {
			GLOBAL.mana -= 8;
			// 治疗所有玩家单位
			for (let i = 0; i < GLOBAL.units.length; i++) {
				const unit = GLOBAL.units[i];
				if (unit.hitPoints < unit.maxHitPoints) {
					GLOBAL.vfxMan.addParticles(unit.pos, GLOBAL.vfxMan.heartPlusses);
					unit.hitPoints = min(unit.maxHitPoints, unit.hitPoints + 2);
				}
			}
			// 治疗建筑
			for (let i = 0; i < GLOBAL.buildings.length; i++) {
				const unit = GLOBAL.buildings[i];
				if (unit.hitPoints < unit.maxHitPoints) {
					GLOBAL.vfxMan.addParticles(unit.pos, GLOBAL.vfxMan.heartPlusses);
					unit.hitPoints = min(unit.maxHitPoints, unit.hitPoints + 2);
				}
			}
			zzfx(...[, , 244, , .05, .32, , 1.7, -2, , 421, .09, .02, , , , , .8, .15]);
			GLOBAL.showMessage('FRIENDS ARE HEALED');
		}),
		// 中毒法术
		new Button_Spell(innerWidth - dx, innerHeight - (192 + dx * 2), tile(89), 10, () => {
			GLOBAL.mana -= 10;
			// 对所有敌人造成伤害
			for (let i = 0; i < GLOBAL.enemies.length; i++) {
				GLOBAL.vfxMan.addParticles(GLOBAL.enemies[i].pos, GLOBAL.vfxMan.gasPlumes);
				GLOBAL.enemies[i].takeDamage(1);
			}
			zzfx(...[.7,,530,.01,.14,.13,,.3,-10,,,,,,32,,.03,.3,.1,,346]);
			GLOBAL.showMessage('ENEMIES ARE SICKENED');
		}),
		// 闪电法术
		new Button_Spell(innerWidth - dx, innerHeight - (192 + dx * 3), tile(88), 20, () => {
			GLOBAL.mana -= 20;
			// 对敌人造成大量伤害
			for (let i = 0; i < GLOBAL.enemies.length; i++) {
				GLOBAL.vfxMan.addParticles(GLOBAL.enemies[i].pos, GLOBAL.vfxMan.sparks);
				GLOBAL.enemies[i].takeDamage(GLOBAL.enemies.length < 2 ? 4 : 2);
			}
			zzfx(...[2.8, , 48, , .23, .73, 4, 1.9, , -4, , , .21, .2, , .5, .41, .36, .07, .29]);
			GLOBAL.showMessage('ENEMIES ARE SMITED');
		})
	);

	// 设置相机初始位置和缩放
	GLOBAL.desiredCameraPos = cameraPos = DEFS.HOME;
	cameraScale = min(60, 60 * innerWidth / 700);

	// 初始化战士索引（移除定时器，使用事件驱动系统）
	GLOBAL.warriorIndex = 0;

}

// 游戏更新函数，每帧调用一次
function gameUpdate() {
	// 音乐切换逻辑：有敌人时播放战斗音乐，无敌人时播放和平音乐
	if (GLOBAL.musicPlaying == GLOBAL.music && GLOBAL.enemies.length) {
		GLOBAL.music.source.stop();
		GLOBAL.music2.playMusic(1, true);
		GLOBAL.musicPlaying = GLOBAL.music2;
	}
	else if (GLOBAL.musicPlaying == GLOBAL.music2 && !GLOBAL.enemies.length) {
		GLOBAL.music2.source.stop();
		GLOBAL.music.playMusic(1, true);
		GLOBAL.musicPlaying = GLOBAL.music;
	}

	// 游戏结束状态处理
	if (GLOBAL.state == DEFS.STATES.GAME_LOST) {
		// 游戏失败，点击鼠标重启
		if (mouseIsDown(0)) {
			clearInput();
			setTimeout(location.reload.bind(location), 2);
		}
		return;
	}
	else if (GLOBAL.state == DEFS.STATES.GAME_WON) {
		// 游戏胜利
		return;
	}

	// 胜利条件检查：击败所有战士且无敌人
	if (GLOBAL.warriorIndex > 12 && !GLOBAL.enemies.length) {
		GLOBAL.state = DEFS.STATES.GAME_WON;
		// 设置相机缩放动画
		GLOBAL.origCameraScale = cameraScale;
		GLOBAL.maxCameraScale = cameraScale * 2;
		GLOBAL.minCameraScale = cameraScale / 2;
		GLOBAL.dScale = -cameraScale / 100;
		return;
	}

	// 建筑模式处理
	if (GLOBAL.state > 5) {
		if (mouseIsDown(0)) {
			clearInput();
			// 检查建筑位置是否合法
			if (!GLOBAL.mapMan.getTileAt(mousePos)) {
				const x = Math.round(mousePos.x);
				const y = Math.round(mousePos.y);
				// 根据状态创建不同建筑
				if (GLOBAL.state == DEFS.STATES.BUILD_BARRACKS) {
					GLOBAL.buildings.push(new Building_Barracks(vec2(x, y)));
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_FARM) {
					GLOBAL.buildings.push(new Building_Farm(vec2(x, y)));
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_WALL) {
					// 消耗资源建造墙
					GLOBAL.wood -= 2;
					GLOBAL.stone -= 1;
					GLOBAL.buildings.push(new Building(vec2(x, y), 1, tile(51)));
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_MAGICTOWER) {
					// 暂时禁用
					GLOBAL.showMessage('FEATURE DISABLED');
					GLOBAL.state = 0;
					return;
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_CANNONTOWER) {
					// 暂时禁用
					GLOBAL.showMessage('FEATURE DISABLED');
					GLOBAL.state = 0;
					return;
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_WATCHTOWER) {
					// 暂时禁用
					GLOBAL.showMessage('FEATURE DISABLED');
					GLOBAL.state = 0;
					return;
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_SHELTER) {
					// 暂时禁用
					GLOBAL.showMessage('FEATURE DISABLED');
					GLOBAL.state = 0;
					return;
				}
				else if (GLOBAL.state == DEFS.STATES.BUILD_UPGRADEDHOUSE) {
					// 暂时禁用
					GLOBAL.showMessage('FEATURE DISABLED');
					GLOBAL.state = 0;
					return;
				}
				else {
					// 建造普通房屋
					buildHouse(vec2(x, y));
				}
			}
			// 重置状态
			GLOBAL.state = 0;
		}
	}
	else {
		// 非建筑模式，更新输入管理器
		GLOBAL.inputMan.update();
	}

	// 更新视觉效果管理器
	GLOBAL.vfxMan.update();

	// 事件驱动的敌人生成系统（基于天数）
	// 检查是否应该生成新的敌人波
	const shouldSpawnEnemies = (
		GLOBAL.warriorIndex < 13 &&  // 还有战士未到来
		GLOBAL.enemies.length === 0 &&  // 当前没有敌人
		GLOBAL.day >= GLOBAL.warriorIndex * 2  // 每2天一个战士
	);

	if (shouldSpawnEnemies) {
		// 获取当前战士定义
		const def = DEFS.WARRIORS[GLOBAL.warriorIndex];
		// 播放语音
		GLOBAL.speak('The ' + def.number + ' warrior, ' + def.name + ' approaches', 2, 1, 1);

		// 生成敌人单位（弱化版本）
		for (let i = 0; i < def.enemies.length; i += 2) {
			let
				tileInfo = tile(94 + randInt(0, 4) * 8),  // 随机敌人贴图
				size,
				hitPoints = Math.max(1, (GLOBAL.warriorIndex > 9 ? 4 : 3) - 1);  // 弱化生命值
			if (i == 0) {
				// 英雄单位特殊处理（也弱化）
				tileInfo = tile(def.heroTile || 6);
				size = vec2(def.heroSize || 1.2);
				hitPoints = Math.max(1, (GLOBAL.warriorIndex == 12 ? 12 : Math.floor(GLOBAL.warriorIndex / 2)) - 2);
			}
			// 创建敌人单位
			let enemy = new Unit_Enemy(vec2(def.enemies[i], def.enemies[i+1]), size, tileInfo, hitPoints);
			enemy.destination = DEFS.HOME;  // 目标是村庄中心
			GLOBAL.enemies.push(enemy);
		}

		// 放置船只
		const
			x = def.enemies[0],
			y = def.enemies[1];
		GLOBAL.boat.pos = vec2(x > 20 ? 33 : x < 5 ? 2 : 18, y > 20 ? 33 : y < 5 ? 2 : 18);

		// 增加战士索引和天数
		GLOBAL.warriorIndex++;
		GLOBAL.day++;
	}

	// Boss事件：每15天触发一次
	const shouldSpawnBoss = (
		GLOBAL.day > 0 &&
		GLOBAL.day % 15 === 0 &&
		GLOBAL.enemies.length === 0 &&
		!GLOBAL.bossSpawnedThisPeriod  // 防止同一周期重复生成
	);

	if (shouldSpawnBoss) {
		// Boss事件：生成更强的敌人波
		GLOBAL.speak('A mighty Boss approaches! Defend the village!', 2, 1, 1);

		// 生成Boss敌人（多个强力单位）
		const bossPositions = [
			[32, 32], [32, 18], [18, 3], [3, 18], [3, 32]
		];

		for (let i = 0; i < bossPositions.length; i++) {
			const pos = bossPositions[i];
			const tileInfo = tile(6);  // Boss贴图
			const size = vec2(1.5);    // 更大的尺寸
			const hitPoints = 8 + Math.floor(GLOBAL.day / 15);  // 随着时间增强

			let boss = new Unit_Enemy(vec2(pos[0], pos[1]), size, tileInfo, hitPoints);
			boss.destination = DEFS.HOME;
			GLOBAL.enemies.push(boss);
		}

		GLOBAL.bossSpawnedThisPeriod = true;
		GLOBAL.day++;  // 增加天数
	}

	// 重置Boss标记（当有新周期开始时）
	if (GLOBAL.day % 15 !== 0) {
		GLOBAL.bossSpawnedThisPeriod = false;
	}

	// 分离单位，避免重叠
	separateUnits(GLOBAL.units);
	separateUnits(GLOBAL.enemies);

	// 相机位置插值
	if (cameraPos != GLOBAL.desiredCameraPos) {
		const diff = GLOBAL.desiredCameraPos.subtract(cameraPos);
		if (diff.length() < .2) {
			GLOBAL.desiredCameraPos = cameraPos;
		}
		cameraPos = cameraPos.add(diff.clampLength(diff.length() / 10));
	}
}

// 建造房屋函数
function buildHouse(pos) {
	// 创建房屋建筑对象
	const building = new Building(pos, vec2(1), tile(50));
	building.popSupport = 2;  // 支持2人口
	building.smokePos = building.pos.add(vec2(.3, .5));  // 烟雾位置
	// 消耗资源
	GLOBAL.wood -= 6;
	GLOBAL.stone -= 4;
	GLOBAL.buildings.push(building);
	return building;
}

// 分离单位函数，避免单位重叠
function separateUnits(unitArray) {
	if (unitArray.length > 1) {
		const index = frame % unitArray.length;  // 每帧处理一个单位
		
		for (let i = 0; i < unitArray.length; i++) {
			if (i != index) {
				let
					unit1 = unitArray[index],
					unit2 = unitArray[i];
				if (i < index) {
					// 交换位置以避免重复处理
					const tmp = unit1;
					unit1 = unit2;
					unit2 = tmp;
				}
				const diff = unit2.pos.subtract(unit1.pos);
				if (diff.length() < .8) {
					// 如果距离太近，推动单位分开
					if (!unit1.shelter) {
						unit1.pos = unit1.pos.subtract(diff.clampLength(.002));
					}
					if (!unit2.shelter) {
						unit2.pos = unit2.pos.add(diff.clampLength(.002));
					}
				}
			}
		}
	}
}

// 加载地图数据函数
function loadMapData(callback) {
	console.log('loadMapData called');
	// 创建图像对象加载地图
	const img = new Image;
	img.onload = function() {
		console.log('Image loaded successfully');
		// 创建画布处理图像数据
		let canvas = document.createElement("canvas");
		canvas.height = img.height;
		let ctx = canvas.getContext("2d");
		ctx.drawImage(img, 0, 0);

		// 从图像数据创建地图网格
		const data = ctx.getImageData(0, 144, 36, 36).data;
		GLOBAL.mapGrid = [];
		for (let y = 0; y < 36; y++) {
			GLOBAL.mapGrid[35 - y] = [];
			for (let x = 0; x < 36; x++) {
				const index = 4 * (y * 36 + x);
				let val = 0;
				// 根据像素颜色判断地形类型
				if (data[index + 3] == 0
					|| (data[index] == 91 && data[index + 1] == 110 && data[index + 2] == 225)
					|| (data[index] == 34 && data[index + 1] == 32 && data[index + 2] == 52)) {
					val = 'w';  // 水
				}
				else if (data[index] == 75 && data[index + 1] == 105 && data[index + 2] == 47) {
					val = 't';  // 树
				}
				else if (data[index] == 155 && data[index + 1] == 173 && data[index + 2] == 183) {
					val = 's';  // 石头
				}
				GLOBAL.mapGrid[35 - y][x] = val;
			}
		}

		// 处理字体图像
		const fontData = ctx.getImageData(0, 180, 96, 24);
		canvas = document.createElement("canvas");
		canvas.height = 24;
		canvas.width = 96;
		ctx = canvas.getContext("2d");
		ctx.putImageData(fontData, 0, 0);
		GLOBAL.fontImage = document.createElement('img');
		GLOBAL.fontImage.src = canvas.toDataURL("image/png");

		// 调用回调函数
		console.log('Calling callback');
		callback();
	}
	img.onerror = function() {
		console.error('Failed to load image');
	}
	img.src = "http://localhost:8000/src/gfx/tiles.png";  // 加载地图和字体图像
	console.log('Image src set to:', img.src);
}
	
// 语音合成初始化
speechSynthesis.onvoiceschanged = function() {
	GLOBAL.voices = speechSynthesis.getVoices();
	//GLOBAL.voicesLoaded = true;
};

// 加载地图数据后初始化引擎
loadMapData(doEngineInit);

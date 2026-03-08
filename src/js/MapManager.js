
// MapManager.js - 地图管理器类
// 负责初始化地图、创建地形、放置初始建筑和单位

class MapManager {
	// 构造函数：初始化地图
	constructor() {
		const w = 36;  // 地图宽度
		const h = 36;  // 地图高度

		this.mapWidth = w;
		this.mapHeight = h;

		// 创建瓦片层
		const tileLayer = new TileLayer(vec2(-.5), vec2(w, h));

		// 遍历每个格子设置地形
		for (let y = 0; y < h; y++) {
			for (let x = 0; x < w; x++) {
				// 默认草地
				let tileIndex = 0;
				let rotation = randInt(0, 5);  // 随机旋转

				const gridValue = GLOBAL.mapGrid[y][x];
				if (gridValue == 'w') {
					// 水
					tileIndex = 11;
				} else if (gridValue == 't') {
					// 树：创建树对象
					GLOBAL.trees.push(new Tree(vec2(x, y)));
				} else if (gridValue == 's') {
					// 石头：创建石头对象
					GLOBAL.stones.push(new Stone(vec2(x, y)));
				}

				// 设置瓦片数据
				let info = new TileLayerData(tileIndex, rotation);
				tileLayer.setData(vec2(x, y), info);
			}
		}

		// 重绘瓦片层
		tileLayer.redraw();

		// 放置初始建筑
		GLOBAL.buildings.push(
			new Building_TownHall(DEFS.HOME),        // 城镇大厅
			new Building_Temple(vec2(17, 22))        // 神庙
		);

		// 建造初始房屋
		buildHouse(DEFS.HOME.subtract(vec2(3, 1))).build(10);

		// 创建初始玩家单位
		GLOBAL.units.push(new PlayerUnit(vec2(14, 12)));

		// 创建船只
		GLOBAL.boat = new EngineObject(vec2(33), vec2(3), tile(vec2(48, 132), 24));

		// 注释：测试敌人代码
		/*let enemy = new Unit_Enemy(vec2(16, 10), 1, tile(6));
		enemy.destination = GLOBAL.buildings[0].pos;
		GLOBAL.enemies.push(enemy);*/
	}

	// 获取指定位置的地图格子类型
	getTileAt(pos) {
		// 处理越界情况
		if (pos.x < 0 || pos.y < 0) {
			return 1;  // 返回阻挡值
		}

		// 返回地图网格中的值
		return GLOBAL.mapGrid[Math.round(pos.y)][Math.round(pos.x)];
	}
}
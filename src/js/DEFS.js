/**
 * DEFS.js - 静态定义变量
 * 包含游戏中的常量定义，如村庄中心位置、游戏状态、战士数据等
 */

const DEFS = {
	// 村庄中心位置
	HOME: vec2(15),

	// 游戏状态枚举
	STATES: {
		// 空闲状态: 0
		GAME_LOST: 1,        // 游戏失败
		GAME_WON: 2,         // 游戏胜利
		TOWNHALL_MENU: 3,    // 城镇大厅菜单
		TRAIN_MENU: 4,       // 训练菜单
		BUILD_MENU: 5,       // 建筑菜单
		BUILD_BARRACKS: 6,   // 建造兵营
		BUILD_HOUSE: 7,      // 建造房屋
		BUILD_FARM: 8,       // 建造农场
		BUILD_WALL: 9,       // 建造墙壁
		BUILD_MAGICTOWER: 10,    // 建造魔法塔
		BUILD_CANNONTOWER: 11,   // 建造大炮塔
		BUILD_WATCHTOWER: 12,    // 建造瞭望塔
		BUILD_SHELTER: 13,       // 建造庇护所
		BUILD_UPGRADEDHOUSE: 14  // 建造升级房屋
	},

	// 战士数据数组，每个战士包含入侵信息
	WARRIORS: [
		{
			number: 'FIRST',           // 第几个战士
			name: 'HALTAF THE YOUNG', // 战士名字
			heroTile: 102,            // 英雄贴图索引
			from: 'NORTHEAST',        // 来自方向
			enemies: [32, 32]         // 敌人生成位置坐标
		},
		{
			number: 'SECOND',
			name: 'HYGLAK THE COMBATIVE',
			from: 'EAST',
			enemies: [32, 18, 30, 17]  // 多个敌人位置
		},
		{
			number: 'THIRD',
			name: 'HALGA THE WISE',
			heroTile: 118,
			from: 'SOUTHEAST',
			enemies: [32, 3, 30, 4, 32, 4]
		},
		{
			number: 'FOURTH',
			name: 'HELFDANE THE FAT',
			heroTile: 110,
			from: 'SOUTH',
			enemies: [18, 3, 17, 4, 19, 4]
		},
		{
			number: 'FIFTH',
			name: 'EDGTHO THE SILENT',
			heroTile: 102,
			from: 'SOUTHWEST',
			enemies: [3, 3, 4, 4, 5, 4, 6, 6]
		},
		{
			number: 'SIXTH',
			name: 'RAGNAR THE GRIM',
			heroTile: 94,
			from: 'WEST',
			enemies: [3, 18, 4, 19, 5, 20, 6, 21]
		},
		{
			number: 'SEVENTH',
			name: 'RETHEL THE ARCHER',
			from: 'NORTHWEST',
			enemies: [3, 32, 4, 30, 5, 31, 6, 30]
		},
		{
			number: 'EIGTH',
			name: 'HERGER THE JOYOUS',
			from: 'NORTH',
			enemies: [18, 32, 19, 30, 18, 31, 19, 31]
		},
		{
			number: 'NINTH',
			name: 'WEATH THE MUSICAL',
			from: 'NORTHEAST',
			enemies: [32, 32, 30, 30, 32, 30, 31, 31, 32, 31]
		},
		{
			number: 'TENTH',
			name: 'SKELD THE WARY',
			from: 'EAST',
			enemies: [32, 18, 30, 17, 32, 17, 32, 19, 30, 18]
		},
		{
			number: 'ELEVENTH',
			name: 'RONETH THE QUICK',
			from: 'SOUTHEAST',
			enemies: [32, 3, 30, 4, 32, 4, 31, 4, 31, 3]
		},
		{
			number: 'TWELFTH',
			name: 'EBEN FADLUN',
			heroTile: 108,
			from: 'SOUTH',
			enemies: [18, 3, 17, 4, 19, 4, 18, 4, 17, 5]
		},
		{
			number: 'THIRTEENTH',
			name: 'BEOWULF THE KING',
			heroTile: 116,
			from: 'SOUTHWEST',
			enemies: [3, 3, 4, 4, 5, 4, 4, 19, 5, 20, 6, 21, 17, 4, 19, 4, 18, 4, 17, 5]  // 最终 Boss，有很多敌人
		},
	]
};


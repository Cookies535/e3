class Building_UpgradedHouse extends Building {

	constructor(pos) {

		super(pos, vec2(1.2), tile(vec2(50, 96), vec2(14)));  // 升级房屋贴图

		this.hitPoints = 8;
		this.maxHitPoints = 8;

		// 升级房屋属性
		this.popSupport = 4;       // 支持4人口（双倍）
		this.foodBonus = 1;        // 提供食物加成
		this.smokePos = this.pos.add(vec2(.4, .6));  // 更大的烟雾位置

		GLOBAL.mapGrid[pos.y][pos.x] = this;

		// 消耗更多资源
		GLOBAL.wood -= 10;
		GLOBAL.stone -= 6;

	}

	handleClick(selectedUnits) {
		if (super.handleClick(selectedUnits)) {
			return;
		}

		if (!selectedUnits.length) {
			GLOBAL.showMessage('UPGRADED HOUSE\nSUPPORTS 4 PEOPLE');
		}

		return true;
	}
}
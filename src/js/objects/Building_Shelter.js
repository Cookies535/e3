class Building_Shelter extends Building {

	constructor(pos) {

		super(pos, vec2(1.8), tile(vec2(96, 96), vec2(20)));  // 使用像素艺术贴图

		this.hitPoints = 15;
		this.maxHitPoints = 15;

		// 庇护所属性
		this.capacity = 6;         // 容纳人数
		this.occupants = [];       // 当前居住者
		this.protection = true;    // 提供保护

		GLOBAL.mapGrid[pos.y][pos.x] = this;

		// 消耗资源
		GLOBAL.wood -= 8;
		GLOBAL.stone -= 6;

	}

	handleClick(selectedUnits) {
		if (super.handleClick(selectedUnits)) {
			return;
		}

		for (let u = 0; u < selectedUnits.length; u++) {
			if (this.occupants.length < this.capacity) {
				selectedUnits[u].takeOrder('shelter', this);
				selectedUnits[u].intentionTarget = this;
				this.occupants.push(selectedUnits[u]);
			}
		}

		if (!selectedUnits.length) {
			GLOBAL.showMessage('SHELTER\nCAPACITY: ' + this.occupants.length + '/' + this.capacity);
		}

		return true;
	}

	update() {
		// 检查庇护所中的单位是否安全
		for (let i = this.occupants.length - 1; i >= 0; i--) {
			const unit = this.occupants[i];

			// 如果单位不再以这个建筑为庇护所，从列表中移除
			if (unit.shelter !== this) {
				this.occupants.splice(i, 1);
			}
		}
	}

	destroy() {
		// 释放所有居住者
		for (let i = 0; i < this.occupants.length; i++) {
			const unit = this.occupants[i];
			unit.shelter = undefined;
		}
		this.occupants = [];

		super.destroy();
	}
}
class Building_Watchtower extends Building {

	constructor(pos) {

		super(pos, vec2(1.2), tile(vec2(72, 96), vec2(16)));  // 使用像素艺术贴图

		this.hitPoints = 6;
		this.maxHitPoints = 6;

		// 瞭望塔属性
		this.visionRange = 15;     // 扩大视野范围
		this.alertRange = 20;      // 警告范围

		GLOBAL.mapGrid[pos.y][pos.x] = this;

		// 消耗资源
		GLOBAL.wood -= 6;
		GLOBAL.stone -= 3;

	}

	update() {
		// 检查是否有敌人进入警告范围
		for (let i = 0; i < GLOBAL.enemies.length; i++) {
			const enemy = GLOBAL.enemies[i];
			const distance = this.pos.distance(enemy.pos);

			if (distance <= this.alertRange && distance > this.visionRange) {
				// 敌人进入警告范围但不在视野内，显示警告
				if (!this.alerted) {
					GLOBAL.speak('Enemies spotted from watchtower!', 1, 1, 1);
					this.alerted = true;
				}
			} else if (distance > this.alertRange) {
				this.alerted = false;
			}
		}
	}

	handleClick(selectedUnits) {
		if (super.handleClick(selectedUnits)) {
			return;
		}

		if (!selectedUnits.length) {
			GLOBAL.showMessage('WATCHTOWER\nEXTENDED VISION');
		}

		return true;
	}
}
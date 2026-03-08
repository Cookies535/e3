class Building_MagicTower extends Building {

	constructor(pos) {

		super(pos, vec2(1.5), tile(vec2(24, 96), vec2(18)));  // 使用像素艺术贴图

		this.hitPoints = 8;
		this.maxHitPoints = 8;

		// 魔法塔属性
		this.attackRange = 8;      // 攻击范围
		this.attackDamage = 2;     // 攻击伤害
		this.attackCooldown = 60;  // 攻击冷却（帧）
		this.lastAttackTime = 0;   // 上次攻击时间

		GLOBAL.mapGrid[pos.y][pos.x] = this;

		// 消耗资源
		GLOBAL.wood -= 4;
		GLOBAL.stone -= 6;
		GLOBAL.mana -= 3;

	}

	update() {
		// 寻找范围内敌人并攻击
		if (frame - this.lastAttackTime > this.attackCooldown) {
			for (let i = 0; i < GLOBAL.enemies.length; i++) {
				const enemy = GLOBAL.enemies[i];
				const distance = this.pos.distance(enemy.pos);

				if (distance <= this.attackRange) {
					// 攻击敌人
					enemy.takeDamage(this.attackDamage);

					// 创建魔法效果
					GLOBAL.vfxMan.add(10, enemy.pos, 0.5);

					this.lastAttackTime = frame;
					break;  // 每次只攻击一个敌人
				}
			}
		}
	}

	handleClick(selectedUnits) {
		if (super.handleClick(selectedUnits)) {
			return;
		}

		if (!selectedUnits.length) {
			GLOBAL.showMessage('MAGIC TOWER\nATTACKS ENEMIES');
		}

		return true;
	}
}
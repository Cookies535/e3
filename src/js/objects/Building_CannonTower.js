class Building_CannonTower extends Building {

	constructor(pos) {

		super(pos, vec2(1.5), tile(vec2(48, 96), vec2(18)));  // 使用像素艺术贴图

		this.hitPoints = 12;
		this.maxHitPoints = 12;

		// 大炮塔属性
		this.attackRange = 12;     // 更远的攻击范围
		this.attackDamage = 4;     // 更高伤害
		this.attackCooldown = 120; // 较长冷却时间
		this.lastAttackTime = 0;   // 上次攻击时间

		GLOBAL.mapGrid[pos.y][pos.x] = this;

		// 消耗资源
		GLOBAL.wood -= 8;
		GLOBAL.stone -= 8;
		GLOBAL.mana -= 2;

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

					// 创建爆炸效果
					GLOBAL.vfxMan.add(20, enemy.pos, 0.8);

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
			GLOBAL.showMessage('CANNON TOWER\nHEAVY ARTILLERY');
		}

		return true;
	}
}
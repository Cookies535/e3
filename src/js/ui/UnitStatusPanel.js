// UnitStatusPanel.js - 单位状态面板
// 显示选中单位的详细信息

class UnitStatusPanel {

	constructor() {
		this.visible = false;
		this.unit = null;
		this.panelWidth = 200;
		this.panelHeight = 150;
		this.panelX = innerWidth - this.panelWidth - 10;
		this.panelY = 10;
	}

	show(unit) {
		this.unit = unit;
		this.visible = true;
	}

	hide() {
		this.visible = false;
		this.unit = null;
	}

	update() {
		// 检查是否点击面板外部来关闭
		if (mouseWasPressed(0) && this.visible) {
			const mouseX = mousePos.x;
			const mouseY = mousePos.y;

			// 如果点击在面板外部，隐藏面板
			if (mouseX < this.panelX || mouseX > this.panelX + this.panelWidth ||
				mouseY < this.panelY || mouseY > this.panelY + this.panelHeight) {
				this.hide();
			}
		}
	}

	render() {
		if (!this.visible || !this.unit) return;

		// 绘制半透明背景
		drawRect(vec2(this.panelX + this.panelWidth/2, this.panelY + this.panelHeight/2),
				 vec2(this.panelWidth, this.panelHeight),
				 new Color(0, 0, 0, 0.8));

		// 绘制边框
		drawRect(vec2(this.panelX + this.panelWidth/2, this.panelY + this.panelHeight/2),
				 vec2(this.panelWidth, this.panelHeight),
				 new Color(1, 1, 1, 0.5), 0, false);

		let yOffset = 20;

		// 单位类型
		const unitType = this.unit instanceof PlayerUnit ? 'Worker' :
						this.unit.weapon ? 'Soldier' : 'Enemy';
		GLOBAL.uiFont.drawText(
			`Unit: ${unitType}`,
			screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
			0.06, false
		);
		yOffset += 15;

		// 生命值
		const healthPercent = this.unit.hitPoints / this.unit.maxHitPoints;
		const healthColor = healthPercent > 0.6 ? new Color(0, 1, 0) :
						   healthPercent > 0.3 ? new Color(1, 1, 0) : new Color(1, 0, 0);

		GLOBAL.uiFont.drawText(
			`Health: ${this.unit.hitPoints}/${this.unit.maxHitPoints}`,
			screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
			0.05, false, healthColor
		);
		yOffset += 12;

		// 如果是玩家单位，显示资源
		if (this.unit instanceof PlayerUnit) {
			GLOBAL.uiFont.drawText(
				`Wood: ${this.unit.wood} Stone: ${this.unit.stone}`,
				screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
				0.05, false
			);
			yOffset += 12;

			GLOBAL.uiFont.drawText(
				`Food: ${this.unit.food}`,
				screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
				0.05, false
			);
			yOffset += 12;
		}

		// 当前任务
		let currentTask = 'Idle';
		if (this.unit.intention) {
			currentTask = this.unit.intention;
			if (this.unit.intentionTarget) {
				if (this.unit.intention === 'build') {
					currentTask = 'Building';
				} else if (this.unit.intention === 'move') {
					currentTask = 'Moving';
				} else if (this.unit.intention === 'gather') {
					currentTask = 'Gathering';
				}
			}
		} else if (this.unit.shelter) {
			currentTask = 'Sheltered';
		}

		GLOBAL.uiFont.drawText(
			`Task: ${currentTask}`,
			screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
			0.05, false
		);
		yOffset += 12;

		// 位置
		GLOBAL.uiFont.drawText(
			`Position: (${Math.round(this.unit.pos.x)}, ${Math.round(this.unit.pos.y)})`,
			screenToWorld(vec2(this.panelX + 10, this.panelY + yOffset)),
			0.05, false
		);
	}
}
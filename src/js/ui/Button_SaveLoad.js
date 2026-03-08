class Button_SaveGame extends Button {

	constructor(x, y, onClick) {
		super(x, y, tile(vec2(120, 96), vec2(16)), onClick);  // 使用保存图标贴图
	}

	isOver(x, y) {
		const isOver = x > this.pos.x - 1 && x < this.pos.x + 1 && y > this.pos.y - 1 && y < this.pos.y + 1;

		if (isOver) {
			GLOBAL.showMessage('SAVE GAME');
			this.clicked();
		}

		return isOver;
	}
}

class Button_LoadGame extends Button {

	constructor(x, y, onClick) {
		super(x, y, tile(vec2(136, 96), vec2(16)), onClick);  // 使用加载图标贴图
	}

	isOver(x, y) {
		const isOver = x > this.pos.x - 1 && x < this.pos.x + 1 && y > this.pos.y - 1 && y < this.pos.y + 1;

		if (isOver) {
			GLOBAL.showMessage('LOAD GAME');
			this.clicked();
		}

		return isOver;
	}
}
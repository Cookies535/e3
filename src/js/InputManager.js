
// InputManager.js - 输入管理器
// 处理鼠标点击、选择单位、UI 交互等输入逻辑

GLOBAL.inputMan = {
	// 更新函数，每帧调用处理输入
	update() {
		// 鼠标滚轮缩放地图
		if (mouseWheel) {
			// 根据滚轮方向调整缩放
			const zoomSpeed = 0.1;
			const newScale = cameraScale * (1 + mouseWheel * zoomSpeed);
			// 限制缩放范围
			cameraScale = clamp(newScale, 20, 100);
		}

		// 右键点击：取消所有选择，移动相机到鼠标位置
		if (mouseWasPressed(2)) {
			GLOBAL.state = 0;  // 重置游戏状态
			// 取消所有单位选择
			GLOBAL.units.forEach((unit) => {
				unit.selected = false;
			});
			// 设置相机目标位置
			GLOBAL.desiredCameraPos = mousePos.copy();
			clearInput();
		}

		// 左键点击处理
		if (mouseWasPressed(0)) {
			clearInput();
			screenClicked = true;

			// 播放背景音乐（如果未播放）
			if (!GLOBAL.musicPlaying || !GLOBAL.music.source) {
				GLOBAL.music.playMusic(.6, true);
				GLOBAL.musicPlaying = GLOBAL.music;
			}

			// 检查 UI 元素是否被点击
			// 小地图
			if (GLOBAL.miniMap.isOver(mousePos.x, mousePos.y)) {
				return;
			}

			// 训练菜单
			for (let i = 0; GLOBAL.state == DEFS.STATES.TRAIN_MENU && i < GLOBAL.trainMenu.length; i++) {
				if (GLOBAL.trainMenu[i].isOver(mousePos.x, mousePos.y)) {
					return;
				}
			}

			// 建筑菜单
			for (let i = 0; GLOBAL.state == DEFS.STATES.BUILD_MENU && i < GLOBAL.buildMenu.length; i++) {
				if (GLOBAL.buildMenu[i].isOver(mousePos.x, mousePos.y)) {
					return;
				}
			}

			// 城镇大厅菜单
			for (let i = 0; GLOBAL.state == DEFS.STATES.TOWNHALL_MENU && i < GLOBAL.townHallMenu.length; i++) {
				if (GLOBAL.townHallMenu[i].isOver(mousePos.x, mousePos.y)) {
					return;
				}
			}

			// 法术菜单
			for (let i = 0; i < GLOBAL.spellMenu.length; i++) {
				if (GLOBAL.spellMenu[i].isOver(mousePos.x, mousePos.y)) {
					return;
				}
			}

			// 处理单位选择
			const wereSelected = [];  // 之前选中的单位
			let unitClicked = false;  // 是否点击了单位
			let clickedUnit = null;   // 被点击的单位

			for (let i = 0; i < GLOBAL.units.length; i++) {
				const unit = GLOBAL.units[i];
				// 记录之前选中的单位
				unit.selected && wereSelected.push(unit);

				if (!unitClicked) {
					// 检查是否点击了这个单位
					unitClicked = unit.isOver(mousePos.x, mousePos.y);

					if (unitClicked) {
						clickedUnit = unit;

						if (!unit.selected) {
							// 选择新单位
							unit.selected = true;

							if (unit.weapon) {
								// 士兵：无特殊状态
								GLOBAL.state = 0;
							} else if (unit.shelter && unit.shelter instanceof Building_Barracks) {
								// 兵营中的工人：显示训练菜单
								GLOBAL.state = DEFS.STATES.TRAIN_MENU;
							} else {
								// 普通工人：显示建筑菜单
								GLOBAL.state = DEFS.STATES.BUILD_MENU;
							}
						}
					}
				}
			}

			// 如果点击了单位，显示状态面板并取消之前所有选择
			if (unitClicked && clickedUnit) {
				// 显示单位状态面板
				GLOBAL.unitStatusPanel.show(clickedUnit);

				// 如果是新选择的单位，取消其他选择
				if (!wereSelected.includes(clickedUnit)) {
					wereSelected.forEach((unit) => { unit.selected = false; });
				}
				return;
			}

			// 获取点击的地图格子
			let x = max(0, min(35, Math.round(mousePos.x)));
			let y = max(0, min(35, Math.round(mousePos.y)));
			const tile = GLOBAL.mapGrid[y][x];

			if (tile) {
				// 如果格子有交互逻辑，执行点击处理
				tile.handleClick && tile.handleClick(wereSelected);
				return;
			}

			// 如果没有选中单位，开始框选
			if (!wereSelected.length) {
				GLOBAL.startSelect = mousePos;
			}

			// 对选中的单位下达移动命令
			wereSelected.forEach((unit) => {
				unit.takeOrder('move', { pos: mousePos });
				unit.selected = true;
				unit.intention = undefined;
			});
		}

		// 框选逻辑
		if (GLOBAL.startSelect) {
			if (mouseWasReleased(0)) {
				// 执行框选
				GLOBAL.units.forEach((unit) => {
					// 检查单位是否在框选范围内
					unit.selected =
						unit.pos.x > min(GLOBAL.startSelect.x, mousePos.x)
						&& unit.pos.y > min(GLOBAL.startSelect.y, mousePos.y)
						&& unit.pos.x < max(GLOBAL.startSelect.x, mousePos.x)
						&& unit.pos.y < max(GLOBAL.startSelect.y, mousePos.y);
				});

				// 结束框选模式
				delete GLOBAL.startSelect;
			} else {
				// 绘制框选框
				const size = mousePos.subtract(GLOBAL.startSelect);
				drawRect(
					mousePos.subtract(size.multiply(vec2(.5))),
					size,
					new Color(1, 1, 1, .2)  // 半透明白色
				);
			}
		}
	}
};
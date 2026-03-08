
// VfxManager.js - 视觉效果管理器
// 管理游戏中的各种粒子效果、箭矢动画等视觉特效

GLOBAL.vfxMan = {
	// 各种粒子效果数组
	arrows: [],        // 箭矢
	bloodDrops: [],    // 血滴
	gasPlumes: [],     // 气体
	sparks: [],        // 火花
	heartPlusses: [],  // 心形加号（治疗）
	manaBalls: [],     // 魔法球
	smoke: [],         // 烟雾

	// 显示箭矢从起点到目标的动画
	showArrow(origin, target) {
		// 创建箭矢对象
		const arrow = new EngineObject(
			origin,  // 起始位置
			1,       // 大小
			tile(9), // 贴图
			target.pos.subtract(origin).angle()  // 朝向目标的角度
		);

		// 添加到箭矢数组
		GLOBAL.vfxMan.arrows.push({
			object: arrow,
			origin: origin,
			target: target
		});
	},

	// 更新箭矢动画
	update() {
		for (let i = 0; i < GLOBAL.vfxMan.arrows.length; i++) {
			const arrow = GLOBAL.vfxMan.arrows[i];

			// 计算移动向量
			const vec = arrow.target.pos.subtract(arrow.origin);

			// 移动箭矢
			arrow.object.pos = arrow.object.pos.add(vec.clampLength(.1));

			// 检查是否到达目标
			if (arrow.object.pos.subtract(arrow.target.pos).length() < .1) {
				// 造成伤害
				arrow.target.takeDamage(1);
				// 播放音效
				zzfx(...[,.03,405,,,0,3,.1,8,,,,,.1,27,.4,.04,.44,.01]);
				// 销毁箭矢
				arrow.object.destroy();
				GLOBAL.vfxMan.arrows.splice(GLOBAL.vfxMan.arrows.indexOf(arrow), 1);
			}
		}
	},

	// 渲染所有粒子效果
	render() {
		// 血滴效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.bloodDrops, function (drop) {
			drawRect(drop.pos, vec2(1 / 12), new Color(.7, .2, .2));  // 红色小方块
			// 重力效果
			drop.dy -= .002;
		});

		// 气体效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.gasPlumes, function (drop) {
			drawRect(drop.pos, vec2(3 / 12), new Color(.4, .7, .2, .4));  // 绿色半透明
			drop.pos.y -= drop.dy / 2;
		});

		// 治疗心形效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.heartPlusses, function (drop) {
			// 绘制十字形状
			drawRect(drop.pos, vec2(3 / 12, 1 / 12), new Color(.4, .7, .2));
			drawRect(drop.pos, vec2(1 / 12, 3 / 12), new Color(.4, .7, .2));
		});

		// 火花效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.sparks, function (drop) {
			drawRect(drop.pos, vec2(1 / 12), new Color(1, .9, .2));  // 金黄色
		});

		// 魔法球效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.manaBalls, function (drop) {
			drawRect(drop.pos, vec2(2 / 12), new Color(.4, .6, 1));  // 蓝色
		});

		// 烟雾效果
		GLOBAL.vfxMan.updateParticles(GLOBAL.vfxMan.smoke, function (drop) {
			// 随时间淡出
			drawRect(drop.pos, vec2(2 / 12), new Color(.6, .7, .7, 1 - drop.lifetime / 40));
			drop.pos.x -= drop.dx / 2;
			drop.pos.y -= 3 * drop.dy / 4;
		});
	},

	// 更新粒子系统
	updateParticles(array, funcDraw) {
		for (let i = 0; i < array.length; i++) {
			const drop = array[i];
			// 更新位置
			drop.pos.x += drop.dx;
			drop.pos.y += drop.dy;
			// 调用绘制函数
			funcDraw(drop);
			// 增加生命周期
			drop.lifetime++;
			// 生命周期结束移除
			if (drop.lifetime > 40) {
				array.splice(i, 1);
				i--;
			}
		}
	},

	// 添加粒子效果
	addParticles(pos, array, max = 5) {
		// 随机数量的粒子
		const drops = randInt(1, max);

		for (let i = 0; i < drops; i++) {
			const angle = rand() * PI;  // 随机角度
			array.push({
				pos: pos.copy(),  // 位置
				dx: .01 * Math.cos(angle),  // X方向速度
				dy: .05 * Math.sin(angle),  // Y方向速度
				lifetime: 0,  // 生命周期
			});
		}
	}
};
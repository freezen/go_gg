# 拍苍蝇小游戏 (Fly Swatter Game)

## 项目简介
这是一个基于 Cocos Creator 3.x 开发的单机小游戏，目标是保护蛋糕不被苍蝇吃掉。功能&游戏玩法如下：
1. 游戏界面分为顶部状态条，中间中心区域，和底部功能按钮；
2. 游戏界面风格为像素风格，背景：是一个像素风花园，类似口袋妖怪金银版本游戏里的布景风格，有树木、小房子、石子路、花草等；
2. 蛋糕：是一个3层白色奶油蛋糕，上面有草莓等水果
3. 主要游戏玩法：中间有一个大蛋糕，蛋糕周围会飞入若干苍蝇落在蛋糕上吃蛋糕，落在蛋糕上才能吃，苍蝇飞行速度中等，飞行过程随机，但是大方向会向蛋糕靠近；玩家手触摸屏幕会触发拍击，拍到苍蝇，苍蝇就死了；1. ，类似GBA的宠物小精灵火红版本的UI样式，布景、苍蝇、蛋糕等的贴图直接改成代码实现的像素
4. 有1、2、3，3个关卡，第一关是普通关卡只有普通小苍蝇；第二关是有一种隐形苍蝇，能看到几乎透明的小苍蝇但是点不了，等快接近蛋糕时才显行，才能点中；第三关再加一种分裂大苍蝇，这种苍蝇点中后，会分成3-5个小苍蝇，飞得更快；
5. 顶部状态条有3个值：蛋糕剩余比例，拍死苍蝇的数量，还有本关卡倒计时结束时间；
6. 底部功能按钮有2个：暂停和退出；
7. 苍蝇飞有音效声，拍死苍蝇也有音效；
8. 每关倒计时1min，倒计时结束，如果蛋糕还有剩余则获胜；在倒计时结束前，蛋糕被苍蝇吃完就输了；

## 胜利失败条件
1.  **胜利条件**：坚持 60 秒，且蛋糕未被吃完。
2.  **失败条件**：蛋糕在 60 秒内被吃完。

## 开发设置步骤

由于这是一个空项目，你需要手动在 Cocos Creator 编辑器中设置场景。请按照以下步骤操作：

### 1. 资源准备
- 所有的脚本已在 `assets/Script` 目录下创建：
    - `GameMain.ts`: 游戏主逻辑。
    - `Fly.ts`: 苍蝇的行为逻辑。
    - `Cake.ts`: 蛋糕的生命值逻辑。
- 图片和音效资源已在 `assets/Texture` 和 `assets/Audio` 目录下。

### 2. 场景搭建
1.  打开 Cocos Creator，双击打开 `assets/Scene/Game.scene`。
2.  **创建 UI 节点**：
    - 在 `Canvas` 下创建一个空节点命名为 `GameRoot`。
    - 在 `GameRoot` 下创建一个 `Sprite` 节点命名为 `Background`，设置背景图片。
    - 在 `GameRoot` 下创建一个 `Sprite` 节点命名为 `Cake`，设置蛋糕图片。
    - 在 `GameRoot` 下创建一个空节点命名为 `FlyLayer`，用于存放生成的苍蝇。
    - 在 `Canvas` 下创建一个 `UI` 节点（包含 Widget 组件适配全屏）。
        - **顶部状态条**：
            - `ProgressBar`：命名为 `HealthBar`，用于显示蛋糕血量。
            - `Label`：命名为 `ScoreLabel`，显示分数。
            - `Label`：命名为 `TimerLabel`，显示倒计时。
        - **底部按钮**：
            - `Button`：命名为 `PauseBtn`。
            - `Button`：命名为 `ExitBtn`。
        - **游戏结束面板**：
            - 创建一个 Panel（带背景 Sprite），命名为 `GameOverNode`。
            - 在其中添加一个 `Label` 命名为 `GameOverLabel`。
            - 默认将 `GameOverNode` 的 `active` 设为 `false`。

### 3. 绑定脚本
1.  **Cake 脚本**：
    - 选中 `Cake` 节点，添加组件 -> 用户脚本 -> `Cake`。
    - 将 `HealthBar` (ProgressBar) 拖到 `Cake` 组件的 `Health Bar` 属性。
    - 将 `HealthLabel` (Label, 可选) 拖到 `Cake` 组件的 `Health Label` 属性。
2.  **GameMain 脚本**：
    - 选中 `Canvas` 节点，添加组件 -> 用户脚本 -> `GameMain`。
    - 将 `Cake` 节点拖到 `Cake Node` 属性。
    - 将 `FlyLayer` 节点拖到 `Fly Layer` 属性。
    - 将 `ScoreLabel` 拖到 `Score Label` 属性。
    - 将 `TimerLabel` 拖到 `Timer Label` 属性。
    - 将 `GameOverNode` 拖到 `Game Over Node` 属性。
    - 将 `GameOverLabel` 拖到 `Game Over Label` 属性。
    - 将 `PauseBtn` 节点拖到 `Pause Node` 属性（注意：脚本中是用 Node 控制显示隐藏，或者你可以修改脚本控制 Button）。
    - **制作苍蝇预制体**：
        - 在场景中创建一个 `Sprite` 节点，命名为 `Fly`，设置苍蝇图片。
        - 添加组件 -> 用户脚本 -> `Fly`。
        - 将 `fly.mp3` 拖到 `Fly` 组件的 `Fly Sound` (AudioSource)。
        - 将 `hit.mp3` 拖到 `Fly` 组件的 `Hit Sound` (AudioSource)。
        - 将 `Fly` 节点拖到 `assets` 目录，生成 `Fly.prefab`。
        - 从场景中删除 `Fly` 节点。
    - 将 `Fly.prefab` 拖到 `GameMain` 组件的 `Fly Prefab` 属性。

### 4. 绑定按钮事件
1.  选中 `PauseBtn`，在 Button 组件的 Click Events 中添加一个事件，Target 选 `Canvas`，Component 选 `GameMain`，Handler 选 `onPauseBtnClick`。
2.  选中 `ExitBtn`，同上，Handler 选 `onExitBtnClick`。

### 5. 运行
点击编辑器上方的播放按钮即可预览游戏。

## 发布
- 在构建发布面板中选择 **微信小游戏** 或 **抖音小游戏**。
- 填写 AppID。
- 点击构建。

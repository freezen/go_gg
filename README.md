# 拍苍蝇小游戏 (Fly Swatter Game)

## 项目简介
这是一个基于 Cocos Creator 3.x 开发的单机小游戏，目标是保护蛋糕不被苍蝇吃掉。

## 游戏玩法
1.  **保护蛋糕**：屏幕中间有一个大蛋糕，苍蝇会从四周飞来。
2.  **拍死苍蝇**：点击屏幕上的苍蝇将其拍死。
3.  **胜利条件**：坚持 60 秒，且蛋糕未被吃完。
4.  **失败条件**：蛋糕在 60 秒内被吃完。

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

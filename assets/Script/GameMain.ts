
import {
    _decorator,
    Component,
    Node,
    Prefab,
    instantiate,
    Label,
    director,
    Vec3,
    v3,
    UITransform,
    Graphics,
    view,
    Sprite,
    Color,
    Camera,
} from 'cc';
import { Cake } from './Cake';
import { Fly, FlyKind } from './Fly';
import { LevelState } from './LevelState';
import { drawTableBackdrop } from './PixelDraw';
const { ccclass, property } = _decorator;

@ccclass('GameMain')
export class GameMain extends Component {
    @property(Node)
    cakeNode: Node = null!;

    @property(Prefab)
    flyPrefab: Prefab = null!;

    @property(Node)
    flyLayer: Node = null!;

    @property(Label)
    scoreLabel: Label = null!;

    @property(Label)
    timerLabel: Label = null!;

    @property(Node)
    gameOverNode: Node = null!;

    @property(Label)
    gameOverLabel: Label = null!;

    @property(Node)
    pauseNode: Node = null!;

    @property
    gameDuration: number = 60;

    @property
    spawnInterval: number = 2;

    private _timer = 0;
    private _spawnTimer = 0;
    private _score = 0;
    private _isGameOver = false;
    private _isPaused = false;
    private _cake: Cake | null = null;
    private _pendingAdvance = false;

    start() {
        this._timer = this.gameDuration;
        this._score = 0;
        this._isGameOver = false;
        this._isPaused = false;
        this._pendingAdvance = false;

        this._cake = this.cakeNode.getComponent(Cake);

        this.setupPixelBackground();
        this.styleHudPixel();
        const cam = this.node.getChildByName('Camera')?.getComponent(Camera);
        if (cam) {
            cam.clearColor = new Color(152, 168, 120, 255);
        }

        this.updateUI();
        this.gameOverNode.active = false;
        this.pauseNode.active = false;
    }

    private setupPixelBackground() {
        const root = this.node.getChildByName('GameRoot');
        const bg = root?.getChildByName('Background');
        if (!bg) return;
        const sp = bg.getComponent(Sprite);
        if (sp) {
            sp.enabled = false;
        }
        const g = bg.getComponent(Graphics) || bg.addComponent(Graphics);
        const ut = bg.getComponent(UITransform);
        const vs = view.getVisibleSize();
        const w = Math.max(vs.width, 1280);
        const h = Math.max(vs.height, 720);
        if (ut) {
            ut.setContentSize(w, h);
        }
        drawTableBackdrop(g, w * 0.5, h * 0.5);
    }

    private styleHudPixel() {
        const cream = new Color(248, 232, 184, 255);
        const ink = new Color(48, 56, 32, 255);
        const labels = [this.scoreLabel, this.timerLabel, this.gameOverLabel];
        for (const lb of labels) {
            if (!lb) continue;
            lb.color = cream;
            lb.enableOutline = true;
            lb.outlineColor = ink;
            lb.outlineWidth = 2;
            lb.fontSize = 22;
            lb.lineHeight = 26;
        }
        const cakeLb = this.cakeNode.getComponent(Cake)?.healthLabel;
        if (cakeLb) {
            cakeLb.color = cream;
            cakeLb.enableOutline = true;
            cakeLb.outlineColor = ink;
            cakeLb.outlineWidth = 2;
        }
        this.styleBarPixel();
        this.styleButtonsPixel();
    }

    private styleBarPixel() {
        const ui = this.node.getChildByName('UI');
        if (!ui) return;
        const hb = ui.getChildByName('HealthBar');
        if (!hb) return;
        const bar = hb.getChildByName('Bar');
        const spr = bar?.getComponent(Sprite);
        if (spr) {
            spr.color = new Color(96, 168, 72, 255);
        }
    }

    private styleButtonsPixel() {
        const ui = this.node.getChildByName('UI');
        if (!ui) return;
        for (const name of ['PauseBtn', 'ExitBtn']) {
            const btn = ui.getChildByName(name);
            const spr = btn?.getComponent(Sprite);
            if (spr) {
                spr.color = new Color(216, 208, 160, 255);
            }
            const lab = btn?.getComponentInChildren(Label);
            if (lab) {
                lab.color = new Color(40, 48, 28, 255);
                lab.enableOutline = true;
                lab.outlineColor = new Color(248, 240, 200, 255);
                lab.outlineWidth = 1;
            }
        }
    }

    update(deltaTime: number) {
        if (this._isGameOver || this._isPaused) return;

        this._timer -= deltaTime;
        if (this._timer <= 0) {
            this._timer = 0;
            this.checkWinCondition();
        }

        this._spawnTimer += deltaTime;
        if (this._spawnTimer >= this.spawnInterval) {
            this._spawnTimer = 0;
            this.spawnFly();
        }

        this.updateUI();
    }

    private pickFlyKind(): FlyKind {
        const lv = LevelState.current;
        const r = Math.random();
        if (lv === 1) {
            return FlyKind.Normal;
        }
        if (lv === 2) {
            return r < 0.68 ? FlyKind.Normal : FlyKind.Stealth;
        }
        if (r < 0.48) return FlyKind.Normal;
        if (r < 0.72) return FlyKind.Stealth;
        return FlyKind.SplitMother;
    }

    spawnFly() {
        if (!this.flyPrefab || !this.flyLayer) return;

        const flyNode = instantiate(this.flyPrefab);
        const flyComp = flyNode.getComponent(Fly);
        if (flyComp) {
            flyComp.init(this.cakeNode, this, { kind: this.pickFlyKind() });
        }
        this.flyLayer.addChild(flyNode);

        const side = Math.floor(Math.random() * 4);
        let pos = v3(0, 0, 0);
        const margin = 120;
        const vs = view.getVisibleSize();
        const width = vs.width * 0.5 + margin;
        const height = vs.height * 0.5 + margin;

        switch (side) {
            case 0:
                pos = v3((Math.random() - 0.5) * width * 2, height, 0);
                break;
            case 1:
                pos = v3((Math.random() - 0.5) * width * 2, -height, 0);
                break;
            case 2:
                pos = v3(-width, (Math.random() - 0.5) * height * 2, 0);
                break;
            case 3:
                pos = v3(width, (Math.random() - 0.5) * height * 2, 0);
                break;
        }
        flyNode.position = pos;
    }

    spawnSplitChildren(origin: Vec3, count: number) {
        if (!this.flyPrefab || !this.flyLayer) return;
        for (let i = 0; i < count; i++) {
            const flyNode = instantiate(this.flyPrefab);
            const flyComp = flyNode.getComponent(Fly);
            if (flyComp) {
                flyComp.init(this.cakeNode, this, { kind: FlyKind.SplitChild, skipSpeedJitter: true });
            }
            this.flyLayer.addChild(flyNode);
            const t = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.8;
            const r = 18 + Math.random() * 14;
            flyNode.position = v3(origin.x + Math.cos(t) * r, origin.y + Math.sin(t) * r, 0);
        }
    }

    onFlyKilled() {
        this._score++;
        this.updateUI();
    }

    onCakeEaten(amount: number) {
        if (this._isGameOver) return;

        if (this._cake) {
            this._cake.takeDamage(amount);
            if (this._cake.currentHealth <= 0) {
                this.gameOver(false);
            }
        }
    }

    checkWinCondition() {
        if (this._cake && this._cake.currentHealth > 0) {
            this.gameOver(true);
        } else {
            this.gameOver(false);
        }
    }

    gameOver(win: boolean) {
        this._isGameOver = true;
        this.gameOverNode.active = true;
        if (win && LevelState.current < 3) {
            this.gameOverLabel.string = `关卡${LevelState.current}完成`;
            LevelState.advance();
            this._pendingAdvance = true;
            this.scheduleOnce(() => {
                this.beginNextLevel();
            }, 1.4);
        } else if (win) {
            this.gameOverLabel.string = '通关胜利';
        } else {
            this.gameOverLabel.string = '失败';
        }
        this.flyLayer.destroyAllChildren();
    }

    private beginNextLevel() {
        if (!this._pendingAdvance) return;
        this._pendingAdvance = false;
        this._isGameOver = false;
        this.gameOverNode.active = false;
        this._timer = this.gameDuration;
        this._score = 0;
        this._spawnTimer = 0;
        this._cake?.resetHealth();
    }

    updateUI() {
        if (this.timerLabel) {
            this.timerLabel.string = `L${LevelState.current}/3  ${Math.ceil(this._timer)}s`;
        }
        if (this.scoreLabel) {
            this.scoreLabel.string = `消灭 ${this._score}`;
        }
    }

    onPauseBtnClick() {
        this._isPaused = !this._isPaused;
        this.pauseNode.active = this._isPaused;
        if (this._isPaused) {
            director.pause();
        } else {
            director.resume();
        }
    }

    onExitBtnClick() {
        LevelState.reset();
        director.loadScene(director.getScene()!.name);
    }
}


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
    view,
    Sprite,
    SpriteFrame,
    Color,
    Camera,
    Widget,
    UIOpacity,
    tween,
    Tween,
    ResolutionPolicy,
    resources,
} from 'cc';
import { Cake } from './Cake';
import { Fly, FlyKind } from './Fly';
import { LevelState } from './LevelState';
import { createGardenCanvas, spriteFrameFromCanvas } from './ProceduralTextures';
const { ccclass, property } = _decorator;

const DESIGN_W = 750;
const DESIGN_H = 1334;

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
    gameDuration: number = 30;

    @property
    spawnInterval: number = 2;

    private _timer = 0;
    private _spawnTimer = 0;
    private _score = 0;
    private _isGameOver = false;
    private _isPaused = false;
    private _cake: Cake | null = null;
    private _toastRoot: Node | null = null;
    private _pixelBgVersion = 0;

    private loadSpriteFrame(path: string): Promise<SpriteFrame | null> {
        return new Promise((resolve) => {
            resources.load(path, SpriteFrame, (err, sf) => {
                if (err || !sf) {
                    resolve(null);
                    return;
                }
                resolve(sf);
            });
        });
    }

    private setupSprite(node: Node, sf: SpriteFrame, width: number, height: number, tiled = false) {
        const ut = node.getComponent(UITransform) || node.addComponent(UITransform);
        ut.setContentSize(width, height);
        let sp = node.getComponent(Sprite);
        if (!sp) {
            sp = node.addComponent(Sprite);
        }
        sp.enabled = true;
        sp.spriteFrame = sf;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.type = tiled ? Sprite.Type.TILED : Sprite.Type.SIMPLE;
    }

    private setupCoverBackground(node: Node, sf: SpriteFrame, viewW: number, viewH: number) {
        let sp = node.getComponent(Sprite);
        if (!sp) {
            sp = node.addComponent(Sprite);
        }
        sp.enabled = true;
        sp.spriteFrame = sf;
        sp.sizeMode = Sprite.SizeMode.RAW;
        sp.type = Sprite.Type.SIMPLE;
        const ut = node.getComponent(UITransform) || node.addComponent(UITransform);
        const srcW = Math.max(1, sf.originalSize.width || sf.rect.width);
        const srcH = Math.max(1, sf.originalSize.height || sf.rect.height);
        ut.setContentSize(srcW, srcH);
        const scale = Math.max(viewW / srcW, viewH / srcH);
        node.setScale(scale, scale, 1);
        node.setPosition(0, 0, 0);
    }

    onLoad() {
        view.setDesignResolutionSize(DESIGN_W, DESIGN_H, ResolutionPolicy.FIXED_WIDTH);
        view.on('canvas-resize', this._onCanvasResize, this);
    }

    onDestroy() {
        view.off('canvas-resize', this._onCanvasResize, this);
    }

    private _onCanvasResize = () => {
        this.applyScreenFit();
    };

    private getCurrentSpawnInterval() {
        if (this._timer <= 7) {
            return Math.max(0.1, this.spawnInterval / 1.3);
        }
        return this.spawnInterval;
    }

    start() {
        this._timer = this.gameDuration;
        this._score = 0;
        this._isGameOver = false;
        this._isPaused = false;
        console.log('[GAME_CFG] gameDuration=', this.gameDuration);

        this._cake = this.cakeNode.getComponent(Cake);

        this.styleHudPixel();
        this.applyScreenFit();

        const cam = this.node.getChildByName('Camera')?.getComponent(Camera);
        if (cam) {
            cam.clearColor = new Color(120, 168, 208, 255);
        }

        this.updateUI();
        this.gameOverNode.active = false;
        this.pauseNode.active = false;
    }

    private applyScreenFit() {
        const vs = view.getVisibleSize();
        const cut = this.node.getComponent(UITransform);
        if (cut) {
            cut.setContentSize(vs.width, vs.height);
        }
        const gameRoot = this.node.getChildByName('GameRoot');
        const ui = this.node.getChildByName('UI');
        if (gameRoot && ui) {
            gameRoot.setSiblingIndex(0);
            ui.setSiblingIndex(1);
        }
        this.expandUiRoot();
        this.expandGameRoot();
        this.refreshBackgroundSprite();
        const cam = this.node.getChildByName('Camera')?.getComponent(Camera);
        if (cam) {
            cam.orthoHeight = vs.height * 0.5;
        }
        this.layoutTopHud();
        this.layoutBottomButtons();
        this.syncToastLayout(vs);
    }

    private syncToastLayout(vs: { width: number; height: number }) {
        if (!this._toastRoot?.isValid) return;
        const tw = this._toastRoot.getComponent(Widget);
        if (tw) {
            tw.top = Math.min(260, Math.max(120, vs.height * 0.16));
        }
    }

    private expandUiRoot() {
        const ui = this.node.getChildByName('UI');
        const cu = this.node.getComponent(UITransform);
        const uu = ui?.getComponent(UITransform);
        if (ui && cu && uu) {
            uu.setContentSize(cu.contentSize);
        }
    }

    private expandGameRoot() {
        const root = this.node.getChildByName('GameRoot');
        const cu = this.node.getComponent(UITransform);
        const ru = root?.getComponent(UITransform);
        if (root && cu && ru) {
            ru.setContentSize(cu.contentSize);
        }
        const flyLayer = root?.getChildByName('FlyLayer');
        const fu = flyLayer?.getComponent(UITransform);
        if (flyLayer && cu && fu) {
            fu.setContentSize(cu.contentSize);
        }
    }

    private refreshBackgroundSprite() {
        const root = this.node.getChildByName('GameRoot');
        const bg = root?.getChildByName('Background');
        if (!bg) return;
        bg.setSiblingIndex(0);
        const ut = bg.getComponent(UITransform);
        const vs = view.getVisibleSize();
        const w = vs.width;
        const h = vs.height;
        if (ut) {
            ut.setContentSize(w, h);
        }
        const version = ++this._pixelBgVersion;
        void this.buildPixelBackground(version, root, bg, w, h);
    }

    private async buildPixelBackground(version: number, root: Node, bg: Node, w: number, h: number) {
        const bgSf = await this.loadSpriteFrame('pixel/bg/spriteFrame');
        if (version !== this._pixelBgVersion) return;

        if (!bgSf) {
            const tw = Math.min(512, Math.max(256, Math.floor(w * 0.5)));
            const th = Math.min(900, Math.max(256, Math.floor(h * 0.5)));
            const canvas = createGardenCanvas(tw, th);
            const fallback = spriteFrameFromCanvas(canvas);
            this.setupSprite(bg, fallback, w, h);
            const legacy = root.getChildByName('PixelBackgroundLayer');
            if (legacy?.isValid) {
                legacy.destroy();
            }
            return;
        }
        let layer = root.getChildByName('PixelBackgroundLayer');
        if (layer?.isValid) {
            layer.destroy();
        }
        this.setupCoverBackground(bg, bgSf, w, h);
    }

    private styleHudPixel() {
        const cream = new Color(248, 232, 184, 255);
        const ink = new Color(32, 40, 24, 255);
        const labels = [this.scoreLabel, this.timerLabel, this.gameOverLabel];
        for (const lb of labels) {
            if (!lb) continue;
            lb.color = cream;
            lb.enableOutline = true;
            lb.outlineColor = ink;
            lb.outlineWidth = 2;
            lb.fontSize = 22;
            lb.lineHeight = 26;
            lb.useSystemFont = true;
            lb.fontFamily = 'Courier New';
            lb.isBold = true;
        }
        const cakeLb = this.cakeNode.getComponent(Cake)?.healthLabel;
        if (cakeLb) {
            cakeLb.color = cream;
            cakeLb.enableOutline = true;
            cakeLb.outlineColor = ink;
            cakeLb.outlineWidth = 2;
            cakeLb.fontSize = 22;
            cakeLb.lineHeight = 26;
            cakeLb.useSystemFont = true;
            cakeLb.fontFamily = 'Courier New';
            cakeLb.isBold = true;
        }
        this.styleBarPixel();
        this.styleButtonsPixel();
    }

    private layoutTopHud() {
        const pin = (n: Node, fn: (w: Widget) => void) => {
            let w = n.getComponent(Widget);
            if (!w) {
                w = n.addComponent(Widget);
            }
            w.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;
            w.target = this.node;
            fn(w);
        };

        if (this.scoreLabel?.node) {
            pin(this.scoreLabel.node, (w) => {
                w.isAlignTop = true;
                w.isAlignLeft = true;
                w.isAlignHorizontalCenter = false;
                w.isAlignRight = false;
                w.top = 18;
                w.left = 22;
            });
        }
        if (this.timerLabel?.node) {
            pin(this.timerLabel.node, (w) => {
                w.isAlignTop = true;
                w.isAlignRight = true;
                w.isAlignLeft = false;
                w.top = 18;
                w.right = 22;
            });
        }

        const ui = this.node.getChildByName('UI');
        const hb = ui?.getChildByName('HealthBar');
        const hl = ui?.getChildByName('HealthLabel');
        if (hb) {
            pin(hb, (w) => {
                w.isAlignTop = true;
                w.isAlignHorizontalCenter = true;
                w.isAlignLeft = false;
                w.isAlignRight = false;
                w.top = 52;
            });
        }
        if (hl) {
            pin(hl, (w) => {
                w.isAlignTop = true;
                w.isAlignHorizontalCenter = true;
                w.isAlignLeft = false;
                w.isAlignRight = false;
                w.top = 20;
            });
        }
    }

    private layoutBottomButtons() {
        const ui = this.node.getChildByName('UI');
        if (!ui) return;
        const pin = (name: string, fn: (w: Widget) => void) => {
            const n = ui!.getChildByName(name);
            if (!n) return;
            let w = n.getComponent(Widget);
            if (!w) {
                w = n.addComponent(Widget);
            }
            w.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;
            w.target = this.node;
            fn(w);
        };
        pin('PauseBtn', (w) => {
            w.isAlignBottom = true;
            w.isAlignLeft = true;
            w.bottom = 24;
            w.left = 36;
        });
        pin('ExitBtn', (w) => {
            w.isAlignBottom = true;
            w.isAlignRight = true;
            w.bottom = 24;
            w.right = 36;
        });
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
                lab.useSystemFont = true;
                lab.fontFamily = 'Courier New';
                lab.isBold = true;
            }
        }
    }

    private ensureToastLayer() {
        if (this._toastRoot?.isValid) return;
        const n = new Node('LevelToast');
        this.node.addChild(n);
        const ut = n.addComponent(UITransform);
        ut.setContentSize(520, 80);
        const w = n.addComponent(Widget);
        w.isAlignTop = true;
        w.isAlignHorizontalCenter = true;
        w.top = 200;
        w.alignMode = Widget.AlignMode.ON_WINDOW_RESIZE;
        w.target = this.node;
        const lb = n.addComponent(Label);
        lb.string = '';
        lb.fontSize = 32;
        lb.lineHeight = 36;
        lb.useSystemFont = true;
        lb.fontFamily = 'Courier New';
        lb.isBold = true;
        lb.horizontalAlign = Label.HorizontalAlign.CENTER;
        lb.verticalAlign = Label.VerticalAlign.CENTER;
        lb.color = new Color(248, 240, 200, 255);
        lb.enableOutline = true;
        lb.outlineColor = new Color(24, 32, 20, 255);
        lb.outlineWidth = 4;
        n.addComponent(UIOpacity);
        n.active = false;
        this._toastRoot = n;
    }

    private showLevelToast(text: string) {
        this.ensureToastLayer();
        const n = this._toastRoot!;
        const op = n.getComponent(UIOpacity)!;
        const lb = n.getComponent(Label)!;
        lb.string = text;
        n.active = true;
        op.opacity = 0;
        Tween.stopAllByTarget(op);
        tween(op)
            .to(0.22, { opacity: 255 })
            .delay(1.65)
            .to(0.48, { opacity: 0 })
            .call(() => {
                n.active = false;
            })
            .start();
    }

    update(deltaTime: number) {
        if (this._isGameOver || this._isPaused) return;

        this._timer -= deltaTime;
        if (this._timer <= 0) {
            this._timer = 0;
            this.checkWinCondition();
        }

        this._spawnTimer += deltaTime;
        const currentSpawnInterval = this.getCurrentSpawnInterval();
        while (this._spawnTimer >= currentSpawnInterval) {
            this._spawnTimer -= currentSpawnInterval;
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
        const pickedKind = this.pickFlyKind();
        if (flyComp) {
            flyComp.init(this.cakeNode, this, { kind: pickedKind });
        }
        this.flyLayer.addChild(flyNode);
        flyNode.setSiblingIndex(this.flyLayer.children.length - 1);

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
            const t = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.8;
            const flyNode = instantiate(this.flyPrefab);
            const flyComp = flyNode.getComponent(Fly);
            if (flyComp) {
                flyComp.init(this.cakeNode, this, {
                    kind: FlyKind.SplitChild,
                    skipSpeedJitter: true,
                    burstDirection: v3(Math.cos(t), Math.sin(t), 0),
                });
            }
            this.flyLayer.addChild(flyNode);
            flyNode.setSiblingIndex(this.flyLayer.children.length - 1);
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
        if (!this._cake) return;
        if (this._cake.currentHealth > 0) {
            if (LevelState.current < 3) {
                this.onLevelClearSoft();
            } else {
                this.gameOver(true);
            }
        } else {
            this.gameOver(false);
        }
    }

    private onLevelClearSoft() {
        LevelState.advance();
        this._timer = this.gameDuration;
        this._score = 0;
        this._spawnTimer = 0;
        this._cake?.resetHealth();
        this.flyLayer.destroyAllChildren();
        const msg = LevelState.current === 2 ? '第二关开始' : '第三关开始';
        this.showLevelToast(msg);
    }

    gameOver(win: boolean) {
        this._isGameOver = true;
        this.gameOverNode.active = true;
        if (win) {
            this.gameOverLabel.string = '通关胜利';
        } else {
            this.gameOverLabel.string = '失败';
        }
        this.flyLayer.destroyAllChildren();
    }

    updateUI() {
        if (this.timerLabel) {
            this.timerLabel.string = `${Math.ceil(this._timer)}s`;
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

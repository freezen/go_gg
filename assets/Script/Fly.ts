
import {
    _decorator,
    Component,
    Color,
    Node,
    Vec3,
    AudioSource,
    v3,
    EventTouch,
    AudioClip,
    Graphics,
    Sprite,
    SpriteFrame,
    UITransform,
    UIOpacity,
    resources,
} from 'cc';
import { GameMain } from './GameMain';
import { createFlyCanvas, FlyType, spriteFrameFromCanvas } from './ProceduralTextures';
const { ccclass, property } = _decorator;

export enum FlyKind {
    Normal = 0,
    Stealth = 1,
    SplitMother = 2,
    SplitChild = 3,
}

@ccclass('Fly')
export class Fly extends Component {
    @property
    speed: number = 100;

    @property({ type: AudioClip })
    flyClip: AudioClip = null!;

    @property({ type: AudioClip })
    hitClip: AudioClip = null!;

    private _audioSource: AudioSource = null!;
    private _target: Node | null = null;
    private _gameMain: GameMain | null = null;
    private _isDead = false;
    private _eatTimer = 0;
    private _eatInterval = 1;
    private _kind: FlyKind = FlyKind.Normal;
    private _touchBound = false;
    private _revealDist = 125;
    private _skipSpeedJitter = false;
    private _uiOpacity: UIOpacity | null = null;
    private _visualNode: Node | null = null;
    private _visualSprite: Sprite | null = null;
    private _leftFrame: SpriteFrame | null = null;
    private _rightFrame: SpriteFrame | null = null;
    private _facingLeft = false;
    private _splitBurstTime = 0;
    private _splitBurstDir = v3(1, 0, 0);
    private _splitBurstSpeed = 0;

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

    private async loadFlySprite(basePath: string): Promise<SpriteFrame | null> {
        let sf = await this.loadSpriteFrame(`${basePath}/spriteFrame`);
        if (!sf) {
            sf = await this.loadSpriteFrame(basePath);
        }
        return sf;
    }

    private ensureVisualSprite(): Sprite {
        if (!this._visualNode || !this._visualNode.isValid) {
            this._visualNode = this.node.getChildByName('Visual');
            if (!this._visualNode) {
                this._visualNode = new Node('Visual');
                this.node.addChild(this._visualNode);
            }
            this._visualNode.setPosition(0, 0, 0);
        }
        const vut = this._visualNode.getComponent(UITransform) || this._visualNode.addComponent(UITransform);
        vut.setContentSize(64, 56);
        this._visualSprite = this._visualNode.getComponent(Sprite) || this._visualNode.addComponent(Sprite);
        return this._visualSprite;
    }

    private applySpriteFrame(sf: SpriteFrame) {
        const sp = this.ensureVisualSprite();
        sp.enabled = true;
        sp.spriteFrame = sf;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.type = Sprite.Type.SIMPLE;
        sp.color = new Color(255, 255, 255, 255);
        const g = this.getComponent(Graphics);
        if (g) {
            g.enabled = false;
        }
    }

    private applyFacingSprite(isLeft: boolean) {
        if (this._facingLeft === isLeft) return;
        const sf = isLeft ? this._leftFrame : this._rightFrame;
        if (!sf) return;
        this.applySpriteFrame(sf);
        this._facingLeft = isLeft;
    }

    init(target: Node, gameMain: GameMain, opts?: { kind?: FlyKind; skipSpeedJitter?: boolean; burstDirection?: Vec3 }) {
        this._target = target;
        this._gameMain = gameMain;
        if (opts?.kind !== undefined) {
            this._kind = opts.kind;
        }
        if (opts?.skipSpeedJitter) {
            this._skipSpeedJitter = true;
        }
        if (this._kind === FlyKind.SplitChild) {
            this._splitBurstTime = 3;
            const dir = opts?.burstDirection ? opts.burstDirection.clone() : v3(Math.random() - 0.5, Math.random() - 0.5, 0);
            if (dir.lengthSqr() < 0.0001) {
                dir.set(1, 0, 0);
            }
            this._splitBurstDir = dir.normalize();
        }
    }

    onLoad() {
        const g = this.getComponent(Graphics);
        if (g) {
            g.destroy();
        }
        const ut = this.getComponent(UITransform);
        if (ut) {
            ut.setContentSize(64, 56);
        }
        if (this._kind === FlyKind.SplitMother) {
            this.node.setScale(1.35, 1.35, 1);
        } else if (this._kind === FlyKind.SplitChild) {
            this.node.setScale(0.75, 0.75, 1);
            this.speed *= 1.75;
            this._splitBurstSpeed = this.speed * 1.35;
        }
        this.ensureVisualSprite();
        this.node.angle = 0;
    }

    start() {
        this._audioSource = this.getComponent(AudioSource) || this.addComponent(AudioSource);
        if (!this._skipSpeedJitter) {
            this.speed *= 0.8 + Math.random() * 0.4;
        }
        if (this.flyClip) {
            this._audioSource.clip = this.flyClip;
            this._audioSource.loop = true;
            this._audioSource.play();
        }
        void this.applyVisual();
        this.syncTouch();
    }

    private async applyVisual() {
        let flyType = FlyType.Normal;
        if (this._kind === FlyKind.Stealth) {
            this._uiOpacity = this.node.getComponent(UIOpacity) || this.node.addComponent(UIOpacity);
            this._uiOpacity.opacity = 100;
            flyType = FlyType.StealthHidden;
        } else if (this._kind === FlyKind.SplitMother) {
            flyType = FlyType.SplitMother;
        } else if (this._kind === FlyKind.SplitChild) {
            flyType = FlyType.SplitChild;
        }

        if (typeof document !== 'undefined' && document.createElement) {
            const fallbackCanvas = createFlyCanvas(flyType);
            const fallbackSf = spriteFrameFromCanvas(fallbackCanvas);
            this.applySpriteFrame(fallbackSf);
        }

        const isBig = this._kind === FlyKind.SplitMother;
        const leftPath = isBig ? 'pixel/big_fly_left' : 'pixel/mini_fly_left';
        const rightPath = isBig ? 'pixel/big_fly_right' : 'pixel/mini_fly_right';
        this._leftFrame = await this.loadFlySprite(leftPath);
        this._rightFrame = await this.loadFlySprite(rightPath);
        if (this._rightFrame) {
            this.applySpriteFrame(this._rightFrame);
            this._facingLeft = false;
        } else if (this._leftFrame) {
            this.applySpriteFrame(this._leftFrame);
            this._facingLeft = true;
        }
    }

    private syncTouch() {
        if (this._touchBound) {
            this.node.off(Node.EventType.TOUCH_START, this.onFlyTouched, this);
            this._touchBound = false;
        }
        const can = this._kind !== FlyKind.Stealth || this._stealthRevealed;
        if (can) {
            this.node.on(Node.EventType.TOUCH_START, this.onFlyTouched, this);
            this._touchBound = true;
        }
    }

    private _stealthRevealed = false;

    onDestroy() {
        if (this._touchBound) {
            this.node.off(Node.EventType.TOUCH_START, this.onFlyTouched, this);
        }
    }

    update(deltaTime: number) {
        if (this._isDead || !this._target) return;

        const targetPos = this._target.position;
        const myPos = this.node.position;
        const dist = Vec3.distance(targetPos, myPos);

        if (this._kind === FlyKind.Stealth && !this._stealthRevealed && dist < this._revealDist) {
            this._stealthRevealed = true;
            if (this._uiOpacity) {
                this._uiOpacity.opacity = 255;
            }
            this.syncTouch();
        }

        if (dist > 50) {
            if (this._kind === FlyKind.SplitChild && this._splitBurstTime > 0) {
                this._splitBurstTime -= deltaTime;
                const burstStep = this._splitBurstDir.clone().multiplyScalar(this._splitBurstSpeed * deltaTime);
                this.node.position = myPos.add(burstStep);
                this.applyFacingSprite(this._splitBurstDir.x < 0);
                return;
            }
            const direction = targetPos.clone().subtract(myPos).normalize();
            const randomOffset = v3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.5);
            direction.add(randomOffset).normalize();
            const moveStep = direction.multiplyScalar(this.speed * deltaTime);
            this.node.position = myPos.add(moveStep);
            this.applyFacingSprite(direction.x < 0);
        } else {
            this._eatTimer += deltaTime;
            if (this._eatTimer >= this._eatInterval) {
                this._eatTimer = 0;
                this._gameMain?.onCakeEaten(5);
            }
        }
    }

    onFlyTouched(_event: EventTouch) {
        if (this._isDead) return;
        if (this._kind === FlyKind.Stealth && !this._stealthRevealed) return;
        this.die();
    }

    die() {
        if (this._isDead) return;
        this._isDead = true;

        if (this._kind === FlyKind.SplitMother && this._gameMain) {
            const n = 3 + Math.floor(Math.random() * 3);
            this._gameMain.spawnSplitChildren(this.node.position, n);
        }

        if (this._audioSource) {
            this._audioSource.stop();
            if (this.hitClip) {
                this._audioSource.playOneShot(this.hitClip);
            }
        }

        this._gameMain?.onFlyKilled();

        this.scheduleOnce(() => {
            this.node.destroy();
        }, 0.1);
    }
}

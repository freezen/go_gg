
import {
    _decorator,
    Component,
    Node,
    Vec3,
    AudioSource,
    v3,
    EventTouch,
    AudioClip,
    Graphics,
    UITransform,
    UIOpacity,
} from 'cc';
import { GameMain } from './GameMain';
import { drawFlyPixels, FlyVisualKind } from './PixelDraw';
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
    private _graphics: Graphics = null!;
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

    init(target: Node, gameMain: GameMain, opts?: { kind?: FlyKind; skipSpeedJitter?: boolean }) {
        this._target = target;
        this._gameMain = gameMain;
        if (opts?.kind !== undefined) {
            this._kind = opts.kind;
        }
        if (opts?.skipSpeedJitter) {
            this._skipSpeedJitter = true;
        }
    }

    onLoad() {
        this._graphics = this.getComponent(Graphics) || this.addComponent(Graphics);
        const ut = this.getComponent(UITransform);
        if (ut) {
            ut.setContentSize(52, 52);
        }
        if (this._kind === FlyKind.SplitMother) {
            this.node.setScale(1.28, 1.28, 1);
        } else if (this._kind === FlyKind.SplitChild) {
            this.node.setScale(0.72, 0.72, 1);
            this.speed *= 1.75;
        }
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
        this.applyVisual();
        this.syncTouch();
    }

    private applyVisual() {
        if (!this._graphics) return;
        if (this._kind === FlyKind.Stealth) {
            this._uiOpacity = this.node.getComponent(UIOpacity) || this.node.addComponent(UIOpacity);
            this._uiOpacity.opacity = 90;
            drawFlyPixels(this._graphics, FlyVisualKind.StealthHidden);
        } else if (this._kind === FlyKind.SplitMother) {
            drawFlyPixels(this._graphics, FlyVisualKind.SplitMother);
        } else if (this._kind === FlyKind.SplitChild) {
            drawFlyPixels(this._graphics, FlyVisualKind.SplitChild);
        } else {
            drawFlyPixels(this._graphics, FlyVisualKind.Normal);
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
            drawFlyPixels(this._graphics!, FlyVisualKind.StealthRevealed);
            this.syncTouch();
        }

        if (dist > 50) {
            const direction = targetPos.clone().subtract(myPos).normalize();
            const randomOffset = v3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.5);
            direction.add(randomOffset).normalize();
            const moveStep = direction.multiplyScalar(this.speed * deltaTime);
            this.node.position = myPos.add(moveStep);
            const angle = (Math.atan2(direction.y, direction.x) * 180) / Math.PI;
            this.node.angle = angle;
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

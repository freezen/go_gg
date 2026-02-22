
import { _decorator, Component, Node, Vec3, AudioSource, UITransform, v3, EventTouch, Input, input, AudioClip } from 'cc';
import { GameMain } from './GameMain';
const { ccclass, property } = _decorator;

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
    private _isDead: boolean = false;
    private _eatTimer: number = 0;
    private _eatInterval: number = 1; // Eat every 1 second

    init(target: Node, gameMain: GameMain) {
        this._target = target;
        this._gameMain = gameMain;
    }

    start() {
        // Get or add AudioSource component
        this._audioSource = this.getComponent(AudioSource) || this.addComponent(AudioSource);

        // Randomize speed slightly
        this.speed = this.speed * (0.8 + Math.random() * 0.4);
        
        // Play fly sound loop
        if (this.flyClip) {
            this._audioSource.clip = this.flyClip;
            this._audioSource.loop = true;
            this._audioSource.play();
        }

        // Register touch event
        this.node.on(Node.EventType.TOUCH_START, this.onFlyTouched, this);
    }

    onDestroy() {
        this.node.off(Node.EventType.TOUCH_START, this.onFlyTouched, this);
    }

    update(deltaTime: number) {
        if (this._isDead || !this._target) return;

        const targetPos = this._target.position;
        const myPos = this.node.position;

        const dist = Vec3.distance(targetPos, myPos);

        if (dist > 50) { // Keep some distance from center of cake
            // Move towards target
            const direction = targetPos.clone().subtract(myPos).normalize();
            // Add some randomness to movement
            const randomOffset = v3(Math.random() - 0.5, Math.random() - 0.5, 0).multiplyScalar(0.5);
            direction.add(randomOffset).normalize();

            const moveStep = direction.multiplyScalar(this.speed * deltaTime);
            this.node.position = myPos.add(moveStep);
            
            // Rotate to face direction
            const angle = Math.atan2(direction.y, direction.x) * 180 / Math.PI;
            this.node.angle = angle;
        } else {
            // Eating cake
            this._eatTimer += deltaTime;
            if (this._eatTimer >= this._eatInterval) {
                this._eatTimer = 0;
                if (this._gameMain) {
                    this._gameMain.onCakeEaten(5); // Eat 5 health per bite
                }
            }
        }
    }

    onFlyTouched(event: EventTouch) {
        if (this._isDead) return;
        this.die();
    }

    die() {
        this._isDead = true;
        
        if (this._audioSource) {
            this._audioSource.stop();
            if (this.hitClip) {
                this._audioSource.playOneShot(this.hitClip);
            }
        }
        
        // Notify game main
        if (this._gameMain) {
            this._gameMain.onFlyKilled();
        }

        // Play death animation or just destroy
        // For now, scale down and destroy
        // simple tween simulation
        this.scheduleOnce(() => {
            this.node.destroy();
        }, 0.1);
    }
}


import { _decorator, Component, ProgressBar, Label, Sprite, Graphics, UITransform } from 'cc';
import { createCakeCanvas, spriteFrameFromCanvas } from './ProceduralTextures';
const { ccclass, property } = _decorator;

@ccclass('Cake')
export class Cake extends Component {
    @property
    maxHealth: number = 100;

    @property(ProgressBar)
    healthBar: ProgressBar = null!;

    @property(Label)
    healthLabel: Label = null!;

    private _currentHealth = 0;

    start() {
        this._currentHealth = this.maxHealth;
        const ut = this.getComponent(UITransform);
        if (ut) {
            ut.setContentSize(160, 150);
        }
        const apply = () => {
            if (typeof document !== 'undefined' && document.createElement) {
                const gComp = this.getComponent(Graphics);
                if (gComp) {
                    gComp.destroy();
                }
                const canvas = createCakeCanvas();
                const sf = spriteFrameFromCanvas(canvas);
                let sp = this.getComponent(Sprite);
                if (!sp) {
                    sp = this.addComponent(Sprite);
                }
                sp.spriteFrame = sf;
                sp.sizeMode = Sprite.SizeMode.CUSTOM;
                sp.type = Sprite.Type.SIMPLE;
            }
        };
        apply();
        this.scheduleOnce(apply, 0);
        this.updateUI();
    }

    resetHealth() {
        this._currentHealth = this.maxHealth;
        this.updateUI();
    }

    takeDamage(amount: number) {
        this._currentHealth -= amount;
        if (this._currentHealth < 0) {
            this._currentHealth = 0;
        }
        this.updateUI();
    }

    get currentHealth() {
        return this._currentHealth;
    }

    private updateUI() {
        if (this.healthBar) {
            this.healthBar.progress = this._currentHealth / this.maxHealth;
        }
        if (this.healthLabel) {
            this.healthLabel.string = `${Math.ceil((this._currentHealth / this.maxHealth) * 100)}%`;
        }
    }
}

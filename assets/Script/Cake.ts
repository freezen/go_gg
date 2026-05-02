
import { _decorator, Color, Component, ProgressBar, Label, Sprite, SpriteFrame, UITransform, resources } from 'cc';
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

    private async applyVisual() {
        let spriteFrame = await this.loadSpriteFrame('pixel/cake/spriteFrame');
        if (!spriteFrame && typeof document !== 'undefined' && document.createElement) {
            const canvas = createCakeCanvas();
            spriteFrame = spriteFrameFromCanvas(canvas);
        }
        let sp = this.getComponent(Sprite);
        if (!sp) {
            sp = this.addComponent(Sprite);
        }
        sp.spriteFrame = spriteFrame;
        sp.sizeMode = Sprite.SizeMode.CUSTOM;
        sp.type = Sprite.Type.SIMPLE;
        sp.color = new Color(255, 255, 255, 0);
    }

    start() {
        this._currentHealth = this.maxHealth;
        const ut = this.getComponent(UITransform);
        if (ut) {
            ut.setContentSize(140, 160);
        }
        void this.applyVisual();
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

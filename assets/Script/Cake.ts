
import { _decorator, Component, ProgressBar, Label, Sprite, Graphics, UITransform } from 'cc';
import { drawCakePixels } from './PixelDraw';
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
    private _graphics: Graphics | null = null;

    start() {
        this._currentHealth = this.maxHealth;
        const sp = this.getComponent(Sprite);
        if (sp) {
            sp.enabled = false;
        }
        this._graphics = this.getComponent(Graphics) || this.addComponent(Graphics);
        const ut = this.getComponent(UITransform);
        if (ut) {
            ut.setContentSize(140, 120);
        }
        drawCakePixels(this._graphics, 4);
        this.updateUI();
    }

    resetHealth() {
        this._currentHealth = this.maxHealth;
        this.updateUI();
        if (this._graphics) {
            drawCakePixels(this._graphics, 4);
        }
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

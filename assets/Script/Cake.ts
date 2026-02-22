
import { _decorator, Component, Node, ProgressBar, Label } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Cake')
export class Cake extends Component {
    @property
    maxHealth: number = 100;

    @property(ProgressBar)
    healthBar: ProgressBar = null!;

    @property(Label)
    healthLabel: Label = null!;

    private _currentHealth: number = 0;

    start() {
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

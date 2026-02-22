
import { _decorator, Component, Node, Prefab, instantiate, Label, Director, director, Vec3, v3, UITransform, AudioSource } from 'cc';
import { Cake } from './Cake';
import { Fly } from './Fly';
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

    private _timer: number = 0;
    private _spawnTimer: number = 0;
    private _score: number = 0;
    private _isGameOver: boolean = false;
    private _isPaused: boolean = false;
    private _cake: Cake | null = null;

    start() {
        this._timer = this.gameDuration;
        this._score = 0;
        this._isGameOver = false;
        this._isPaused = false;
        
        this._cake = this.cakeNode.getComponent(Cake);
        
        this.updateUI();
        this.gameOverNode.active = false;
        this.pauseNode.active = false;
    }

    update(deltaTime: number) {
        if (this._isGameOver || this._isPaused) return;

        // Timer
        this._timer -= deltaTime;
        if (this._timer <= 0) {
            this._timer = 0;
            this.checkWinCondition();
        }

        // Spawn flies
        this._spawnTimer += deltaTime;
        if (this._spawnTimer >= this.spawnInterval) {
            this._spawnTimer = 0;
            this.spawnFly();
        }

        this.updateUI();
    }

    spawnFly() {
        if (!this.flyPrefab || !this.flyLayer) return;

        const flyNode = instantiate(this.flyPrefab);
        this.flyLayer.addChild(flyNode);

        // Random position outside screen
        // Assuming screen size roughly 960x640 (design resolution)
        const side = Math.floor(Math.random() * 4);
        let pos = v3(0, 0, 0);
        const margin = 100;
        const width = 960 / 2 + margin;
        const height = 640 / 2 + margin;

        switch (side) {
            case 0: // Top
                pos = v3((Math.random() - 0.5) * width * 2, height, 0);
                break;
            case 1: // Bottom
                pos = v3((Math.random() - 0.5) * width * 2, -height, 0);
                break;
            case 2: // Left
                pos = v3(-width, (Math.random() - 0.5) * height * 2, 0);
                break;
            case 3: // Right
                pos = v3(width, (Math.random() - 0.5) * height * 2, 0);
                break;
        }
        flyNode.position = pos;

        const flyComp = flyNode.getComponent(Fly);
        if (flyComp) {
            flyComp.init(this.cakeNode, this);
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
        this.gameOverLabel.string = win ? "YOU WIN!" : "GAME OVER";
        // Stop all flies?
        // simple way: 
        this.flyLayer.destroyAllChildren();
    }

    updateUI() {
        if (this.timerLabel) {
            this.timerLabel.string = `Time: ${Math.ceil(this._timer)}s`;
        }
        if (this.scoreLabel) {
            this.scoreLabel.string = `Score: ${this._score}`;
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
        // In mini-game context, usually just close or restart
        // Here we restart the scene
        director.loadScene(director.getScene()!.name);
    }
}

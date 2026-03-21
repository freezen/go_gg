
export class LevelState {
    static current = 1;

    static reset() {
        LevelState.current = 1;
    }

    static advance() {
        if (LevelState.current < 3) {
            LevelState.current++;
        }
    }
}

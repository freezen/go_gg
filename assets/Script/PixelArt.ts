
import { Color, Graphics } from 'cc';

const C = (hex: number, a = 255) => {
    return new Color((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a);
};

// 绘制单像素点
function pixel(g: Graphics, x: number, y: number, c: Color, scale: number) {
    g.fillColor = c;
    g.rect(x * scale, y * scale, scale, scale);
    g.fill();
}

// 绘制矩形块
function rect(g: Graphics, x: number, y: number, w: number, h: number, c: Color, scale: number) {
    g.fillColor = c;
    g.rect(x * scale, y * scale, w * scale, h * scale);
    g.fill();
}

export enum FlyType {
    Normal = 0,
    StealthHidden = 1,
    StealthRevealed = 2,
    SplitMother = 3,
    SplitChild = 4,
}

// 普通苍蝇 - 灰色，有清晰的翅膀、身体和腿
export function drawFly(g: Graphics, type: FlyType, pixelScale: number) {
    g.clear();
    
    // 定义颜色
    let wingColor = C(0xc0c8d0);
    let wingDark = C(0xa0a8b0);
    let bodyColor = C(0x505860);
    let bodyDark = C(0x383c44);
    let bodyLight = C(0x6a7078);
    let eyeColor = C(0x101418);
    let legColor = C(0x2a2e34);
    
    // 根据类型调整颜色
    if (type === FlyType.StealthHidden) {
        wingColor = C(0xa8c0a8);
        wingDark = C(0x88a088);
        bodyColor = C(0x486048);
        bodyDark = C(0x304030);
        bodyLight = C(0x608060);
        legColor = C(0x243024);
    } else if (type === FlyType.StealthRevealed) {
        wingColor = C(0x60c060);
        wingDark = C(0x40a040);
        bodyColor = C(0x18a018);
        bodyDark = C(0x107010);
        bodyLight = C(0x28c028);
        eyeColor = C(0x081008);
        legColor = C(0x0a600a);
    } else if (type === FlyType.SplitMother) {
        wingColor = C(0xc88888);
        wingDark = C(0xa06060);
        bodyColor = C(0x802020);
        bodyDark = C(0x601010);
        bodyLight = C(0xa03030);
        legColor = C(0x501010);
    } else if (type === FlyType.SplitChild) {
        wingColor = C(0x88c0e8);
        wingDark = C(0x60a0d0);
        bodyColor = C(0x2060a0);
        bodyDark = C(0x104070);
        bodyLight = C(0x4080c0);
        legColor = C(0x103050);
    }
    
    const px = pixelScale;
    
    // 翅膀（左）
    rect(g, -12, -4, 10, 6, wingColor, px);
    rect(g, -11, -3, 8, 4, wingDark, px);
    rect(g, -10, -2, 6, 2, C(0xffffff), px * 0.5); // 翅膀高光
    
    // 翅膀（右）
    rect(g, 2, -4, 10, 6, wingColor, px);
    rect(g, 3, -3, 8, 4, wingDark, px);
    rect(g, 4, -2, 6, 2, C(0xffffff), px * 0.5);
    
    // 身体（胸部）
    rect(g, -6, -6, 12, 10, bodyColor, px);
    rect(g, -5, -5, 10, 8, bodyLight, px);
    rect(g, -4, -4, 8, 6, bodyColor, px);
    
    // 身体（腹部）- 分节
    rect(g, -5, 2, 10, 4, bodyDark, px);
    rect(g, -4, 4, 8, 4, bodyColor, px);
    rect(g, -3, 6, 6, 3, bodyDark, px);
    
    // 条纹
    rect(g, -4, -1, 8, 1, bodyDark, px);
    rect(g, -3, 2, 6, 1, bodyLight, px);
    
    // 眼睛（左）
    rect(g, -7, -4, 3, 4, eyeColor, px);
    pixel(g, -6, -3, C(0x404040), px);
    
    // 眼睛（右）
    rect(g, 4, -4, 3, 4, eyeColor, px);
    pixel(g, 5, -3, C(0x404040), px);
    
    // 腿 - 左上
    rect(g, -10, -8, 2, 4, legColor, px);
    rect(g, -11, -10, 2, 3, legColor, px);
    
    // 腿 - 左中
    rect(g, -9, -2, 3, 2, legColor, px);
    rect(g, -11, -3, 3, 1, legColor, px);
    
    // 腿 - 左下
    rect(g, -8, 4, 2, 4, legColor, px);
    rect(g, -9, 7, 2, 3, legColor, px);
    
    // 腿 - 右上
    rect(g, 8, -8, 2, 4, legColor, px);
    rect(g, 9, -10, 2, 3, legColor, px);
    
    // 腿 - 右中
    rect(g, 6, -2, 3, 2, legColor, px);
    rect(g, 8, -3, 3, 1, legColor, px);
    
    // 腿 - 右下
    rect(g, 6, 4, 2, 4, legColor, px);
    rect(g, 7, 7, 2, 3, legColor, px);
}

// 绘制蛋糕 - 更精细的三层蛋糕
export function drawCake(g: Graphics, pixelScale: number) {
    g.clear();
    const px = pixelScale;
    
    // 颜色定义
    const cream = C(0xfffef8);
    const creamShadow = C(0xe8e0d4);
    const creamDark = C(0xd0c8bc);
    const plate = C(0xc8c0b8);
    const plateDark = C(0xa8a098);
    const strawberry = C(0xe03040);
    const strawberryDark = C(0xb02028);
    const strawberryLight = C(0xf86068);
    const leaf = C(0x30a040);
    const leafDark = C(0x206830);
    const blueberry = C(0x4068a0);
    const blueberryLight = C(0x6088c0);
    const orange = C(0xf8a030);
    const orangeDark = C(0xd08020);
    
    const cx = 0;
    const cy = 0;
    
    // 托盘
    rect(g, cx - 50, cy + 40, 100, 8, plateDark, px);
    rect(g, cx - 48, cy + 38, 96, 6, plate, px);
    
    // 底层蛋糕
    rect(g, cx - 40, cy + 20, 80, 18, creamShadow, px);
    rect(g, cx - 38, cy + 18, 76, 16, cream, px);
    // 底层奶油边
    for (let i = 0; i < 9; i++) {
        rect(g, cx - 36 + i * 8, cy + 34, 6, 6, cream, px);
        rect(g, cx - 36 + i * 8, cy + 36, 6, 4, creamShadow, px);
    }
    
    // 中层蛋糕
    rect(g, cx - 32, cy - 2, 64, 22, creamShadow, px);
    rect(g, cx - 30, cy - 4, 60, 20, cream, px);
    // 中层奶油边
    for (let i = 0; i < 7; i++) {
        rect(g, cx - 28 + i * 8, cy + 14, 6, 6, cream, px);
        rect(g, cx - 28 + i * 8, cy + 16, 6, 4, creamShadow, px);
    }
    
    // 顶层蛋糕
    rect(g, cx - 24, cy - 22, 48, 20, creamShadow, px);
    rect(g, cx - 22, cy - 24, 44, 18, cream, px);
    // 顶层奶油边
    for (let i = 0; i < 5; i++) {
        rect(g, cx - 20 + i * 8, cy - 8, 6, 6, cream, px);
        rect(g, cx - 20 + i * 8, cy - 6, 6, 4, creamShadow, px);
    }
    
    // 顶层装饰 - 草莓1
    rect(g, cx - 16, cy - 36, 12, 14, strawberryDark, px);
    rect(g, cx - 15, cy - 34, 10, 12, strawberry, px);
    rect(g, cx - 14, cy - 32, 6, 6, strawberryLight, px);
    rect(g, cx - 13, cy - 36, 6, 3, leafDark, px);
    rect(g, cx - 12, cy - 38, 4, 4, leaf, px);
    
    // 草莓2
    rect(g, cx + 4, cy - 38, 12, 14, strawberryDark, px);
    rect(g, cx + 5, cy - 36, 10, 12, strawberry, px);
    rect(g, cx + 8, cy - 34, 6, 6, strawberryLight, px);
    rect(g, cx + 7, cy - 40, 6, 3, leafDark, px);
    rect(g, cx + 8, cy - 42, 4, 4, leaf, px);
    
    // 蓝莓
    rect(g, cx - 4, cy - 32, 10, 10, blueberry, px);
    rect(g, cx - 2, cy - 30, 6, 6, blueberryLight, px);
    
    // 橙子片
    rect(g, cx - 30, cy - 12, 10, 10, orangeDark, px);
    rect(g, cx - 28, cy - 10, 8, 8, orange, px);
    rect(g, cx - 26, cy - 8, 4, 4, C(0xf8d898), px);
    
    // 奶油滴落效果
    rect(g, cx - 10, cy + 2, 6, 8, cream, px);
    rect(g, cx - 8, cy + 8, 4, 4, creamShadow, px);
    
    rect(g, cx + 6, cy - 4, 6, 8, cream, px);
    rect(g, cx + 8, cy + 2, 4, 4, creamShadow, px);
}

// 花朵
export function drawFlower(g: Graphics, x: number, y: number, petalColor: Color, scale: number) {
    const c = C;
    const center = c(0xf8e888);
    const stem = c(0x2a8020);
    const leaf = c(0x389830);
    
    // 茎
    rect(g, x - 1, y, 2, 12, stem, scale);
    
    // 叶子
    rect(g, x - 6, y + 4, 5, 3, leaf, scale);
    rect(g, x + 1, y + 6, 5, 3, leaf, scale);
    
    // 花瓣（5瓣）
    const px = [
        [0, -8], [-6, -4], [6, -4], [-4, 2], [4, 2]
    ];
    for (const [dx, dy] of px) {
        rect(g, x + dx - 3, y + dy - 3, 6, 6, petalColor, scale);
    }
    
    // 花心
    rect(g, x - 2, y - 2, 4, 4, center, scale);
}

// 树木
export function drawTree(g: Graphics, x: number, y: number, scale: number) {
    const c = C;
    const trunk = c(0x684828);
    const trunkDark = c(0x483018);
    const leaf1 = c(0x206028);
    const leaf2 = c(0x387840);
    const leaf3 = c(0x489050);
    
    // 树干
    rect(g, x - 4, y - 20, 8, 20, trunkDark, scale);
    rect(g, x - 3, y - 18, 6, 16, trunk, scale);
    
    // 树冠 - 三层
    // 底层
    rect(g, x - 20, y - 45, 40, 25, leaf1, scale);
    rect(g, x - 18, y - 43, 36, 21, leaf2, scale);
    
    // 中层
    rect(g, x - 16, y - 65, 32, 25, leaf1, scale);
    rect(g, x - 14, y - 63, 28, 21, leaf2, scale);
    rect(g, x - 12, y - 61, 24, 17, leaf3, scale);
    
    // 顶层
    rect(g, x - 12, y - 82, 24, 22, leaf1, scale);
    rect(g, x - 10, y - 80, 20, 18, leaf2, scale);
    rect(g, x - 8, y - 78, 16, 14, leaf3, scale);
    
    // 树冠高光
    rect(g, x - 6, y - 70, 4, 4, leaf3, scale);
    rect(g, x + 2, y - 55, 3, 3, leaf3, scale);
}

// 小房子
export function drawHouse(g: Graphics, x: number, y: number, scale: number) {
    const c = C;
    const wall = c(0xe0d0a8);
    const wallDark = c(0xc0b088);
    const roof = c(0xb83838);
    const roofDark = c(0x902020);
    const window = c(0x4068a0);
    const windowLight = c(0x80b0e0);
    const door = c(0x684028);
    
    // 房子主体
    rect(g, x - 30, y - 30, 60, 35, wallDark, scale);
    rect(g, x - 28, y - 28, 56, 31, wall, scale);
    
    // 屋顶
    rect(g, x - 35, y - 55, 70, 25, roofDark, scale);
    rect(g, x - 33, y - 53, 66, 21, roof, scale);
    rect(g, x - 20, y - 48, 40, 2, roofDark, scale);
    
    // 窗户左
    rect(g, x - 20, y - 20, 14, 16, c(0x304860), scale);
    rect(g, x - 18, y - 18, 12, 14, window, scale);
    rect(g, x - 16, y - 16, 8, 8, windowLight, scale);
    rect(g, x - 17, y - 14, 10, 2, c(0x203040), scale);
    rect(g, x - 14, y - 17, 2, 10, c(0x203040), scale);
    
    // 窗户右
    rect(g, x + 6, y - 20, 14, 16, c(0x304860), scale);
    rect(g, x + 8, y - 18, 12, 14, window, scale);
    rect(g, x + 10, y - 16, 8, 8, windowLight, scale);
    rect(g, x + 9, y - 14, 10, 2, c(0x203040), scale);
    rect(g, x + 12, y - 17, 2, 10, c(0x203040), scale);
    
    // 门
    rect(g, x - 6, y - 16, 12, 21, door, scale);
    rect(g, x - 5, y - 14, 10, 17, c(0x785038), scale);
    pixel(g, x - 3, y - 8, c(0x302010), scale); // 门把手
}

// 石子路
export function drawStone(g: Graphics, x: number, y: number, scale: number) {
    const c = C;
    const stone1 = c(0xa09088);
    const stone2 = c(0x887c74);
    const stone3 = c(0x70645c);
    const gap = c(0x605848);
    
    // 主石
    rect(g, x - 6, y - 4, 12, 8, stone2, scale);
    rect(g, x - 5, y - 3, 10, 6, stone1, scale);
    
    // 缝隙/阴影
    rect(g, x - 6, y - 5, 12, 1, gap, scale);
    rect(g, x - 6, y + 4, 12, 1, gap, scale);
    
    // 石头纹理
    rect(g, x - 4, y - 2, 3, 2, stone3, scale);
    rect(g, x + 2, y, 2, 2, stone3, scale);
}

// 草地纹理
export function drawGrassPatch(g: Graphics, x: number, y: number, scale: number) {
    const c = C;
    const g1 = c(0x68b868);
    const g2 = c(0x509850);
    const g3 = c(0x448844);
    const g4 = c(0x78c878);
    
    // 随机选择颜色
    const colors = [g1, g2, g3, g4];
    const base = colors[Math.floor(Math.random() * colors.length)];
    
    rect(g, x - 8, y - 8, 16, 16, base, scale);
    
    // 草叶
    rect(g, x - 6, y - 6, 2, 4, g4, scale);
    rect(g, x + 2, y - 4, 2, 3, g2, scale);
    rect(g, x, y + 2, 2, 3, g3, scale);
}

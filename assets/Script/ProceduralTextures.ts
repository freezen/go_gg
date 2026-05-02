
import { Color, ImageAsset, Rect, Size, SpriteFrame, Texture2D, Vec2, gfx } from 'cc';
import { drawFly, drawCake, drawFlower, drawTree, drawHouse, drawStone, drawGrassPatch, FlyType } from './PixelArt';

function rgba(c: Color): string {
    return `rgba(${c.r},${c.g},${c.b},${c.a / 255})`;
}

function fillWorld(
    ctx: CanvasRenderingContext2D,
    cw: number,
    ch: number,
    halfW: number,
    halfH: number,
    x0: number,
    y0: number,
    rw: number,
    rh: number,
    col: Color,
) {
    ctx.fillStyle = rgba(col);
    const xL = ((x0 + halfW) / (2 * halfW)) * cw;
    const xR = ((x0 + rw + halfW) / (2 * halfW)) * cw;
    const yT = ((halfH - (y0 + rh)) / (2 * halfH)) * ch;
    const yB = ((halfH - y0) / (2 * halfH)) * ch;
    ctx.fillRect(xL, yT, xR - xL, yB - yT);
}

const C = (hex: number, a = 255) => new Color((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a);

function lerpColor(a: Color, b: Color, t: number): Color {
    return new Color(
        Math.round(a.r + (b.r - a.r) * t),
        Math.round(a.g + (b.g - a.g) * t),
        Math.round(a.b + (b.b - a.b) * t),
        Math.round(a.a + (b.a - a.a) * t),
    );
}

// 绘制花园背景
export function createGardenCanvas(cw: number, ch: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;
    const halfW = cw * 0.5;
    const halfH = ch * 0.5;
    
    // 计算像素比例 - 基于设计分辨率750
    const scale = Math.max(2, Math.floor(cw / 375)); // 保证最小2px
    
    const ox = -halfW;
    const oy = -halfH;
    const W = halfW * 2;
    const H = halfH * 2;
    
    // 天空 - 渐变
    const skyTop = C(0x88c8e8);
    const skyBottom = C(0xc8e8f8);
    const bands = 32;
    for (let i = 0; i < bands; i++) {
        const t = i / bands;
        const y0 = oy + H * t;
        const y1 = oy + H * ((i + 1) / bands);
        const col = lerpColor(skyTop, skyBottom, t);
        fillWorld(ctx, cw, ch, halfW, halfH, ox, y0, W, y1 - y0, col);
    }
    
    // 远山
    fillWorld(ctx, cw, ch, halfW, halfH, ox, oy + H * 0.45, W, H * 0.15, C(0x70a080));
    fillWorld(ctx, cw, ch, halfW, halfH, ox + 50, oy + H * 0.42, W - 100, H * 0.12, C(0x80b890));
    
    // 地面 - 草地
    const groundY = oy + H * 0.55;
    const groundH = H * 0.45;
    fillWorld(ctx, cw, ch, halfW, halfH, ox, groundY, W, groundH, C(0x60a860));
    
    // 草地细节 - 使用不同深浅的绿色块
    const rows = Math.floor(groundH / (scale * 4));
    const cols = Math.floor(W / (scale * 4));
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const gx = ox + c * scale * 4;
            const gy = groundY + r * scale * 4;
            const rand = (c * 13 + r * 7) % 5;
            let col: Color;
            switch (rand) {
                case 0: col = C(0x68b868); break;
                case 1: col = C(0x509850); break;
                case 2: col = C(0x78c878); break;
                case 3: col = C(0x448844); break;
                default: col = C(0x5a9858); break;
            }
            fillWorld(ctx, cw, ch, halfW, halfH, gx, gy, scale * 4, scale * 4, col);
        }
    }
    
    // 石子路 - 从下方中间向上延伸
    const pathWidth = scale * 12;
    const pathSteps = 20;
    for (let i = 0; i < pathSteps; i++) {
        const t = i / pathSteps;
        const y = groundY + groundH * 0.1 + (groundH * 0.9 - groundH * 0.1) * t;
        const currentWidth = pathWidth * (0.8 + t * 0.6);
        const x = -currentWidth * 0.5;
        
        // 路底色
        fillWorld(ctx, cw, ch, halfW, halfH, x - scale * 2, y, currentWidth + scale * 4, scale * 3, C(0x705c50));
        // 路面
        fillWorld(ctx, cw, ch, halfW, halfH, x, y, currentWidth, scale * 3, C(0x988880));
        
        // 石头纹理
        const stones = 3 + Math.floor(t * 4);
        for (let s = 0; s < stones; s++) {
            const sx = x + (currentWidth / stones) * s + scale;
            const sc = (s % 2 === 0) ? C(0xa09088) : C(0x887c74);
            fillWorld(ctx, cw, ch, halfW, halfH, sx, y + scale * 0.5, scale * 2, scale * 2, sc);
        }
    }
    
    // 房子 - 左侧
    const houseX = ox + W * 0.15;
    const houseY = groundY + groundH * 0.25;
    // 房子主体
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 14, houseY, scale * 28, scale * 18, C(0xc0b088));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 13, houseY + scale, scale * 26, scale * 16, C(0xe0d0a8));
    // 屋顶
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 16, houseY - scale * 8, scale * 32, scale * 10, C(0xa03030));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 15, houseY - scale * 7, scale * 30, scale * 8, C(0xb83838));
    // 窗户
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 8, houseY + scale * 3, scale * 6, scale * 8, C(0x4068a0));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX + scale * 2, houseY + scale * 3, scale * 6, scale * 8, C(0x4068a0));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 7, houseY + scale * 4, scale * 4, scale * 6, C(0x80b0e0));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX + scale * 3, houseY + scale * 4, scale * 4, scale * 6, C(0x80b0e0));
    // 门
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 3, houseY + scale * 6, scale * 6, scale * 12, C(0x684028));
    fillWorld(ctx, cw, ch, halfW, halfH, houseX - scale * 2, houseY + scale * 7, scale * 4, scale * 10, C(0x785038));
    
    // 树木 - 右侧
    const treeX = ox + W * 0.85;
    const treeY = groundY + groundH * 0.3;
    // 树干
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 2, treeY - scale * 15, scale * 4, scale * 15, C(0x684828));
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 1, treeY - scale * 14, scale * 2, scale * 13, C(0x785838));
    // 树冠 - 多层
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 10, treeY - scale * 35, scale * 20, scale * 22, C(0x206028));
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 9, treeY - scale * 33, scale * 18, scale * 18, C(0x387840));
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 8, treeY - scale * 30, scale * 16, scale * 14, C(0x489050));
    // 第二层
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 8, treeY - scale * 25, scale * 16, scale * 12, C(0x206028));
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 7, treeY - scale * 23, scale * 14, scale * 10, C(0x387840));
    // 顶层
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 6, treeY - scale * 38, scale * 12, scale * 16, C(0x206028));
    fillWorld(ctx, cw, ch, halfW, halfH, treeX - scale * 5, treeY - scale * 36, scale * 10, scale * 12, C(0x387840));
    
    // 花朵
    const flowers = [
        { x: ox + W * 0.1, y: groundY + groundH * 0.15, color: C(0xe83850) },
        { x: ox + W * 0.25, y: groundY + groundH * 0.2, color: C(0xf8d030) },
        { x: ox + W * 0.75, y: groundY + groundH * 0.18, color: C(0xe83850) },
        { x: ox + W * 0.9, y: groundY + groundH * 0.22, color: C(0xf8d030) },
        { x: ox + W * 0.05, y: groundY + groundH * 0.35, color: C(0xc868c8) },
        { x: ox + W * 0.95, y: groundY + groundH * 0.4, color: C(0xc868c8) },
        { x: ox + W * 0.2, y: groundY + groundH * 0.45, color: C(0xe83850) },
        { x: ox + W * 0.8, y: groundY + groundH * 0.48, color: C(0xf8d030) },
    ];
    
    for (const f of flowers) {
        // 茎
        fillWorld(ctx, cw, ch, halfW, halfH, f.x - scale * 0.5, f.y, scale, scale * 6, C(0x2a8020));
        // 叶子
        fillWorld(ctx, cw, ch, halfW, halfH, f.x - scale * 2, f.y + scale * 2, scale * 2, scale, C(0x389830));
        fillWorld(ctx, cw, ch, halfW, halfH, f.x + scale, f.y + scale * 3, scale * 2, scale, C(0x389830));
        // 花瓣
        const ps = scale * 1.5;
        const positions = [
            [0, -ps], [-ps, -ps * 0.5], [ps, -ps * 0.5], [-ps * 0.5, ps * 0.5], [ps * 0.5, ps * 0.5]
        ];
        for (const [dx, dy] of positions) {
            fillWorld(ctx, cw, ch, halfW, halfH, f.x + dx - ps * 0.5, f.y + dy + ps * 2, ps, ps, f.color);
        }
        // 花心
        fillWorld(ctx, cw, ch, halfW, halfH, f.x - scale * 0.5, f.y + ps, scale, scale, C(0xf8e888));
    }
    
    // 栅栏
    const fenceY = groundY + scale * 2;
    for (let x = ox + scale * 3; x < ox + W - scale * 3; x += scale * 5) {
        if (x > ox + W * 0.35 && x < ox + W * 0.65) continue; // 路的位置不画栅栏
        fillWorld(ctx, cw, ch, halfW, halfH, x, fenceY, scale, scale * 6, C(0x584028));
        fillWorld(ctx, cw, ch, halfW, halfH, x - scale * 0.5, fenceY + scale * 6, scale * 2, scale * 2, C(0x584028));
        fillWorld(ctx, cw, ch, halfW, halfH, x - scale, fenceY + scale * 2, scale * 3, scale, C(0x705840));
    }
    
    // 草丛
    for (let i = 0; i < 15; i++) {
        const gx = ox + 40 + ((i * 47) % (W - 80));
        const gy = groundY + 20 + ((i * 31) % (groundH - 100));
        if (gx > ox + W * 0.4 && gx < ox + W * 0.6) continue; // 不画在路上
        
        const h = scale * (2 + (i % 3));
        fillWorld(ctx, cw, ch, halfW, halfH, gx, gy, scale, h, C(0x389030));
        fillWorld(ctx, cw, ch, halfW, halfH, gx + scale, gy + scale * 0.5, scale, h * 0.8, C(0x489840));
    }
    
    return canvas;
}

// 绘制蛋糕贴图
export function createCakeCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 140;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;
    
    // 使用 PixelArt 绘制
    const g = {
        fillColor: C(0xffffff),
        rect: function(x: number, y: number, w: number, h: number) {
            ctx.fillRect(x + 70, 160 - y - h, w, h);
        },
        fill: function() {},
        clear: function() {
            ctx.clearRect(0, 0, 140, 160);
        }
    } as unknown as any;
    
    // 手动绘制一个精细的蛋糕
    const scale = 2;
    const cx = 0;
    const cy = 0;
    
    // 托盘
    for (let x = -50; x < 50; x += scale) {
        for (let y = 38; y < 46; y += scale) {
            const c = (x < -48 || x >= 48 || y < 40) ? C(0xa8a098) : C(0xc8c0b8);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
            ctx.fillRect(cx + x + 70, 160 - cy - y - scale, scale, scale);
        }
    }
    
    // 底层蛋糕
    for (let y = 18; y < 38; y += scale) {
        for (let x = -40; x < 40; x += scale) {
            let c: Color;
            if (y < 20) c = C(0xd0c8bc); // 底部阴影
            else if (y < 24) c = C(0xe8e0d4); // 阴影层
            else if (y > 34) c = C(0xffffff); // 顶部奶油边
            else if (y > 30 && (x / 8) % 2 < 1) c = C(0xf8f0e8); // 奶油滴落
            else c = C(0xfffef8); // 主体
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
            ctx.fillRect(cx + x + 70, 160 - cy - y - scale, scale, scale);
        }
    }
    
    // 中层蛋糕
    for (let y = -4; y < 18; y += scale) {
        for (let x = -32; x < 32; x += scale) {
            let c: Color;
            if (y < -2) c = C(0xd0c8bc);
            else if (y < 2) c = C(0xe8e0d4);
            else if (y > 14) c = C(0xffffff);
            else if (y > 10 && (x / 8) % 2 < 1) c = C(0xf8f0e8);
            else c = C(0xfffef8);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
            ctx.fillRect(cx + x + 70, 160 - cy - y - scale, scale, scale);
        }
    }
    
    // 顶层蛋糕
    for (let y = -24; y < -4; y += scale) {
        for (let x = -24; x < 24; x += scale) {
            let c: Color;
            if (y < -22) c = C(0xd0c8bc);
            else if (y < -18) c = C(0xe8e0d4);
            else if (y > -8) c = C(0xffffff);
            else if (y > -12 && (x / 8) % 2 < 1) c = C(0xf8f0e8);
            else c = C(0xfffef8);
            ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
            ctx.fillRect(cx + x + 70, 160 - cy - y - scale, scale, scale);
        }
    }
    
    // 草莓1
    const drawStrawberry = (sx: number, sy: number) => {
        for (let y = 0; y < 14; y += scale) {
            for (let x = -6; x < 6; x += scale) {
                if (x * x + y * y > 40) continue;
                let c = C(0xc01828);
                if (y > 4 && y < 10 && x > -4 && x < 4) c = C(0xe03040);
                if (y > 6 && y < 10 && x > -2 && x < 2) c = C(0xf86068);
                ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
                ctx.fillRect(sx + x + 70, 160 - sy - y - scale, scale, scale);
            }
        }
        // 叶子
        for (let y = 14; y < 18; y += scale) {
            for (let x = -4; x < 4; x += scale) {
                ctx.fillStyle = `rgba(32,136,48,${1})`;
                ctx.fillRect(sx + x + 70, 160 - sy - y - scale, scale, scale);
            }
        }
    };
    
    drawStrawberry(-16, -38);
    drawStrawberry(4, -40);
    
    // 蓝莓
    const drawBlueberry = (bx: number, by: number) => {
        for (let y = 0; y < 10; y += scale) {
            for (let x = -5; x < 5; x += scale) {
                if (x * x + y * y > 20) continue;
                let c = C(0x305880);
                if (y > 2 && y < 8 && x > -3 && x < 3) c = C(0x4068a0);
                if (y > 4 && y < 8 && x > -2 && x < 0) c = C(0x6088c0);
                ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
                ctx.fillRect(bx + x + 70, 160 - by - y - scale, scale, scale);
            }
        }
    };
    
    drawBlueberry(-6, -32);
    drawBlueberry(12, -28);
    
    // 橙子片
    const drawOrange = (ox: number, oy: number) => {
        for (let y = 0; y < 10; y += scale) {
            for (let x = -5; x < 5; x += scale) {
                if (x * x + y * y > 20) continue;
                let c = C(0xd08020);
                if (y > 2 && y < 8 && x > -3 && x < 3) c = C(0xf8a030);
                if (y > 4 && y < 8 && x > -1 && x < 1) c = C(0xf8d090);
                ctx.fillStyle = `rgba(${c.r},${c.g},${c.b},${c.a/255})`;
                ctx.fillRect(ox + x + 70, 160 - oy - y - scale, scale, scale);
            }
        }
    };
    
    drawOrange(-30, -12);
    drawOrange(22, -14);
    
    return canvas;
}

// 绘制苍蝇贴图
export function createFlyCanvas(type: FlyType): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 56;
    const ctx = canvas.getContext('2d')!;
    
    const g = {
        fillColor: C(0xffffff),
        rect: function(x: number, y: number, w: number, h: number) {
            ctx.fillRect(x + 32, 56 - y - h, w, h);
        },
        fill: function() {},
        clear: function() {
            ctx.clearRect(0, 0, 64, 56);
        }
    } as unknown as any;
    
    drawFly(g, type, 2);
    
    return canvas;
}

export function createHouseCanvas(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = 180;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    const g = {
        fillColor: C(0xffffff),
        rect: function(x: number, y: number, w: number, h: number) {
            ctx.fillRect(x + 90, 160 - y - h, w, h);
        },
        fill: function() {},
        clear: function() {
            ctx.clearRect(0, 0, 180, 160);
        }
    } as unknown as any;

    drawHouse(g, 0, 55, 2);
    return canvas;
}

export function spriteFrameFromCanvas(canvas: HTMLCanvasElement): SpriteFrame {
    const imageAsset = new ImageAsset();
    imageAsset.reset(canvas);
    const texture = new Texture2D();
    texture.image = imageAsset;
    const texAny = texture as unknown as { setFilters?: (a: number, b: number) => void };
    if (typeof texAny.setFilters === 'function' && gfx?.Filter?.POINT !== undefined) {
        texAny.setFilters(gfx.Filter.POINT, gfx.Filter.POINT);
    }
    const sf = new SpriteFrame();
    sf.texture = texture;
    sf.rect = new Rect(0, 0, canvas.width, canvas.height);
    sf.originalSize = new Size(canvas.width, canvas.height);
    sf.offset = new Vec2(0, 0);
    sf.packable = false;
    return sf;
}

export { FlyType };

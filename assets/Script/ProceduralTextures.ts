
import { Color, ImageAsset, Rect, Size, SpriteFrame, Texture2D, Vec2, gfx } from 'cc';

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

function lerpColor(a: Color, b: Color, t: number): Color {
    return new Color(
        Math.round(a.r + (b.r - a.r) * t),
        Math.round(a.g + (b.g - a.g) * t),
        Math.round(a.b + (b.b - a.b) * t),
        Math.round(a.a + (b.a - a.a) * t),
    );
}

const C = (hex: number, a = 255) => new Color((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a);

export function createGardenCanvas(cw: number, ch: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d')!;
    const halfW = cw * 0.5;
    const halfH = ch * 0.5;
    const ps = Math.max(3, Math.round((cw / 750) * 5));

    const skyA = C(0x68a8d8);
    const skyB = C(0xa8d8f0);
    const hill = C(0x5a9860);
    const hillDark = C(0x407848);
    const grassL = C(0x68b868);
    const grassD = C(0x509850);
    const path = C(0xa89888);
    const pathDark = C(0x887868);
    const wood = C(0x704028);
    const woodL = C(0x886038);
    const leaf = C(0x287030);
    const leafL = C(0x389040);
    const roof = C(0xc03838);
    const roofD = C(0x902028);
    const wall = C(0xe8d8b0);
    const wallD = C(0xc8b890);
    const flowerR = C(0xe04050);
    const flowerY = C(0xf0d020);
    const flowerW = C(0xf8f8f0);
    const fence = C(0x584028);

    const ox = -halfW;
    const oy = -halfH;
    const W = halfW * 2;
    const H = halfH * 2;
    const ySkyBottom = oy + H * 0.52;
    const yHillTop = oy + H * 0.78;
    const yTop = halfH;

    const nBand = 18;
    for (let i = 0; i < nBand; i++) {
        const t = i / (nBand - 1);
        const y0 = ySkyBottom + (i / nBand) * (yTop - ySkyBottom);
        const y1 = ySkyBottom + ((i + 1) / nBand) * (yTop - ySkyBottom);
        ctx.fillStyle = rgba(lerpColor(skyB, skyA, t * 0.9));
        fillWorld(ctx, cw, ch, halfW, halfH, ox, y0, W, y1 - y0 + 0.5, lerpColor(skyB, skyA, t * 0.9));
    }

    fillWorld(ctx, cw, ch, halfW, halfH, ox, yHillTop - 28, W, 28, hillDark);
    fillWorld(ctx, cw, ch, halfW, halfH, ox + 80, yHillTop - 18, W - 160, 14, hill);

    const cols = Math.ceil(W / ps);
    const rows = Math.ceil((ySkyBottom - oy) / ps);
    for (let r = 0; r < rows; r++) {
        const gy = oy + r * ps;
        if (gy >= ySkyBottom) break;
        for (let c = 0; c < cols; c++) {
            const gx = ox + c * ps;
            const alt = (c + r) % 2 === 0;
            fillWorld(ctx, cw, ch, halfW, halfH, gx, gy, ps + 0.5, ps + 0.5, alt ? grassL : grassD);
        }
    }

    let py = oy + ps * 4;
    while (py < ySkyBottom - ps * 6) {
        const prog = (py - oy) / (ySkyBottom - oy);
        const halfPw = ps * (2 + prog * 7);
        for (let px = -halfPw; px <= halfPw; px += ps) {
            const cob = (Math.floor(px / ps) + Math.floor(py / ps) * 2) % 3 === 0 ? pathDark : path;
            fillWorld(ctx, cw, ch, halfW, halfH, px, py, ps + 0.5, ps + 0.5, cob);
        }
        py += ps;
    }

    const hx = ox + 48;
    const hy = ySkyBottom - ps * 22;
    fillWorld(ctx, cw, ch, halfW, halfH, hx, hy, 56, 36, wall);
    fillWorld(ctx, cw, ch, halfW, halfH, hx, hy + 34, 56, 4, wallD);
    fillWorld(ctx, cw, ch, halfW, halfH, hx, hy, 56, 4, wallD);
    fillWorld(ctx, cw, ch, halfW, halfH, hx, hy, 4, 36, wallD);
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 52, hy, 4, 36, wallD);
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 18, hy + 14, 12, 16, C(0x4068a0));
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 22, hy + 18, 4, 8, C(0xa8d0f8));
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 38, hy + 14, 12, 16, C(0x4068a0));
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 42, hy + 18, 4, 8, C(0xa8d0f8));
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 8, hy - 32, 40, 28, roof);
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 8, hy - 32, 40, 8, roofD);
    fillWorld(ctx, cw, ch, halfW, halfH, hx + 22, hy - 8, 12, 8, C(0x382018));

    const tx = ox + W - 120;
    const ty = ySkyBottom - ps * 18;
    fillWorld(ctx, cw, ch, halfW, halfH, tx + 10, ty + 32, 8, 28, wood);
    fillWorld(ctx, cw, ch, halfW, halfH, tx + 4, ty + 8, 20, 26, leaf);
    fillWorld(ctx, cw, ch, halfW, halfH, tx, ty + 4, 28, 14, leafL);
    fillWorld(ctx, cw, ch, halfW, halfH, tx + 8, ty, 12, 8, leafL);
    fillWorld(ctx, cw, ch, halfW, halfH, tx - 52, ty + 36, 8, 24, woodL);
    fillWorld(ctx, cw, ch, halfW, halfH, tx - 58, ty + 10, 22, 28, leaf);
    fillWorld(ctx, cw, ch, halfW, halfH, tx - 64, ty + 4, 32, 16, leafL);

    for (let i = 0; i < 24; i++) {
        const fx = ox + 30 + ((i * 73) % Math.floor(W - 160));
        const fy = oy + 20 + ((i * 41) % Math.floor(ySkyBottom - oy - 80));
        if (fx > ox + W * 0.42 && fx < ox + W * 0.58) continue;
        const pet = i % 3;
        const fc = pet === 0 ? flowerR : pet === 1 ? flowerY : flowerW;
        fillWorld(ctx, cw, ch, halfW, halfH, fx, fy, ps, ps, fc);
        fillWorld(ctx, cw, ch, halfW, halfH, fx + ps * 0.2, fy + ps * 0.6, ps * 0.6, ps, C(0x208030));
    }

    for (let fx = ox + 24; fx < ox + W - 24; fx += 36) {
        if (fx > ox + W * 0.46 && fx < ox + W * 0.54) continue;
        fillWorld(ctx, cw, ch, halfW, halfH, fx, ySkyBottom - 8, 6, 16, fence);
        fillWorld(ctx, cw, ch, halfW, halfH, fx - 4, ySkyBottom - 8, 14, 5, fence);
    }

    return canvas;
}

export function createCakeCanvas(): HTMLCanvasElement {
    const pixel = 4;
    const canvas = document.createElement('canvas');
    canvas.width = 96;
    canvas.height = 110;
    const ctx = canvas.getContext('2d')!;
    const cx = 48;
    const cy = 58;

    const put = (px: number, py: number, w: number, h: number, col: Color) => {
        const bx = px * pixel;
        const by = py * pixel;
        const bw = w * pixel;
        const bh = h * pixel;
        ctx.fillStyle = rgba(col);
        ctx.fillRect(cx + bx, cy - by - bh, bw, bh);
    };

    const cream = C(0xfffef8);
    const creamShadow = C(0xe8e4dc);
    const icing = C(0xffffff);
    const plate = C(0xc8c0b8);

    put(-9, 4, 18, 2, plate);
    put(-8, 2, 16, 3, creamShadow);
    put(-8, 2, 16, 2, cream);
    put(-7, -1, 14, 4, creamShadow);
    put(-7, -1, 14, 3, cream);
    put(-7, -1, 14, 1, icing);
    put(-6, -5, 12, 5, creamShadow);
    put(-6, -5, 12, 4, cream);
    put(-6, -5, 12, 1, icing);
    put(-5, -9, 10, 5, creamShadow);
    put(-5, -9, 10, 4, cream);
    put(-5, -9, 10, 1, icing);
    put(-4, -11, 3, 2, C(0xd82028));
    put(-1, -12, 3, 3, C(0xe02030));
    put(1, -11, 3, 2, C(0xc01828));
    put(-2, -10, 2, 2, C(0x208040));
    put(2, -10, 2, 2, C(0x208040));
    put(-5, -8, 2, 2, C(0xf0c820));
    put(3, -9, 2, 2, C(0xf8d030));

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


import { Color, Graphics } from 'cc';

const C = (hex: number, a = 255) => {
    return new Color((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a);
};

function lerpColor(a: Color, b: Color, t: number): Color {
    return new Color(
        Math.round(a.r + (b.r - a.r) * t),
        Math.round(a.g + (b.g - a.g) * t),
        Math.round(a.b + (b.b - a.b) * t),
        Math.round(a.a + (b.a - a.a) * t),
    );
}

export enum FlyVisualKind {
    Normal = 0,
    StealthHidden = 1,
    StealthRevealed = 2,
    SplitMother = 3,
    SplitChild = 4,
}

export function drawFlyPixels(g: Graphics, kind: FlyVisualKind, pixel = 3) {
    g.clear();
    const put = (gx: number, gy: number, col: Color) => {
        g.fillColor = col;
        g.rect(gx * pixel - 12 * pixel, gy * pixel - 8 * pixel, pixel, pixel);
        g.fill();
    };

    let body = 0x6a6a6a;
    let wing = 0x9e9e9e;
    let eye = 0x1a1a1a;
    let accent = 0x4a4a4a;

    if (kind === FlyVisualKind.StealthHidden) {
        body = 0x6a8a6a;
        wing = 0x8aaa8a;
        accent = 0x4a6a4a;
    } else if (kind === FlyVisualKind.StealthRevealed) {
        body = 0x18a018;
        wing = 0x28c828;
        eye = 0x0a0a0a;
        accent = 0x0a700a;
    } else if (kind === FlyVisualKind.SplitMother) {
        body = 0x6a1818;
        wing = 0x8a2828;
        eye = 0x0a0a0a;
        accent = 0x4a1010;
    } else if (kind === FlyVisualKind.SplitChild) {
        body = 0x3a7aaa;
        wing = 0x5a9acc;
        eye = 0x0a1a2a;
        accent = 0x2a5a8a;
    }

    if (kind === FlyVisualKind.StealthRevealed) {
        const pat = [
            '  GGGGGG  ',
            ' GGGGGGGG ',
            'GGeeGGeeGG',
            'GGGGGGGGGG',
            ' GGGGGGGG ',
            '  WWGGWW  ',
        ];
        for (let y = 0; y < pat.length; y++) {
            const row = pat[y];
            for (let x = 0; x < row.length; x++) {
                const ch = row[x];
                if (ch === ' ') continue;
                let c = body;
                if (ch === 'e') c = eye;
                if (ch === 'W') c = wing;
                put(x, y, C(c));
            }
        }
        return;
    }

    const pat =
        kind === FlyVisualKind.SplitMother
            ? [
                  '  WWWWWW  ',
                  ' WWBBBBWW ',
                  'WBBeeBBWW',
                  'WBBBBBBWW',
                  ' WWBBBBWW ',
                  '  WWWWWW  ',
              ]
            : [
                  '  WWWW  ',
                  ' WWBBWW ',
                  'WBBeeBBW',
                  ' WBBBBW ',
                  ' WWBBWW ',
                  '  WWWW  ',
              ];

    for (let y = 0; y < pat.length; y++) {
        const row = pat[y];
        for (let x = 0; x < row.length; x++) {
            const ch = row[x];
            if (ch === ' ') continue;
            let c = body;
            if (ch === 'W') c = wing;
            if (ch === 'e') c = eye;
            if (ch === 'B') c = accent;
            put(x, y, C(c));
        }
    }
}

export function drawCakePixels(g: Graphics, pixel = 4) {
    g.clear();
    const put = (cx: number, cy: number, w: number, h: number, col: Color) => {
        g.fillColor = col;
        g.rect(cx * pixel, cy * pixel, w * pixel, h * pixel);
        g.fill();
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
}

function fillPx(g: Graphics, x: number, y: number, w: number, h: number, col: Color) {
    g.fillColor = col;
    g.rect(x, y, w, h);
    g.fill();
}

export function drawGardenBackdrop(g: Graphics, halfW: number, halfH: number, ps = 5) {
    g.clear();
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
        g.fillColor = lerpColor(skyB, skyA, t * 0.9);
        g.rect(ox, y0, W, y1 - y0 + 0.5);
        g.fill();
    }

    fillPx(g, ox, yHillTop - 28, W, 28, hillDark);
    fillPx(g, ox + 80, yHillTop - 18, W - 160, 14, hill);

    const cols = Math.ceil(W / ps);
    const rows = Math.ceil((ySkyBottom - oy) / ps);
    for (let r = 0; r < rows; r++) {
        const gy = oy + r * ps;
        if (gy >= ySkyBottom) break;
        for (let c = 0; c < cols; c++) {
            const gx = ox + c * ps;
            const alt = (c + r) % 2 === 0;
            g.fillColor = alt ? grassL : grassD;
            g.rect(gx, gy, ps + 0.5, ps + 0.5);
            g.fill();
        }
    }

    let py = oy + ps * 4;
    while (py < ySkyBottom - ps * 6) {
        const prog = (py - oy) / (ySkyBottom - oy);
        const halfPw = ps * (2 + prog * 7);
        for (let px = -halfPw; px <= halfPw; px += ps) {
            const cob = (Math.floor(px / ps) + Math.floor(py / ps) * 2) % 3 === 0 ? pathDark : path;
            g.fillColor = cob;
            g.rect(px, py, ps + 0.5, ps + 0.5);
            g.fill();
        }
        py += ps;
    }

    const hx = ox + 48;
    const hy = ySkyBottom - ps * 22;
    fillPx(g, hx, hy, 56, 36, wall);
    fillPx(g, hx, hy + 34, 56, 4, wallD);
    fillPx(g, hx, hy, 56, 4, wallD);
    fillPx(g, hx, hy, 4, 36, wallD);
    fillPx(g, hx + 52, hy, 4, 36, wallD);
    fillPx(g, hx + 18, hy + 14, 12, 16, C(0x4068a0));
    fillPx(g, hx + 22, hy + 18, 4, 8, C(0xa8d0f8));
    fillPx(g, hx + 38, hy + 14, 12, 16, C(0x4068a0));
    fillPx(g, hx + 42, hy + 18, 4, 8, C(0xa8d0f8));
    fillPx(g, hx + 8, hy - 32, 40, 28, roof);
    fillPx(g, hx + 8, hy - 32, 40, 8, roofD);
    fillPx(g, hx + 22, hy - 8, 12, 8, C(0x382018));

    const tx = ox + W - 120;
    const ty = ySkyBottom - ps * 18;
    fillPx(g, tx + 10, ty + 32, 8, 28, wood);
    fillPx(g, tx + 4, ty + 8, 20, 26, leaf);
    fillPx(g, tx, ty + 4, 28, 14, leafL);
    fillPx(g, tx + 8, ty, 12, 8, leafL);

    fillPx(g, tx - 52, ty + 36, 8, 24, woodL);
    fillPx(g, tx - 58, ty + 10, 22, 28, leaf);
    fillPx(g, tx - 64, ty + 4, 32, 16, leafL);

    for (let i = 0; i < 24; i++) {
        const fx = ox + 30 + ((i * 73) % Math.floor(W - 160));
        const fy = oy + 20 + ((i * 41) % Math.floor(ySkyBottom - oy - 80));
        if (fx > ox + W * 0.42 && fx < ox + W * 0.58) continue;
        const pet = i % 3;
        g.fillColor = pet === 0 ? flowerR : pet === 1 ? flowerY : flowerW;
        g.rect(fx, fy, ps, ps);
        g.fill();
        g.fillColor = C(0x208030);
        g.rect(fx + ps * 0.2, fy + ps * 0.6, ps * 0.6, ps);
        g.fill();
    }

    for (let fx = ox + 24; fx < ox + W - 24; fx += 36) {
        if (fx > ox + W * 0.46 && fx < ox + W * 0.54) continue;
        fillPx(g, fx, ySkyBottom - 8, 6, 16, fence);
        fillPx(g, fx - 4, ySkyBottom - 8, 14, 5, fence);
    }
}

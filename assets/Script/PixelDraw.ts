
import { Color, Graphics } from 'cc';

const C = (hex: number, a = 255) => {
    return new Color((hex >> 16) & 255, (hex >> 8) & 255, hex & 255, a);
};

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

    const rows: string[] = [];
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
                if (ch === 'G') c = body;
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

    put(-8, -2, 16, 4, C(0xd4a574));
    put(-7, -5, 14, 4, C(0xf8e8c8));
    put(-6, -8, 12, 4, C(0xffb6c8));
    put(-5, -10, 10, 3, C(0xffffff));
    put(-1, -12, 3, 2, C(0xe81828));
    put(-6, -1, 12, 2, C(0x8b5a2b));
    put(-7, 1, 14, 2, C(0x6a4a2a));
}

export function drawTableBackdrop(g: Graphics, halfW: number, halfH: number, tile = 12) {
    g.clear();
    const c0 = C(0xc8d8a8);
    const c1 = C(0xb0c898);
    const cBorder = C(0x385028);
    const cInner = C(0xe8f0c8);

    g.fillColor = cInner;
    g.rect(-halfW, -halfH, halfW * 2, halfH * 2);
    g.fill();

    const ox = -halfW + 8;
    const oy = -halfH + 8;
    const iw = halfW * 2 - 16;
    const ih = halfH * 2 - 16;
    for (let y = 0; y < ih; y += tile) {
        for (let x = 0; x < iw; x += tile) {
            g.fillColor = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? c0 : c1;
            g.rect(ox + x, oy + y, tile, tile);
            g.fill();
        }
    }

    const bw = 4;
    g.fillColor = cBorder;
    g.rect(-halfW, -halfH, halfW * 2, bw);
    g.fill();
    g.rect(-halfW, halfH - bw, halfW * 2, bw);
    g.fill();
    g.rect(-halfW, -halfH, bw, halfH * 2);
    g.fill();
    g.rect(halfW - bw, -halfH, bw, halfH * 2);
    g.fill();

    g.fillColor = C(0x283818);
    g.rect(-halfW - 2, -halfH - 2, halfW * 2 + 4, 2);
    g.fill();
    g.rect(-halfW - 2, halfH, halfW * 2 + 4, 2);
    g.fill();
    g.rect(-halfW - 2, -halfH - 2, 2, halfH * 2 + 4);
    g.fill();
    g.rect(halfW, -halfH - 2, 2, halfH * 2 + 4);
    g.fill();
}

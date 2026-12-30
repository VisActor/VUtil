import { ColorUtil } from '../../src';

describe('parseColorString', () => {
  it('parseColorString("transparent") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('transparent');
    expect(color).toBeDefined();
  });

  it('parseColorString("transparent") should return not RGB color', () => {
    const color = ColorUtil.Color.parseColorString('any');
    expect(color).toBeUndefined();
  });

  it('parseColorString("#ff73") should return not RGB color', () => {
    const color = ColorUtil.Color.parseColorString('#ff73');
    expect(color).toBeNull();
  });

  it('parseColorString("#ff7") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('#ff7');
    expect(color).toBeDefined();
  });

  it('parseColorString("rgba(233, 255, 0)") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('rgba(233, 255, 0)');
    expect(color).toBeDefined();
  });

  it('parseColorString("hsl(0, 100%, 50%)") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('hsl(0, 100%, 50%)');
    expect(color).toBeDefined();
    expect(color?.formatHex()).toBe('#ff0000');
  });

  it('parseColorString("hsla(0, 100%, 50%, 0.5)") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('hsla(0, 100%, 50%, 0.5)');
    expect(color).toBeDefined();
    expect(color?.formatHex()).toBe('#ff000080');

    expect(color?.formatHsl()).toBe('hsla(0,100%,50%,0.5)');
  });

  it('parseColorString("#4284FF") should return RGB color', () => {
    const color = ColorUtil.Color.parseColorString('#4284FF');
    expect(color).toBeDefined();
    expect(color?.formatHex()).toBe('#4284ff');

    expect(color?.formatHsl()).toBe('hsl(219,100%,62.9%)');
  });

  it('parseColorString should parse oklch() sRGB primaries and endpoints', () => {
    expect(ColorUtil.Color.parseColorString('oklch(0 0 0)')?.formatHex()).toBe('#000000');
    expect(ColorUtil.Color.parseColorString('oklch(1 0 0)')?.formatHex()).toBe('#ffffff');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.86644 0.294827 142.495339)')?.formatHex()).toBe('#00ff00');
    expect(ColorUtil.Color.parseColorString('oklch(0.452014 0.313214 264.052021)')?.formatHex()).toBe('#0000ff');
    expect(ColorUtil.Color.parseColorString('oklch(0.623083 0.188015 259.815)')?.formatHex()).toBe('#3b82f6');
    expect(ColorUtil.Color.parseColorString('oklch(0.618726 0.206728 259.232)')?.formatHex()).toBe('#2b7fff');
    expect(ColorUtil.Color.parseColorString('  OKLCH( 0.627955   0.257683   29.233885 )  ')?.formatHex()).toBe(
      '#ff0000'
    );
    expect(ColorUtil.Color.parseColorString('oklch(.627955 .257683 2.9233885e1)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(+0.627955 +0.257683 +29.233885 / +0.5)')?.formatHex()).toBe(
      '#ff000080'
    );
    expect(ColorUtil.Color.parseColorString('OKLCH(62.7955% 64.42075% 29.233885DEG / 50%)')?.formatHex()).toBe(
      '#ff000080'
    );
    const negZero = ColorUtil.Color.parseColorString('oklch(-0 0 -0 / -0)');
    expect(negZero?.r).toBe(0);
    expect(negZero?.g).toBe(0);
    expect(negZero?.b).toBe(0);
    expect(negZero?.opacity).toBe(0);
  });

  it('parseColorString should parse oklch() percentage lightness and chroma', () => {
    expect(ColorUtil.Color.parseColorString('oklch(0% 0% 0)')?.formatHex()).toBe('#000000');
    expect(ColorUtil.Color.parseColorString('oklch(100% 0% 0)')?.formatHex()).toBe('#ffffff');
    expect(ColorUtil.Color.parseColorString('oklch(62.7955% 64.42075% 29.233885)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(62.3083% 47.0037% 259.815)')?.formatHex()).toBe('#3b82f6');
  });

  it('parseColorString should parse oklch() hue units and wrapped angles', () => {
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885deg)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 0.5102275rad)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 32.48209grad)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 0.081205turn)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 -330.766115deg)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 389.233885deg)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 1.081205turn)')?.formatHex()).toBe('#ff0000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 -0.918795turn)')?.formatHex()).toBe('#ff0000');
  });

  it('parseColorString should parse oklch() optional alpha as number or percentage', () => {
    const halfNum = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / 0.5)');
    expect(halfNum?.formatHex()).toBe('#ff000080');
    expect(halfNum?.opacity).toBeCloseTo(0.5);

    const halfPct = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / 50%)');
    expect(halfPct?.formatHex()).toBe('#ff000080');
    expect(halfPct?.opacity).toBeCloseTo(0.5);

    const compact = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885/0.25)');
    expect(compact?.formatRgb()).toBe('rgba(255,0,0,0.25)');
    expect(compact?.opacity).toBeCloseTo(0.25);

    const zeroAlpha = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / 0)');
    expect(zeroAlpha?.opacity).toBe(0);

    const clampedHigh = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / 150%)');
    expect(clampedHigh?.opacity).toBe(1);

    const clampedLow = ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / -0.5)');
    expect(clampedLow?.opacity).toBe(0);
  });

  it('parseColorString should handle oklch() none keyword, clamping, and out-of-gamut colors safely', () => {
    const achromatic = ColorUtil.Color.parseColorString('oklch(0.5 0 none)');
    expect(achromatic).toBeDefined();
    expect(achromatic?.r).toBe(achromatic?.g);
    expect(achromatic?.g).toBe(achromatic?.b);
    expect(achromatic?.opacity).toBe(1);

    expect(ColorUtil.Color.parseColorString('oklch(none 0 0)')?.formatHex()).toBe('#000000');
    expect(ColorUtil.Color.parseColorString('oklch(0.627955 0.257683 29.233885 / none)')?.opacity).toBe(0);

    expect(ColorUtil.Color.parseColorString('oklch(1.5 0 0)')?.formatHex()).toBe('#ffffff');
    expect(ColorUtil.Color.parseColorString('oklch(-0.5 0 0)')?.formatHex()).toBe('#000000');

    const negChroma = ColorUtil.Color.parseColorString('oklch(0.5 -0.2 120)');
    const zeroChroma = ColorUtil.Color.parseColorString('oklch(0.5 0 120)');
    expect(negChroma?.formatRgb()).toBe(zeroChroma?.formatRgb());

    const outOfGamut = ColorUtil.Color.parseColorString('oklch(0.7 0.4 150)');
    expect(outOfGamut).toBeDefined();
    expect(Number.isNaN(outOfGamut?.r)).toBe(false);
    expect(Number.isNaN(outOfGamut?.g)).toBe(false);
    expect(Number.isNaN(outOfGamut?.b)).toBe(false);
    expect(outOfGamut!.r).toBeGreaterThanOrEqual(0);
    expect(outOfGamut!.r).toBeLessThanOrEqual(255);
    expect(outOfGamut!.g).toBeGreaterThanOrEqual(0);
    expect(outOfGamut!.g).toBeLessThanOrEqual(255);
    expect(outOfGamut!.b).toBeGreaterThanOrEqual(0);
    expect(outOfGamut!.b).toBeLessThanOrEqual(255);
  });

  it('Color constructor should accept oklch() without falling back to white', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const color = new ColorUtil.Color('oklch(0.627955 0.257683 29.233885 / 0.5)');
    expect(warnSpy).not.toHaveBeenCalled();
    expect(color.toRGBA()).toBe('rgba(255,0,0,0.5)');
    expect(color.toHex()).toBe('#ff000080');
    warnSpy.mockRestore();
  });

  it('parseColorString should return undefined for malformed oklch() strings without throwing', () => {
    const malformed = [
      'oklch()',
      'oklch(   )',
      'oklch(0.5 0.1)',
      'oklch(0.5 0.1 120 0.5)',
      'oklch(0.5, 0.1, 120)',
      'oklch(0.5 0.1 120%)',
      'oklch(0.5 0.1 120px)',
      'oklch(0.5px 0.1 120)',
      'oklch(0.5 0.1deg 120)',
      'oklch(0.5 0.1 120 /)',
      'oklch(0.5 0.1 120 / 0.5 0.2)',
      'oklch(0.5 0.1 120 / 0.5 / 0.2)',
      'oklch(0.5 0.1 120 / 0.5px)',
      'oklch(0.5 0.1 120',
      'oklch(0.5 0.1 120) extra',
      'oklch(foo bar baz)',
      'oklch(NaN 0.1 120)',
      'oklch(Infinity 0.1 120)',
      'oklch(0.5 0.1 120.)'
    ];

    malformed.forEach(input => {
      expect(() => ColorUtil.Color.parseColorString(input)).not.toThrow();
      expect(ColorUtil.Color.parseColorString(input)).toBeUndefined();
    });
  });
});

describe('setHsl', () => {
  it('set Hue', () => {
    const color = new ColorUtil.Color('#ff0000');

    expect(color.toHsl()).toBe('hsl(0,100%,50%)');

    expect(color.setHsl(120).toHsl()).toBe('hsl(120,100%,50%)');

    expect(color.setHsl(null, null, 0.26).toHsl()).toBe('hsl(120,100%,26.1%)');
  });
});

import { Matrix } from '../../src/index';

describe('Matrix.toTransformAttrs', () => {
  it('keeps the remaining axis when one scale is zero', () => {
    for (const [sx, sy] of [
      [0, 2],
      [3, 0],
      [0, 0]
    ]) {
      for (const deg of [-135, -45, 0, 45, 135, 180]) {
        const input = new Matrix()
          .translate(4, -8)
          .rotate((deg * Math.PI) / 180)
          .scale(sx, sy);
        const attrs = input.toTransformAttrs();

        expect(attrs.skewX).toBe(0);
        expect(attrs.skewY).toBe(0);
        const output = new Matrix()
          .translate(attrs.x, attrs.y)
          .rotate((attrs.rotateDeg * Math.PI) / 180)
          .scale(attrs.scaleX, attrs.scaleY);
        for (const key of ['a', 'b', 'c', 'd', 'e', 'f'] as const) {
          expect(output[key]).toBeCloseTo(input[key]);
        }
      }
    }
  });

  it('preserves a horizontal second column with either sign', () => {
    expect(new Matrix(0, 0, 2, 0).toTransformAttrs().rotateDeg).toBeCloseTo(-90);
    expect(new Matrix(0, 0, -2, 0).toTransformAttrs().rotateDeg).toBeCloseTo(90);
  });
});

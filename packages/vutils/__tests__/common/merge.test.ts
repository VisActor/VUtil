import { baseMerge, cloneDeep, merge } from '../../src';

describe('merge', () => {
  afterEach(() => {
    delete (Object.prototype as any).polluted;
    delete (Object.prototype as any).enableHtmlAttribute;
  });
  it('should merge `source` into `object`', function () {
    const names = {
      line: {
        style: {
          lineWidth: 1,
          lineDash: [2, 2]
        }
      }
    };

    const ages = {
      line: {
        x: 10,
        y: 10
      }
    };

    const heights = {
      point: {
        shape: 'circle'
      },
      line: {
        style: {
          lineDash: [2, 5]
        }
      }
    };

    const expected = {
      line: {
        x: 10,
        y: 10,
        style: {
          lineWidth: 1,
          lineDash: [2, 5]
        }
      },
      point: {
        shape: 'circle'
      }
    };
    const result = merge({}, names, ages, heights);

    expect(names).toEqual({
      line: {
        style: {
          lineWidth: 1,
          lineDash: [2, 2]
        }
      }
    });

    expect(result).toEqual(expected);
  });
  it('null value in target should not throw error', function () {
    const target: any = {
      style: {
        stroke: null
      }
    };

    const source = {
      style: {
        stroke: { type: 'palette', key: 'color1' }
      }
    };

    const expected = {
      style: {
        stroke: { type: 'palette', key: 'color1' }
      }
    };

    const result = merge(target, source);

    expect(result).toEqual(expected);
  });

  it('should not pollute Object.prototype via __proto__ or constructor.prototype', function () {
    const payload = JSON.parse(
      '{"__proto__":{"polluted":true},"constructor":{"prototype":{"enableHtmlAttribute":true}},"safe":1}'
    );

    const merged = merge({}, payload);
    expect(merged.safe).toBe(1);
    expect(({} as any).polluted).toBeUndefined();
    expect(({} as any).enableHtmlAttribute).toBeUndefined();

    const baseTarget: any = {};
    baseMerge(baseTarget, payload, true, true);
    expect(baseTarget.safe).toBe(1);
    expect(({} as any).polluted).toBeUndefined();
    expect(({} as any).enableHtmlAttribute).toBeUndefined();
  });

  it('cloneDeep should ignore __proto__ keys', function () {
    const payload = JSON.parse('{"__proto__":{"polluted":true},"a":1}');
    const cloned = cloneDeep(payload);

    expect(cloned.a).toBe(1);
    expect(cloned.polluted).toBeUndefined();
    expect(Object.getPrototypeOf(cloned)).toBe(Object.prototype);
    expect(({} as any).polluted).toBeUndefined();
  });
});

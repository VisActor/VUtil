import { baseMerge, clone, cloneDeep, isArrayLike, merge } from '../../src';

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
    expect(merged.constructor).toEqual({ prototype: { enableHtmlAttribute: true } });
    expect(({} as any).polluted).toBeUndefined();
    expect(({} as any).enableHtmlAttribute).toBeUndefined();

    const baseTarget: any = {};
    baseMerge(baseTarget, payload, true, true);
    expect(baseTarget.safe).toBe(1);
    expect(baseTarget.constructor).toEqual({ prototype: { enableHtmlAttribute: true } });
    expect(({} as any).polluted).toBeUndefined();
    expect(({} as any).enableHtmlAttribute).toBeUndefined();
  });

  it('should preserve own constructor and prototype business fields in deep merge', function () {
    const spec = {
      data: [
        {
          id: 'table',
          values: [{ prototype: 'A', constructor: 'B', amount: 1 }]
        }
      ]
    };

    const result: any = {};
    baseMerge(result, spec, true, true);
    baseMerge(result, { width: 400 }, true, true);

    expect(result.width).toBe(400);
    expect(result.data[0].values).toEqual([{ prototype: 'A', constructor: 'B', amount: 1 }]);
    expect(({} as any).prototype).toBeUndefined();
  });

  it('baseMerge default array mode should handle missing and inherited target arrays safely', function () {
    expect(isArrayLike(undefined)).toBe(false);
    expect(isArrayLike(null)).toBe(false);

    const missingTarget: any = {};
    const sourceA = { colors: ['green'] };
    baseMerge(missingTarget, sourceA);
    expect(missingTarget.colors).toEqual(['green']);
    expect(missingTarget.colors).not.toBe(sourceA.colors);
    missingTarget.colors.push('blue');
    expect(sourceA.colors).toEqual(['green']);

    const proto = { colors: ['red'] };
    const inheritedTarget: any = Object.create(proto);
    const sourceB = { colors: ['green'] };
    expect(() => baseMerge(inheritedTarget, sourceB)).not.toThrow();
    expect(inheritedTarget.colors).toEqual(['green']);
    expect(Object.prototype.hasOwnProperty.call(inheritedTarget, 'colors')).toBe(true);
    expect(proto.colors).toEqual(['red']);
    expect(sourceB.colors).toEqual(['green']);
    expect(inheritedTarget.colors).not.toBe(sourceB.colors);
  });

  it('cloneDeep and clone should ignore __proto__ keys while copying normal fields', function () {
    const payload = JSON.parse('{"__proto__":{"polluted":true},"a":1,"nested":{"b":2}}');
    const clonedDeep = cloneDeep(payload);

    expect(clonedDeep.a).toBe(1);
    expect(clonedDeep.nested).toEqual({ b: 2 });
    expect(clonedDeep.polluted).toBeUndefined();
    expect(Object.getPrototypeOf(clonedDeep)).toBe(Object.prototype);
    expect(({} as any).polluted).toBeUndefined();

    const cloned = clone(payload, false, 3);
    expect(cloned).not.toBe(payload);
    expect(cloned.a).toBe(1);
    expect(cloned.nested).toEqual({ b: 2 });
    expect(cloned.nested).not.toBe(payload.nested);
    expect(cloned.polluted).toBeUndefined();
    expect(Object.getPrototypeOf(cloned)).toBe(Object.prototype);
    expect(({} as any).polluted).toBeUndefined();
  });
});

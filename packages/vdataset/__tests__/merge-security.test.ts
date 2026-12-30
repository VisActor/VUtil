import { DataSet, DataView, dsvParser } from '../src';
import { mergeDeepImmer } from '../src/utils/js';

describe('vdataset merge security', () => {
  afterEach(() => {
    delete (Object.prototype as any).enableHtmlAttribute;
    delete (Object.prototype as any).polluted;
  });

  it('mergeDeepImmer should prevent prototype pollution while preserving own constructor and prototype fields', () => {
    const payload = JSON.parse(
      '{"delimiter":",","constructor":{"prototype":{"enableHtmlAttribute":true}},"__proto__":{"polluted":true}}'
    );

    const merged = mergeDeepImmer({ delimiter: ',' }, payload);

    expect(merged.delimiter).toBe(',');
    expect(merged.constructor).toEqual({ prototype: { enableHtmlAttribute: true } });
    expect(({} as any).enableHtmlAttribute).toBeUndefined();
    expect(({} as any).polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'enableHtmlAttribute')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(Object.prototype, 'polluted')).toBe(false);
  });

  it('dsvParser should not pollute Object.prototype via options', () => {
    const dataSet = new DataSet();
    dataSet.registerParser('dsv', dsvParser);
    const dataView = new DataView(dataSet, { name: 'dsv-security' });

    const options = JSON.parse(
      '{"delimiter":",","constructor":{"prototype":{"enableHtmlAttribute":true}},"__proto__":{"polluted":true}}'
    );
    dataView.parse('x,y\nA,1\nB,2\n', {
      type: 'dsv',
      options
    });

    expect(dataView.latestData.length).toEqual(2);
    expect(dataView.latestData[0]).toEqual({ x: 'A', y: '1' });
    expect(dataView.latestData[1]).toEqual({ x: 'B', y: '2' });
    expect(({} as any).enableHtmlAttribute).toBeUndefined();
    expect(({} as any).polluted).toBeUndefined();
  });

  it('DataView.setFields should preserve own prototype and constructor field configs', () => {
    const dataSet = new DataSet();
    const dataView = new DataView(dataSet, { name: 'fields-preserve' });

    dataView.parse([
      { prototype: 'A', constructor: 'C1', value: 1 },
      { prototype: 'B', constructor: 'C2', value: 2 }
    ]);
    dataView.setFields(
      {
        prototype: { type: 'ordinal', domain: ['A'] }
      },
      true
    );
    dataView.reRunAllTransform();

    expect(dataView.latestData).toEqual([{ prototype: 'A', constructor: 'C1', value: 1 }]);
    expect(({} as any).prototype).toBeUndefined();
  });
});

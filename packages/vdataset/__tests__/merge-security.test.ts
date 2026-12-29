import { DataSet, DataView, dsvParser } from '../src';
import { mergeDeepImmer } from '../src/utils/js';

describe('vdataset merge security', () => {
  afterEach(() => {
    delete (Object.prototype as any).enableHtmlAttribute;
    delete (Object.prototype as any).polluted;
  });

  it('mergeDeepImmer should ignore constructor.prototype and __proto__ keys', () => {
    const payload = JSON.parse(
      '{"delimiter":",","constructor":{"prototype":{"enableHtmlAttribute":true}},"__proto__":{"polluted":true}}'
    );

    const merged = mergeDeepImmer({ delimiter: ',' }, payload);

    expect(merged.delimiter).toBe(',');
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
});

import { BandScale } from '../src/band-scale';
import { PointScale } from '../src/point-scale';

test('scalePoint() has the expected defaults', function () {
  const s = new PointScale();
  expect(s.domain()).toEqual([]);
  expect(s.range()).toEqual([0, 1]);
  expect(s.bandwidth()).toBe(0);
  expect(s.step()).toBe(1);
  expect(s.round()).toBe(false);
  expect(s.padding()).toBe(0);
  expect(s.align()).toBe(0.5);
});

test('scalePoint() does not expose paddingInner and paddingOuter', function () {
  const s = new PointScale();
  expect(s.paddingInner).toBe(undefined);
  expect(s.paddingOuter).toBe(undefined);
});

test('scalePoint() is similar to scaleBand().paddingInner(1)', function () {
  const p = new PointScale().domain(['foo', 'bar']).range([0, 960]);
  const b = new BandScale().domain(['foo', 'bar']).range([0, 960]).paddingInner(1);

  expect(p.domain().map(p.scale.bind(p))).toEqual(b.domain().map(b.scale.bind(b)));
  expect(p.bandwidth()).toBe(b.bandwidth());
  expect(p.step()).toBe(b.step());
});

test('point.padding(p) sets the band outer padding to p', function () {
  const p = new PointScale().domain(['foo', 'bar']).range([0, 960]).padding(0.5);
  const b = new BandScale().domain(['foo', 'bar']).range([0, 960]).paddingInner(1).paddingOuter(0.5);
  expect(p.domain().map(p.scale.bind(p))).toEqual(b.domain().map(b.scale.bind(b)));
  expect(p.bandwidth()).toBe(b.bandwidth());
  expect(p.step()).toBe(b.step());
});

test('point.clone() preserves point padding and positions independently', function () {
  const original = new PointScale().domain(['foo', 'bar', 'baz']).range([97, 3]).padding(0.25).align(0.3).round(true);
  const copy = original.clone();

  expect(copy).toBeInstanceOf(PointScale);
  expect(copy.type).toBe(original.type);
  expect(copy.padding()).toBe(0.25);
  expect(copy.paddingInner).toBeUndefined();
  expect(copy.paddingOuter).toBeUndefined();
  expect(copy.step()).toBe(original.step());
  expect(copy.domain().map(copy.scale.bind(copy))).toEqual(original.domain().map(original.scale.bind(original)));

  copy.padding(0.75);
  copy.domain(['bar', 'baz']);
  expect(copy.bandwidth()).toBe(0);
  expect(original.padding()).toBe(0.25);
  expect(original.domain()).toEqual(['foo', 'bar', 'baz']);
});

test('point.clone() retains a restricted range and specified positions', function () {
  const original = new PointScale().domain(['a', 'b', 'c']).range([0, 60]).rangeFactor([0.25, 0.75]);
  original.specified({ b: 17 });
  const copy = original.clone();
  expect(copy.rangeFactor()).toEqual([0.25, 0.75]);
  expect(copy.scale('a')).toBe(original.scale('a'));
  expect(copy.scale('b')).toBe(17);
  copy.specified({ b: 32 });
  expect(original.scale('b')).toBe(17);
});

test('point.clone() copies default settings', function () {
  const s = new PointScale().clone();
  expect(s.domain()).toEqual([]);
  expect(s.range()).toEqual([0, 1]);
  expect(s.bandwidth()).toBe(0);
  expect(s.step()).toBe(1);
  expect(s.round()).toBe(false);
  expect(s.padding()).toBe(0);
  expect(s.align()).toBe(0.5);
});

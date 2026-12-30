/* eslint-disable @typescript-eslint/ban-types */
import { cloneDeep, isObject } from '@visactor/vutils';

const hasOwn = Object.prototype.hasOwnProperty;

function isPrototypeObject(value: any): boolean {
  const Ctor = value && value.constructor;
  const proto = (typeof Ctor === 'function' && Ctor.prototype) || Object.prototype;
  return value === proto;
}

/**
 * 深拷贝
 * @param target 目标对象
 * @param sources 来源对象
 * @returns
 */
export const mergeDeepImmer = function (target: Object, ...sources: Array<Object>) {
  return mergeOption(cloneDeep(target), ...sources);
};

function _mergeOptionDeep(target: Object, source: Object, key: string) {
  if (key === '__proto__') {
    return;
  }
  const sourceValue = source[key];
  if (sourceValue === undefined) {
    target[key] = null; // undefined 转为 null 并且也覆盖
  } else if (typeof sourceValue === 'object' && sourceValue !== null) {
    if (
      !hasOwn.call(target, key) ||
      typeof target[key] !== 'object' ||
      target[key] === null ||
      isPrototypeObject(target[key])
    ) {
      target[key] = {};
    }
    for (const _key of Object.keys(sourceValue)) {
      _mergeOptionDeep(target[key], sourceValue, _key);
    }
  } else {
    // 其余类型全部替换
    target[key] = sourceValue;
  }
}

function _mergeOptionBase(target: Object, source: Object) {
  if (!isObject(source)) {
    return;
  }
  if (target === source) {
    return;
  }
  for (const key of Object.keys(source)) {
    _mergeOptionDeep(target, source, key);
  }
}

function mergeOption(target: Object, ...sources: Array<Object>): any {
  if (!target) {
    target = {};
  }
  let sourceIndex = -1;
  const length = sources.length;
  while (++sourceIndex < length) {
    const source = sources[sourceIndex];
    _mergeOptionBase(target, source);
  }
  return target;
}

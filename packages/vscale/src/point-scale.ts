import { ScaleEnum } from './type';
import { BandScale } from './band-scale';
import type { DiscreteScaleType, IBandLikeScale } from './interface';

export class PointScale extends BandScale implements IBandLikeScale {
  readonly type: DiscreteScaleType = ScaleEnum.Point;
  protected _padding = 0;

  constructor(slience?: boolean) {
    super(false);
    this.paddingInner(1, slience);
    this.padding = this.paddingOuter;
    this.paddingInner = undefined;
    this.paddingOuter = undefined;
  }

  clone(): PointScale {
    // Point scales expose outer padding as padding() and keep inner padding fixed at 1.
    const copy = new PointScale(true)
      .domain(this._domain, true)
      .range(this._range, true)
      .round(this._round, true)
      .padding(this._paddingOuter, true)
      .align(this._align, true)
      .bandwidth(this._userBandwidth ?? 'auto', true)
      .maxBandwidth(this._maxBandwidth ?? 'auto', true)
      .minBandwidth(this._minBandwidth ?? 'auto', true)
      .unknown(this._unknown);

    if (this._specified) {
      copy.specified(this._specified);
    }
    if (this.rangeFactor()) {
      copy.rangeFactor([this._rangeFactorStart, this._rangeFactorEnd], true);
    }
    if (this._fishEyeOptions) {
      copy.fishEye({ ...this._fishEyeOptions }, true);
    }
    return copy.rescale();
  }
}

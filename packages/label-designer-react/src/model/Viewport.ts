import {batch, define, observable} from "@formily/reactive";
import {clamp} from "lodash-es";
import {PX_PER_MM} from "../util/unit-utils";

const MIN_SCALE = PX_PER_MM * 0.1
const MAX_SCALE = PX_PER_MM * 20
const ZOOM_STEP = 1.25
/** 标尺占用的像素 */
export const RULER_SIZE = 20
const FIT_PADDING = 32

/** 画布视口：scale 为每毫米像素数，x/y 为标签原点在画布上的像素位置 */
export class Viewport {
  scale = PX_PER_MM
  x = RULER_SIZE + FIT_PADDING
  y = RULER_SIZE + FIT_PADDING
  width = 0
  height = 0

  constructor() {
    define(this, {
      scale: observable.ref,
      x: observable.ref,
      y: observable.ref,
      width: observable.ref,
      height: observable.ref,
    })
  }

  /** 缩放百分比，100 表示屏幕上的标称物理尺寸 */
  get percent() {
    return Math.round(this.scale / PX_PER_MM * 100)
  }

  resize(width: number, height: number) {
    batch(() => {
      this.width = width
      this.height = height
    })
  }

  pan(dx: number, dy: number) {
    batch(() => {
      this.x += dx
      this.y += dy
    })
  }

  /** 以画布上某个像素点为中心缩放，默认画布中心 */
  zoomTo(scale: number, center = {x: this.width / 2, y: this.height / 2}) {
    const next = clamp(scale, MIN_SCALE, MAX_SCALE)
    const ratio = next / this.scale
    batch(() => {
      this.x = center.x - (center.x - this.x) * ratio
      this.y = center.y - (center.y - this.y) * ratio
      this.scale = next
    })
  }

  zoomIn() {
    this.zoomTo(this.scale * ZOOM_STEP)
  }

  zoomOut() {
    this.zoomTo(this.scale / ZOOM_STEP)
  }

  /** 缩放并居中，使指定尺寸（mm）完整可见 */
  fit(w: number, h: number) {
    if (!this.width || !this.height || !w || !h) return
    const availableWidth = this.width - RULER_SIZE - FIT_PADDING * 2
    const availableHeight = this.height - RULER_SIZE - FIT_PADDING * 2
    const scale = clamp(Math.min(availableWidth / w, availableHeight / h), MIN_SCALE, MAX_SCALE)
    batch(() => {
      this.scale = scale
      this.x = RULER_SIZE + (this.width - RULER_SIZE - w * scale) / 2
      this.y = RULER_SIZE + (this.height - RULER_SIZE - h * scale) / 2
    })
  }

  /** 画布像素坐标 → 标签毫米坐标 */
  toLabel(point: { x: number, y: number }) {
    return {x: (point.x - this.x) / this.scale, y: (point.y - this.y) / this.scale}
  }
}

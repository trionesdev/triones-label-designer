/** 矩形区域，单位 mm */
export type Box = { x: number, y: number, width: number, height: number }

/** 对齐辅助线，单位 mm */
export type Guide = {
  /** x：竖线，position 为横坐标；y：横线，position 为纵坐标 */
  axis: 'x' | 'y'
  position: number
  /** 线段在另一方向上的范围 */
  start: number
  end: number
}

/** 坐标取整到 0.01mm，中线可能产生半个单位的误差 */
const EPSILON = 0.011

const range = (box: Box, axis: 'x' | 'y') => axis === 'x'
  ? {start: box.x, size: box.width}
  : {start: box.y, size: box.height}

/** 起始边、中线、结束边 */
const edges = (box: Box, axis: 'x' | 'y') => {
  const {start, size} = range(box, axis)
  return [start, start + size / 2, start + size]
}

const snapAxis = (box: Box, targets: Box[], axis: 'x' | 'y', threshold: number) => {
  let delta: number | undefined
  const own = edges(box, axis)
  targets.forEach((target) => edges(target, axis).forEach((to) => own.forEach((from) => {
    const distance = to - from
    if (Math.abs(distance) <= threshold && (delta === undefined || Math.abs(distance) < Math.abs(delta))) {
      delta = distance
    }
  })))
  return delta
}

/** 收集已对齐的位置；同一位置的多条线合并为一条 */
const collectGuides = (box: Box, targets: Box[], axis: 'x' | 'y'): Guide[] => {
  const cross = axis === 'x' ? 'y' : 'x'
  const own = edges(box, axis)
  const guides: Guide[] = []
  targets.forEach((target) => edges(target, axis).forEach((position) => {
    if (!own.some((value) => Math.abs(value - position) < EPSILON)) return
    const a = range(box, cross)
    const b = range(target, cross)
    const start = Math.min(a.start, b.start)
    const end = Math.max(a.start + a.size, b.start + b.size)
    const existing = guides.find((guide) => Math.abs(guide.position - position) < EPSILON)
    if (existing) {
      existing.start = Math.min(existing.start, start)
      existing.end = Math.max(existing.end, end)
    } else {
      guides.push({axis, position, start, end})
    }
  }))
  return guides
}

/** 计算 box 吸附到 targets 的边缘或中线所需的位移，以及对应的辅助线 */
export const snapBox = (box: Box, targets: Box[], threshold: number) => {
  const snapX = snapAxis(box, targets, 'x', threshold)
  const snapY = snapAxis(box, targets, 'y', threshold)
  const dx = snapX ?? 0
  const dy = snapY ?? 0
  const snapped = {...box, x: box.x + dx, y: box.y + dy}
  return {
    dx,
    dy,
    guides: [
      ...(snapX === undefined ? [] : collectGuides(snapped, targets, 'x')),
      ...(snapY === undefined ? [] : collectGuides(snapped, targets, 'y')),
    ],
  }
}

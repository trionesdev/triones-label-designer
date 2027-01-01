/** 1 英寸 = 25.4 毫米 */
export const MM_PER_INCH = 25.4
/** 1 磅（pt）对应的毫米数 */
export const MM_PER_PT = MM_PER_INCH / 72
/** 100% 缩放时每毫米对应的 CSS 像素数（96dpi） */
export const PX_PER_MM = 96 / MM_PER_INCH

/** 毫米值统一保留到 0.01，避免浮点误差写入 schema */
export const roundMm = (value: number) => Math.round(value * 100) / 100

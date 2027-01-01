import JsBarcode from "jsbarcode";

type BarcodeEncoding = {
  data: string
  text?: string
}

export type BarSegment = {
  x: number
  width: number
}

export type EncodedBarcode = {
  bars: BarSegment[]
  /** 总模块数 */
  moduleCount: number
  /** 供人识读的文本，包含自动补齐的校验位 */
  text: string
}

/** 编码条形码；内容不符合编码格式时抛出异常 */
export function encodeBarcodeBars(
  value: string,
  format = 'CODE128',
): EncodedBarcode {
  const barcodeObject: { encodings?: BarcodeEncoding[] } = {}
  JsBarcode(barcodeObject, value, {format, flat: true})

  const encodings = barcodeObject.encodings ?? []
  const binary = encodings.map(({data}) => data).join('')
  const bars = Array.from(binary.matchAll(/1+/g), (match) => ({
    x: match.index,
    width: match[0].length,
  }))

  return {
    bars,
    moduleCount: binary.length,
    text: encodings.map(({text}) => text ?? '').join(''),
  }
}

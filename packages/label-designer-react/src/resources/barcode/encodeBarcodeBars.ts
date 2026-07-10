import JsBarcode from "jsbarcode";

type BarcodeEncoding = {
  data: string
  barcodePadding?: number
}

export type BarSegment = {
  x: number
  width: number
}

export function encodeBarcodeBars(
  value: string,
  format = 'CODE128',
): BarSegment[] {
  const barcodeObject: { encodings?: BarcodeEncoding[] } = {}
  JsBarcode(barcodeObject, value, {
    format,
    displayValue: false,
    margin: 0,
    width: 1,
    height: 1,
  })

  const encodings = barcodeObject.encodings ?? []
  const bars: BarSegment[] = []
  let offsetX = 0

  for (const encoding of encodings) {
    const binary = encoding.data
    const padding = encoding.barcodePadding ?? 0
    let barWidth = 0
    let x = 0

    for (let b = 0; b < binary.length; b++) {
      x = b + padding

      if (binary[b] === '1') {
        barWidth++
      } else if (barWidth > 0) {
        bars.push({
          x: offsetX + x - barWidth,
          width: barWidth,
        })
        barWidth = 0
      }
    }

    if (barWidth > 0) {
      bars.push({
        x: offsetX + x - (barWidth - 1),
        width: barWidth,
      })
    }

    offsetX += binary.length
  }

  return bars
}

export function getBarcodeModuleCount(bars: BarSegment[]): number {
  if (bars.length === 0) return 0
  const lastBar = bars[bars.length - 1]
  return lastBar.x + lastBar.width
}

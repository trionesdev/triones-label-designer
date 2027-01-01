import React, {FC} from "react";
import {Text as KonvaText} from "react-konva";
import Konva from "konva";
import {MM_PER_PT} from "../../util/unit-utils";

/** 以较大的内部字号排版再缩小，避免毫米级小字号的测量误差，保证不同缩放下换行一致 */
const SCALE = 20

type MmTextProps = Pick<Konva.TextConfig, 'align' | 'verticalAlign' | 'fontFamily' | 'fontStyle' | 'wrap' | 'fill'> & {
  text: string
  /** 字号，单位 pt */
  fontSize: number
  /** 以下单位为 mm */
  y?: number
  w: number
  h: number
}

export const MmText: FC<MmTextProps> = ({w, h, fontSize, fill = 'black', ...props}) => (
  <KonvaText
    {...props}
    fill={fill}
    fontSize={fontSize * MM_PER_PT * SCALE}
    width={w * SCALE}
    height={h * SCALE}
    scaleX={1 / SCALE}
    scaleY={1 / SCALE}
  />
)

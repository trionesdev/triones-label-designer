import React, {FC} from "react";
import {Rect as KonvaRect} from "react-konva";
import {MmText} from "./MmText";

/** 内容无法编码时的占位提示 */
export const InvalidContent: FC<{ w: number, h: number, message: string }> = ({w, h, message}) => (
  <>
    <KonvaRect
      x={0.1} y={0.1}
      width={Math.max(0, w - 0.2)} height={Math.max(0, h - 0.2)}
      stroke="#ff4d4f" strokeWidth={0.2} dash={[1, 1]}
    />
    <MmText text={message} fontSize={7} w={w} h={h} align="center" verticalAlign="middle" fill="#ff4d4f"/>
  </>
)

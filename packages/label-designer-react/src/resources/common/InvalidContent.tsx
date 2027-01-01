import React, {FC} from "react";
import {Rect as KonvaRect} from "react-konva";
import {MmText} from "./MmText";
import {useRenderProblem} from "../../hooks";

/** 内容无法显示时的占位提示，同时登记为渲染问题 */
export const InvalidContent: FC<{ w: number, h: number, message: string }> = ({w, h, message}) => {
  useRenderProblem(message)
  return <>
    <KonvaRect
      x={0.1} y={0.1}
      width={Math.max(0, w - 0.2)} height={Math.max(0, h - 0.2)}
      stroke="#ff4d4f" strokeWidth={0.2} dash={[1, 1]}
    />
    <MmText text={message} fontSize={7} w={w} h={h} align="center" verticalAlign="middle" fill="#ff4d4f"/>
  </>
}

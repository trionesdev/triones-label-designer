import React, {FC, PropsWithChildren} from "react";
import {Group, Rect as KonvaRect} from "react-konva";
import {LdFC} from "../../types";

type LabelCanvasProps = {
  width?: number
  height?: number
}

export const LabelCanvas: LdFC<PropsWithChildren<LabelCanvasProps>> = ({children, width, height}) => {
  return <>
    <Group
      // clip={{x: 0, y: 0, width: width, height: height}}
    >
      <KonvaRect x={0} y={0} width={width} height={height} fill="white"></KonvaRect>
      {children}
    </Group>
  </>
}

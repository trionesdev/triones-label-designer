import React, {FC, PropsWithChildren, useRef} from "react";
import styled from "@emotion/styled";
import {Layer, Rect as KonvaRect, Stage} from "react-konva";
import Konva from "konva";
import Line from "../resources/line";
import Text from "../resources/text";
import Rect from "../resources/rect";
import Circle from "../resources/circle";


const Widget = styled.div`
  flex: 1;
`

export const ViewportWidget: FC<PropsWithChildren> = ({children}) => {
  const ref = useRef<HTMLDivElement>(null)


  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {

    }
  }


  return <Widget ref={ref}>
    <Stage width={500} height={500} onMouseDown={handleStageMouseDown}>
      <Layer offsetX={-100} offsetY={-100}>
        <KonvaRect x={0} y={0} width={500} height={500} fill="white"></KonvaRect>
        <Text text={"ssss"}/>
        <Line/>
        <Rect/>
        <Circle/>
      </Layer>
      <Layer>
      </Layer>
    </Stage>


  </Widget>
}

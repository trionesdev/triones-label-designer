import React, {FC, PropsWithChildren, useEffect, useRef} from "react";
import styled from "@emotion/styled";
import {Layer, Rect as KonvaRect, Stage} from "react-konva";
import Konva from "konva";

import Line from "../resources/line";
import Text from "../resources/text";
import Rect from "../resources/rect";
import Circle from "../resources/circle";
import Qrcode from "../resources/qrcode";
import Barcode from "../resources/barcode";
import Image from "../resources/image";
import {Rule} from "./Rule";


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
    <Stage width={ref.current?.clientWidth } height={800} onMouseDown={handleStageMouseDown}>
      <Layer offsetX={-200} offsetY={-200}>
        <KonvaRect x={0} y={0} width={1000} height={800} fill="white"></KonvaRect>
        <Text text={"ssss"}/>
        <Line/>
        {/* <Rect/>
        <Circle/>
        <Qrcode value="https://example.com"/>
        <Barcode value="1234567890"/>
        <Image/> */}
      </Layer>
      <Rule width={1000} height={800} offsetX={-200} offsetY={-200}/>
    </Stage>


  </Widget>
}

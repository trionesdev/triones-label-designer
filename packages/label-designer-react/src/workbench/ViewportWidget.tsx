import React, {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Group, Layer, Rect as KonvaRect, Stage, Transformer} from "react-konva";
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
  overflow: hidden;
`

export const ViewportWidget: FC<PropsWithChildren> = ({children}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({width: 0, height: 0})
  const trRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const updateSize = () => {
      setSize({width: el.clientWidth, height: el.clientHeight})
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {

    }
  }

  useEffect(() => {
    trRef.current?.nodes(['1222']);
  }, []);

  return <Widget ref={ref}>
    {size.width > 0 && size.height > 0 && (
      <Stage width={size.width} height={size.height} onMouseDown={handleStageMouseDown}>
        <Layer offsetX={-200} offsetY={-200}>
          <KonvaRect x={0} y={0} width={1000} height={800} fill="white"></KonvaRect>
          <Text key={'1222'} text={"sss"}/>
          <Rect/>
          <Transformer
            ref={trRef}
            keepRatio={false}
            shouldOverdrawWholeArea
          />
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={-200} offsetY={-200}/>
      </Stage>
    )}
  </Widget>
}

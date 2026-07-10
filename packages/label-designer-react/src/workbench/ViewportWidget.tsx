import {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import styled from "@emotion/styled";
import React from "react";
import {Circle, Group, Layer, Rect as KonvaRect, Stage, Text as KonvaText, Transformer} from "react-konva";
import Konva from "konva";
import {ResourceWrapper} from "../resources/resource-wrapper/ResourceWrapper";
import Text from "../resources/text";
import Rect from "../resources/rect";


const Widget = styled.div`
  flex: 1;
`

export const ViewportWidget: FC<PropsWithChildren> = ({children}) => {
  const ref = useRef<HTMLDivElement>(null)
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [textSelected, setTextSelected] = useState(false)
  const [textBox, setTextBox] = useState({ width: 150, height: 40 })

  useEffect(() => {
    if (textSelected && transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [textSelected, textBox])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      setTextSelected(false)
    }
  }

  const handleTextTransform = () => {
    const group = groupRef.current
    if (!group) return

    const scaleX = group.scaleX()
    const scaleY = group.scaleY()

    setTextBox(prev => ({
      width: Math.max(20, prev.width * scaleX),
      height: Math.max(20, prev.height * scaleY),
    }))

    group.scaleX(1)
    group.scaleY(1)
    transformerRef.current?.forceUpdate()
  }

  return <Widget ref={ref}>
    <Stage width={500} height={500} onMouseDown={handleStageMouseDown}>
      <Layer>
        <KonvaText x={0} y={0} width={500} height={500} fill="white"></KonvaText>
        <Group
          ref={groupRef}
          draggable
          onClick={() => setTextSelected(true)}
          onTap={() => setTextSelected(true)}
          onTransform={handleTextTransform}
        >
          {/*<Rect*/}
          {/*  width={textBox.width}*/}
          {/*  height={textBox.height}*/}
          {/*  fill="transparent"*/}
          {/*/>*/}
          <KonvaText
            text="Try to drag shapes"
            fontSize={15}
            width={textBox.width}
            height={textBox.height}
            align="center"
            verticalAlign="middle"
            wrap="word"
          />
        </Group>
        {textSelected && <Transformer ref={transformerRef}/>}
        <KonvaRect
          x={20}
          y={50}
          width={100}
          height={100}
          fill="red"
          shadowBlur={10}
          draggable
        />
        <Circle
          x={200}
          y={100}
          radius={50}
          fill="green"
          draggable
        />
        <ResourceWrapper>
          <Circle
            radius={50}
            fill="blue"
          />
        </ResourceWrapper>
        <Text text={"text"}/>
        <Rect/>
      </Layer>
    </Stage>


  </Widget>
}

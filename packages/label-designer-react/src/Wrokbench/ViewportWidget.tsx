import { FC, PropsWithChildren, useEffect, useRef, useState } from "react";
import styled from "@emotion/styled";
import React from "react";
import { Circle, Group, Layer, Rect, Stage, Text, Transformer } from "react-konva";
import Konva from "konva";


const Widget = styled.div`
  flex: 1;
`

export const ViewportWidget: FC<PropsWithChildren> = ({ children }) => {
  const ref = useRef<HTMLDivElement>(null)
  const textRef = useRef<Konva.Text>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [textSelected, setTextSelected] = useState(false)

  useEffect(() => {
    if (textSelected && transformerRef.current && textRef.current) {
      transformerRef.current.nodes([textRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [textSelected])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {
      setTextSelected(false)
    }
  }

  const handleTextTransform = () => {
    const node = textRef.current
    if (!node) return

    const scaleX = node.scaleX()
    const scaleY = node.scaleY()
    node.setAttrs({
      width: Math.max(20, node.width() * scaleX),
      height: Math.max(20, node.height() * scaleY),
      scaleX: 1,
      scaleY: 1,
    })
    transformerRef.current?.forceUpdate()
  }

  return <Widget ref={ref}>
    <Stage width={500} height={500} onMouseDown={handleStageMouseDown}>
      <Layer>
        <Text
          ref={textRef}
          text="Try to drag shapes"
          fontSize={15}
          width={150}
          height={40}
          align="center"
          verticalAlign="middle"
          wrap="word"
          draggable
          onClick={() => setTextSelected(true)}
          onTap={() => setTextSelected(true)}
          onTransform={handleTextTransform}
        />
        {textSelected && <Transformer ref={transformerRef} />}
        <Rect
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
        <Group
          x={200}
          y={100}
          draggable
          onClick={() => {
            console.log("click")
            setTextSelected(true)
          }}
          onDragEnd={(e) => {
            const node = e.target
            console.log({
              x: node.x(),
              y: node.y(),
              absolute: node.getAbsolutePosition(),
            })
          }}
        >
          <Circle

            radius={50}
            fill="blue"

          />
        </Group>
      </Layer>
    </Stage>


  </Widget>
}

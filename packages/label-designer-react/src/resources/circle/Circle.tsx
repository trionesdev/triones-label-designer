import {LdFC} from "../../types";
import React, {useEffect, useRef, useState} from "react";
import Konva from "konva";
import {Group, Circle as KonvaCircle, Transformer} from "react-konva";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;

type RectProps = {
  x?: number;
  y?: number;
  d?: number;
}

export const Circle: LdFC<RectProps> = ({x = 0, y = 0, d = 100, ...props}) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: d,
    height: d,
  })

  const handleTransform = () => {
    const group = groupRef.current
    if (!group) return

    const scaleX = group.scaleX()
    const scaleY = group.scaleY()

    setBox(prev => ({
      width: Math.max(20, prev.width * scaleX),
      height: Math.max(20, prev.height * scaleY),
    }))

    group.scaleX(1)
    group.scaleY(1)
    transformerRef.current?.forceUpdate()
  }

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [box])

  return (
    <>
      <Group ref={groupRef} draggable x={x+(d/2)} y={y+(d/2)} onDragMove={(e) => {
        console.log(e.target.x(), e.target.y())
      }} onTransform={handleTransform}>
        <KonvaCircle stroke={"black"} strokeWidth={2} width={box.width} height={box.height}/>
      </Group>
      < Transformer
        ref={transformerRef}
        rotateEnabled={false}
      />
    </>
  )
}
Circle.Resource = createResource([
  {
    name: 'Circle',
    title: '圆形',
    icon: 'CircleIcon',
    schema: {
      'component-name': 'Circle',
      'component-props': {
        d: 100
      }
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])

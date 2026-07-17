import {LdFC} from "../../types";
import {Group, Rect as KonvaRect, Transformer} from "react-konva";
import React, {useEffect, useRef, useState} from "react";
import Konva from "konva";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;
import {useTree} from "../../hooks";

type RectProps = {
  x?: number,
  y?: number,
  w?: number,
  h?: number
}

export const Rect: LdFC<RectProps> = ({x = 0, y = 0, w = 100, h = 100, ...props}) => {
  const tree = useTree()
  const groupRef = useRef<Konva.Group>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: w,
    height: h,
  })

  const handleTransform = () => {
    // const group = groupRef.current
    // if (!group) return
    //
    // const scaleX = group.scaleX()
    // const scaleY = group.scaleY()
    //
    // setBox(prev => ({
    //   width: Math.max(20, prev.width * scaleX),
    //   height: Math.max(20, prev.height * scaleY),
    // }))
    //
    // group.scaleX(1)
    // group.scaleY(1)

  }

  return (
    <>
      <Group id={tree?.id} ref={groupRef} x={x} y={y} draggable
             onClick={(e) => {
               tree?.selectNode()
             }}
             onDragMove={(e) => {
               // console.log(e.target.x(), e.target.y())
             }}
             onTransform={handleTransform}>
        <KonvaRect stroke={"black"} strokeWidth={2} width={box.width}
                   height={box.height}/>
      </Group>
    </>
  )
}
Rect.Resource = createResource([
  {
    name: 'Rect',
    title: '矩形',
    icon: 'RectIcon',
    schema: {
      'component-name': 'Rect',
      'component-props': {
        w: 100,
        h: 100
      }
    },
    designerProps: {
      propsSchema: {
        type: 'object',
        properties: {
          input: {
            type: 'string',
            title: '输入框',
            'x-decorator': 'FormItem',
            'x-component': 'Input',
          },
          select: {
            type: 'string',
            title: '下拉框',
            'x-decorator': 'FormItem',
            'x-component': 'Select',
            'x-component-props': {
            },
          },
        },
      },
    },
  }
])

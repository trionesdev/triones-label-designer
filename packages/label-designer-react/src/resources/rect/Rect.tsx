import {LdFC} from "../../types";
import {Group, Rect as KonvaRect} from "react-konva";
import React, {useRef, useState} from "react";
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

  /** PlaneTransformer ignoreStroke 烘焙 scale 后，同步子 Rect 宽高到 React state */
  const handleTransform = () => {
    // const group = groupRef.current
    // if (!group) return
    // // scale 未复位时表示未烘焙，保持由 scale 控制视觉尺寸
    // if (group.scaleX() !== 1 || group.scaleY() !== 1) return
    //
    // const child = group.getChildren()[0] as Konva.Rect | undefined
    // if (!child || typeof child.width !== "function") return
    //
    // setBox({
    //   width: child.width(),
    //   height: child.height(),
    // })
  }

  return (
    <>
      <Group id={tree?.id} ref={groupRef} x={x} y={y} draggable
             onClick={(e) => {
               tree?.selectNode()
             }}
             onDragMove={(e) => {
               console.log(e.target.x(), e.target.y())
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
            'x-component-props': {},
          },
        },
      },
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])

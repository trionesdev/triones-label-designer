import {Group, Text as KonvaText, Transformer} from 'react-konva';
import {LdFC} from "../../types";
import React, {useEffect, useRef, useState} from "react";
import Konva from "konva";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;
import {useTree} from "../../hooks";

export const TextSchema = {
  type: 'text',
  title: '文本',
  properties: {
    text: {
      type: 'string',
      title: '文本内容',
      default: '文本内容'
    },
    fontSize: {
      type: 'number',
      title: '字体大小',
      default: 12
    },
    fontWeight: {
      type: 'string',
      title: '字体粗细',
      default: 'normal'
    },
    fontStyle: {
      type: 'string',
      title: '字体样式',
      default: 'normal'
    },
    textAlign: {
      type: 'string',
    }
  }
}

type TextProps = {
  x?: number
  y?: number
  w?: number
  h?: number
  text: string
}

export const Text: LdFC<TextProps> = ({x = 0, y = 0, w = 150, h = 40, text, ...props}) => {
  const tree = useTree()
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [selected, setSelected] = useState(false)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: w,
    height: h,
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

  const handleSelect = () => {
    setSelected(true)
    tree?.selectNode()
  }

  useEffect(() => {
    const transformer = transformerRef.current
    const group = groupRef.current
    if (!transformer || !group) return

    if (selected) {
      transformer.nodes([group])
    } else {
      transformer.nodes([])
    }
    transformer.getLayer()?.batchDraw()
  }, [selected, box])

  return (
    <>
      <Group
        ref={groupRef}
        x={x}
        y={y}
        draggable
        onTransform={handleTransform}
        onClick={handleSelect}
        onTap={handleSelect}
      >
        <KonvaText
          text={text}
          fontSize={15}
          width={box.width}
          height={box.height}
          align="center"
          verticalAlign="middle"
          wrap="word"
        />
      </Group>
      <Transformer
        ref={transformerRef}
        rotateEnabled={false}
        visible={selected}
      />
    </>
  )
}
Text.Resource = createResource([
  {
    name: 'Text',
    title: '文本',
    icon: 'TextIcon',
    schema: {
      'component-name': 'Text',
      'component-props': {
        w: 150,
        h: 40,
        text: '文本内容'
      }
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])

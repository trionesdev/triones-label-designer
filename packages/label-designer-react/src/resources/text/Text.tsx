import {Group, Text as KonvaText, Transformer} from 'react-konva';
import {LdFC} from "../../types";
import React, {useEffect, useRef, useState} from "react";
import ResourceWrapper from "../resource-wrapper";
import {ResourceWrapperProps} from "../resource-wrapper/ResourceWrapper";
import {useResourceContext} from "../resource-wrapper/useResourceContext";
import Konva from "konva";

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

type TextProps = ResourceWrapperProps & { text: string }

export const Text: LdFC<TextProps> = ({text, ...props}) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<{ width: number, height: number }>({
    width: 150,
    height: 40,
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
  }, [])

  return (
    <>
      <Group ref={groupRef}
             draggable

             onTransform={handleTransform}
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
      />
    </>
  )
}

import {Text as KonvaText} from 'react-konva';
import {LdFC} from "../../types";
import React from "react";
import ResourceWrapper from "../resource-wrapper";
import {ResourceWrapperProps} from "../resource-wrapper/ResourceWrapper";
import {useResourceContext} from "../resource-wrapper/useResourceContext";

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

export const Text: LdFC<TextProps> = ({text, width = 150, height = 40, ...props}) => {
  const {box} = useResourceContext()
  return (
    <ResourceWrapper {...props} width={width} height={height}>
      <KonvaText
        width={box?.width}
        height={box?.height}
        text={text}
        fontSize={15}
        align="center"
        verticalAlign="middle"
        wrap="word"
      />
    </ResourceWrapper>
  )
}

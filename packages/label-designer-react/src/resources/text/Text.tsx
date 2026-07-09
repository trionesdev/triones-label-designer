import {Text as KonvaText} from 'react-konva';
import {LdFC} from "../../types";
import React from "react";
import Konva from "konva";
import ResourceWrapper from "../resource-wrapper";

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

type TextProps = {text: string}

export const Text: LdFC<TextProps> = ({...props}) => {
  return <ResourceWrapper>
    <KonvaText   text={props.text}/>
  </ResourceWrapper>
}

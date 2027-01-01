import {LdFC} from "../../types";
import React from "react";
import {DesignerCore} from "../../externals";
import {BoxNode, boxFields, MmText, numberField, rotationField, selectField, textAreaField, inputField} from "../common";

type TextProps = {
  x?: number
  y?: number
  w?: number
  h?: number
  rotation?: number
  value?: string
  /** 字号，单位 pt */
  fontSize?: number
  fontFamily?: string
  fontWeight?: 'normal' | 'bold'
  fontStyle?: 'normal' | 'italic'
  textAlign?: 'left' | 'center' | 'right'
  verticalAlign?: 'top' | 'middle' | 'bottom'
}

export const Text: LdFC<TextProps> = ({
                                        x, y,
                                        w = 30, h = 8,
                                        rotation,
                                        value = '',
                                        fontSize = 10,
                                        fontFamily = 'Arial',
                                        fontWeight = 'normal',
                                        fontStyle = 'normal',
                                        textAlign = 'left',
                                        verticalAlign = 'middle',
                                      }) => (
  <BoxNode x={x} y={y} w={w} h={h} rotation={rotation}>
    {(width, height) => <MmText
      text={value}
      fontSize={fontSize}
      fontFamily={fontFamily}
      fontStyle={`${fontStyle} ${fontWeight}`}
      w={width}
      h={height}
      align={textAlign}
      verticalAlign={verticalAlign}
      wrap="word"
    />}
  </BoxNode>
)
Text.Resource = DesignerCore.createResource([
  {
    name: 'Text',
    title: '文本',
    icon: 'TextIcon',
    rotatable: true,
    schema: {
      'component-name': 'Text',
      'component-props': {
        w: 30,
        h: 8,
        value: '文本内容'
      }
    },
    designerProps: {
      valueSchema: {
        type: 'object',
        properties: {
          value: textAreaField('文本内容'),
        },
      },
      propsSchema: {
        type: 'object',
        properties: {
          fontSize: numberField('字号 (pt)', {min: 1, step: 0.5}),
          fontFamily: inputField('字体'),
          fontWeight: selectField('字重', [
            {label: '常规', value: 'normal'},
            {label: '加粗', value: 'bold'},
          ]),
          fontStyle: selectField('字形', [
            {label: '常规', value: 'normal'},
            {label: '斜体', value: 'italic'},
          ]),
          textAlign: selectField('水平对齐', [
            {label: '左对齐', value: 'left'},
            {label: '居中', value: 'center'},
            {label: '右对齐', value: 'right'},
          ]),
          verticalAlign: selectField('垂直对齐', [
            {label: '顶部', value: 'top'},
            {label: '居中', value: 'middle'},
            {label: '底部', value: 'bottom'},
          ]),
          ...boxFields,
          rotation: rotationField,
        },
      },
      defaultProps: {
        fontSize: 10,
        fontFamily: 'Arial',
        fontWeight: 'normal',
        fontStyle: 'normal',
        textAlign: 'left',
        verticalAlign: 'middle',
        rotation: 0,
      },
    },
    transformer: {
      type: 'plane',
      propsSchema: {},
    },
  }
])

import React, {PropsWithChildren} from "react";
import {Group, Rect as KonvaRect} from "react-konva";
import {LdFC} from "../../types";
import {DesignerCore} from "../../externals";
import {mmField} from "../common";

type LabelCanvasProps = {
  /** 标签宽高，单位 mm */
  w?: number
  h?: number
}

// 设计时不裁剪超出标签的内容，否则拖到标签外的元素会找不回来；导出和打印时按标签尺寸裁剪
export const Label: LdFC<PropsWithChildren<LabelCanvasProps>> = ({children, w = 100, h = 60}) => {
  return <Group>
    <KonvaRect x={0} y={0} width={w} height={h} fill="white"/>
    {children}
  </Group>
}
Label.Resource = DesignerCore.createResource([
  {
    name: 'Label',
    title: '标签',
    icon: 'icon-label',
    designerProps: {
      propsSchema: {
        type: 'object',
        properties: {
          w: mmField('宽度', {min: 1}),
          h: mmField('高度', {min: 1}),
        },
      },
      defaultProps: {w: 100, h: 60},
    },
  }
])

import React, {FC, PropsWithChildren} from "react";
import {Group, Rect as KonvaRect} from "react-konva";
import {LdFC} from "../../types";
import {DesignerCore} from "../../externals";
import createResource = DesignerCore.createResource;

type LabelCanvasProps = {
  w?: number
  h?: number
}

export const Label: LdFC<PropsWithChildren<LabelCanvasProps>> = ({children, w = 600, h = 400}) => {
  return <>
    <Group
      clip={{x: 0, y: 0, width: w, height: h}}
    >
      <KonvaRect x={0} y={0} width={w} height={h} fill="white"></KonvaRect>
      {children}
    </Group>
  </>
}
Label.Resource = createResource([
  {
    name: 'Label',
    title: '标签',
    icon: 'icon-label',
    designerProps: {
      propsSchema: {
        type: 'object',
        properties: {
          w: {
            title: '宽度',
            'x-decorator': 'FormItem',
            'x-component': 'NumberPicker',
          },
          h: {
            title: '高度',
            'x-decorator': 'FormItem',
            'x-component': 'NumberPicker',
          },
        },
      },
    },
  }
])

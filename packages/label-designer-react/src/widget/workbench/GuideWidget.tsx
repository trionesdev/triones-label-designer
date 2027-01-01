import React, {FC} from "react";
import {Layer, Line} from "react-konva";
import {observer} from "@formily/reactive-react";
import {useLabelDesigner} from "../../hooks";

const GUIDE_COLOR = '#ff4d9d'

/** 拖拽时的对齐辅助线 */
export const GuideWidget: FC = observer(() => {
  const {operation, viewport} = useLabelDesigner()!
  const {scale, x, y} = viewport
  return <Layer listening={false}>
    {operation.guides.map(({axis, position, start, end}) => (
      <Line
        key={`${axis}-${position}`}
        points={axis === 'x'
          ? [x + position * scale, y + start * scale, x + position * scale, y + end * scale]
          : [x + start * scale, y + position * scale, x + end * scale, y + position * scale]}
        stroke={GUIDE_COLOR}
        strokeWidth={1}
      />
    ))}
  </Layer>
})

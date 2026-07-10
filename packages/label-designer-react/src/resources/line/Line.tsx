import React from "react";
import {LdFC} from "../../types";
import {Line as KonvaLine} from "react-konva";

type LineProps={}
export const Line: LdFC<LineProps> = ({  ...props}) => {
  return <>
    <KonvaLine
      points={[0, 0,100,100]}
      stroke={'black'}
      strokeWidth={1}
      hitStrokeWidth={10}
      draggable={true}
    />
  </>
}

import {ResourceWrapperProps} from "../resource-wrapper/ResourceWrapper";
import {LdFC} from "../../types";
import ResourceWrapper from "../resource-wrapper";
import {Rect as KonvaRect} from "react-konva";
import React from "react";

type RectProps = ResourceWrapperProps

export const Rect: LdFC<RectProps> = ({width = 200, height = 100, ...props}) => {
  return (
    <ResourceWrapper {...props} width={width} height={height}>
      <KonvaRect fill="red"/>
    </ResourceWrapper>
  )
}

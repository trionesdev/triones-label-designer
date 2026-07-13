import React, {FC} from "react";
import {Layer} from "react-konva";

type RuleProps = {
  width: number
  height: number
  offsetX?: number
  offsetY?: number
}

export const Rule: FC<RuleProps> = ({width, height, offsetX = 0, offsetY = 0}) => {
  return <>
    <Layer width={width} height={height} offsetX={offsetX} offsetY={offsetY}>
    </Layer>
  </>
}

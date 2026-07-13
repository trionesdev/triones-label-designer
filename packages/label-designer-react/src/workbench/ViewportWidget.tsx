import React, {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import Text from "../resources/text";
import Rect from "../resources/rect";
import {Rule} from "./Rule";
import LabelCanvas from "../resources/label-canvas";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner} from "../hooks";


const Widget = styled.div`
  flex: 1;
  overflow: hidden;
`

export const ViewportWidget: FC<PropsWithChildren> = ({children}) => {
  const tree = useLabelDesigner()!.tree
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({width: 0, height: 0})

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const updateSize = () => {
      setSize({width: el.clientWidth, height: el.clientHeight})
    }

    updateSize()
    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {

    }
  }
console.log(tree)
  return <Widget ref={ref}>
    {size.width > 0 && size.height > 0 && (
      <Stage width={size.width} height={size.height} onMouseDown={handleStageMouseDown}>
        <Layer offsetX={-200} offsetY={-200}>
          {/*<LabelCanvas width={1000} height={600}>*/}
          {/*  <Text key={'1222'} text={"sss"}/>*/}
          {/*  <Rect/>*/}
          {/*</LabelCanvas>*/}
          <TreeNodeWidget treeNode={tree}/>
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={-200} offsetY={-200}/>
      </Stage>
    )}
  </Widget>
}

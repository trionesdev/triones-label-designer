import React, {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {Rule} from "./Rule";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner} from "../hooks";
import {useDroppable} from "@dnd-kit/react";


const Widget = styled.div`
  flex: 1;
  overflow: hidden;
  height: 100%;
`

export const ViewportWidget: FC<PropsWithChildren> = observer(({children}) => {
  const tree = useLabelDesigner()!.tree
  const widgetRef = useRef<HTMLDivElement>(null)
  useDroppable({
    id: 'viewport',
    element: widgetRef,
  });
  const [size, setSize] = useState({width: 0, height: 0})

  useEffect(() => {
    const el = widgetRef.current
    if (!el) return

    const updateSize = () => {
      setSize({width: el.clientWidth, height: el.clientHeight})
    }

    updateSize()
    const resizeObserver = new ResizeObserver(updateSize)
    resizeObserver.observe(el)
    return () => resizeObserver.disconnect()
  }, [])

  const handleStageMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.target === e.target.getStage()) {

    }
  }

  return <Widget ref={widgetRef}>
    {size.width > 0 && size.height > 0 && (
      <Stage width={size.width} height={size.height} onMouseDown={handleStageMouseDown}>
        <Layer offsetX={-200} offsetY={-200}>
          <TreeNodeWidget treeNode={tree}/>
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={-200} offsetY={-200}/>
      </Stage>
    )}
  </Widget>
})

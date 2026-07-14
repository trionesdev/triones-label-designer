import React, {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import styled from "@emotion/styled";
import {Layer, Stage} from "react-konva";
import Konva from "konva";
import {observer} from "@formily/reactive-react";
import {Rule} from "./Rule";
import {TreeNodeWidget} from "../TreeNodeWidget";
import {useLabelDesigner} from "../hooks";
import {useDragDropMonitor, useDroppable} from "@dnd-kit/react";


const Widget = styled.div`
  flex: 1;
  overflow: hidden;
  height: 100%;
`

export const ViewportWidget: FC<PropsWithChildren> = observer(({children}) => {
  const tree = useLabelDesigner()!.tree
  const widgetRef = useRef<HTMLDivElement>(null)
  const [offset, setOffset] = useState({x: -200, y: -200})
  useDroppable({
    id: 'viewport',
    element: widgetRef,
  });
  const [size, setSize] = useState({width: 0, height: 0})

  useDragDropMonitor({
    onDragEnd(event) {
      if (event.canceled) return
      if (event.operation.target?.id !== 'viewport') return

      const position = event.operation.position.current
      const nativeEvent = event.nativeEvent as PointerEvent | MouseEvent | undefined
      const rect = widgetRef.current?.getBoundingClientRect()

      const clientX = nativeEvent && 'clientX' in nativeEvent ? nativeEvent.clientX : position.x
      const clientY = nativeEvent && 'clientY' in nativeEvent ? nativeEvent.clientY : position.y

      const x = rect ? clientX - rect.left : clientX
      const y = rect ? clientY - rect.top : clientY

      console.log('drop coordinates', {
        x,
        y,
        client: {x: clientX, y: clientY},
        position,
      })
      // tree.addChild({
      //   componentName: 'Rect',
      //   schema: {
      //     'component-name': 'Rect',
      //     'component-props': {
      //       x,
      //       y,
      //       width: 100,
      //       height: 100
      //     }
      //   }
      // })
      console.log('source', event)
      console.log('source', event.operation.source?.data?.source?.node)
      const node = event.operation.source?.data?.source?.node
      node.x = x + offset.x
      node.y = y + offset.y
      tree.addChild(node)
      console.log("tree", tree)
    },
  })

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
        <Layer offsetX={offset.x} offsetY={offset.y}>
          <TreeNodeWidget treeNode={tree}/>
        </Layer>
        <Rule width={size.width} height={size.height} offsetX={offset.x} offsetY={offset.y}/>
      </Stage>
    )}
  </Widget>
})

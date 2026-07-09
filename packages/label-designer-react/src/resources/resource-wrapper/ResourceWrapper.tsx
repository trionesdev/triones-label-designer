import React, {PropsWithChildren, useEffect, useRef} from "react";
import {FC} from "react";
import {Group, Transformer} from "react-konva";
import Konva from "konva";

type ResourceWrapperProps = {
  x?: number
  y?: number
  onClick?: () => void
}
export const ResourceWrapper: FC<PropsWithChildren<ResourceWrapperProps>> = ({children, x, y, onClick}) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  },[])

  return <>
    <Group ref={groupRef} draggable x={x} y={y}
           onClick={(e) => {
           }}
           onDragEnd={(e) => {
             const node = e.target
             console.log({
               x: node.x(),
               y: node.y(),
               absolute: node.getAbsolutePosition(),
             })
           }}
    >
      {children}
    </Group>
    <Transformer ref={transformerRef} />
  </>
}

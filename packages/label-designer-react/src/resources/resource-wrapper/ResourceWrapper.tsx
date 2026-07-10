import React, {FC, PropsWithChildren, useEffect, useRef, useState} from "react";
import {Group, Transformer} from "react-konva";
import Konva from "konva";
import {ResourceContext} from "./context";

export type ResourceBox = {
  width: number
  height: number
}

export type ResourceWrapperProps = {
  x?: number
  y?: number
  width?: number
  height?: number
  onClick?: () => void
}

type ResourceContentProps = PropsWithChildren<{

}>

const ResourceContent: FC<ResourceContentProps> = ({  children}) => {
  return children
}

export const ResourceWrapper: FC<PropsWithChildren<ResourceWrapperProps>> = ({
  children,
  x,
  y,
  width,
  height,
  onClick
}) => {
  const groupRef = useRef<Konva.Group>(null)
  const transformerRef = useRef<Konva.Transformer>(null)
  const [box, setBox] = useState<ResourceBox>({
    width: width ?? 100,
    height: height ?? 100,
  })

  const handleGetTransformer = () => {
    return transformerRef.current
  }

  const handleTransform = () => {
    const group = groupRef.current
    if (!group) return

    const scaleX = group.scaleX()
    const scaleY = group.scaleY()

    setBox(prev => ({
      width: Math.max(20, prev.width * scaleX),
      height: Math.max(20, prev.height * scaleY),
    }))

    group.scaleX(1)
    group.scaleY(1)
    transformerRef.current?.forceUpdate()
  }

  useEffect(() => {
    setBox(prev => ({
      width: width ?? prev.width,
      height: height ?? prev.height,
    }))
  }, [width, height])

  useEffect(() => {
    if (transformerRef.current && groupRef.current) {
      transformerRef.current.nodes([groupRef.current])
      transformerRef.current.getLayer()?.batchDraw()
    }
  }, [box])

  return (
    <>
      <ResourceContext.Provider value={{box, getTransformer: handleGetTransformer}}>
        <Group
          ref={groupRef}
          draggable
          x={x}
          y={y}
          onClick={onClick}
          onTransform={handleTransform}
        >
          <ResourceContent  >
            {children}
          </ResourceContent>
        </Group>
      </ResourceContext.Provider>
      <Transformer ref={transformerRef}/>
    </>
  )
}

import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled"
import {DragDropProvider, DragOverlay} from "@dnd-kit/react";
import {DesignerComponent} from "../types";
import {SourceWidget} from "./resource";

const Panel = styled.div`
  height: 100%;
  display: flex;
  flex-direction: row;
  background-color: #ffffff;
  color: #1f1f1f;
  font-size: 14px;
  line-height: 1.5;
  text-align: left;
`

export const StudioPanel: FC<PropsWithChildren> = ({children}) => {
  return <DragDropProvider>
    <Panel>{children}</Panel>
    <DragOverlay>
      {(source) => {
        const item = source?.data?.source as DesignerComponent | undefined
        if (!item) return null
        return <SourceWidget source={item}/>
      }}
    </DragOverlay>
  </DragDropProvider>
}

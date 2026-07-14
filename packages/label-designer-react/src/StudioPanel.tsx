import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled"
import {DragDropProvider, DragOverlay} from "@dnd-kit/react";
import {DesignerComponent} from "./types";
import {SourceWidget} from "./SourceWidget";
import {Feedback} from "@dnd-kit/dom";

const Panel = styled.div`
  height: 100%;
  display: flex;
  flex-direction: row;
`

export const StudioPanel: FC<PropsWithChildren> = ({children}) => {
  return <DragDropProvider
    // plugins={(defaults) => [
    //   ...defaults,
    //   Feedback.configure({ dropAnimation: null }),
    // ]}
  >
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

import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled";
import {LdFC} from "../types";
import {WorkbenchContext} from "../context/WorkbenchContext";
import {observer} from "@formily/reactive-react";

type WorkbenchPanelProps = {
  components: Record<string, LdFC<any>>
}

const Panel = styled.div`
  flex: 1;
  background-color: #F0F0F0;
  display: flex;
  flex-direction: column;
`

export const WorkbenchPanel: FC<PropsWithChildren<WorkbenchPanelProps>> = observer(({children, components}) => {
  return <WorkbenchContext.Provider
    value={{components: components}}>
    <Panel>{children}</Panel>
  </WorkbenchContext.Provider>
})

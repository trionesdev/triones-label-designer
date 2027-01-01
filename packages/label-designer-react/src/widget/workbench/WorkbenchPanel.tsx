import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled";
import {LdFC} from "../../types";
import {WorkbenchContext} from "../../context/WorkbenchContext";
import {observer} from "@formily/reactive-react";
import {useLabelDesigner} from "../../hooks";

type WorkbenchPanelProps = {
  components: Record<string, LdFC<any>>
}

const Panel = styled.div`
  flex: 1;
  min-width: 0;
  background-color: #F0F0F0;
  display: flex;
  flex-direction: column;
`

export const WorkbenchPanel: FC<PropsWithChildren<WorkbenchPanelProps>> = observer(({children, components}) => {
  const engine = useLabelDesigner()
  engine?.registerDesignerResources(components)
  return <WorkbenchContext.Provider
    value={{components: components}}>
    <Panel>{children}</Panel>
  </WorkbenchContext.Provider>
})

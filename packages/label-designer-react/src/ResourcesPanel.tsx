import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled";

type ResourcesPanelProps = {

}

const Panel = styled.div`
  flex: auto;
  max-width: 280px;
  border-right: 1px solid #ebeef5;
`

export const ResourcesPanel: FC<PropsWithChildren<ResourcesPanelProps>> = ({children}) => {
  return <Panel>
    {children}
  </Panel>
}

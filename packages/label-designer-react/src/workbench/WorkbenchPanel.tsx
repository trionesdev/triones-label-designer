import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled";
import {LdFC} from "../types";

type WorkbenchPanelProps = {
  components:Record<string, LdFC>
}

const Panel = styled.div`
  flex: 1;
  background-color: #F0F0F0;
  display: flex;
  flex-direction: column;
`

export const WorkbenchPanel: FC<PropsWithChildren<WorkbenchPanelProps>> = ({children}) => {
  return <Panel>{children}</Panel>
}

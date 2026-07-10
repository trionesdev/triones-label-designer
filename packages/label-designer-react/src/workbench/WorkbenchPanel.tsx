import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled";

const Panel = styled.div`
  flex: 1;
  background-color: #F0F0F0;
  display: flex;
  flex-direction: column;
`

export const WorkbenchPanel: FC<PropsWithChildren> = ({children}) => {
  return <Panel>{children}</Panel>
}

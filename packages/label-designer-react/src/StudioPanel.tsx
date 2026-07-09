import React, {FC, PropsWithChildren} from "react"
import styled from "@emotion/styled"

const Panel = styled.div`
  height: 100%;
  display: flex;
  flex-direction: row;
`

export const StudioPanel: FC<PropsWithChildren> = ({children}) => {
  return <Panel>{children}</Panel>
}

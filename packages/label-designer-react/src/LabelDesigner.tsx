import React, {FC, PropsWithChildren, useState} from "react"
import {DesignerContext} from "./context/DesignerContext";
import {IResource} from "./types";

type LabelDesignerProps = {}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({children}) => {
  const [resources, setResources] = useState<Record<string, IResource>>({})

  const handleRegisterResource = (resource: IResource) => {
    resources[resource.name] = resource
  }

  return <>
    <DesignerContext.Provider value={resources}>
      {children}
    </DesignerContext.Provider>
  </>
}

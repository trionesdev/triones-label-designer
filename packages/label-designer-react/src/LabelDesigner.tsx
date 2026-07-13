import React, {FC, PropsWithChildren, useMemo, useState} from "react"
import {LabelDesignerContext} from "./context/LabelDesignerContext";
import {IResource} from "./types";
import {LabelDesignerEngine} from "./LabelDesignerEngine";

type LabelDesignerProps = {}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({children}) => {
  const [resources, setResources] = useState<Record<string, IResource>>({})

  const handleRegisterResource = (resource: IResource) => {
    resources[resource.name] = resource
  }

  let engine = useMemo(()=> new LabelDesignerEngine(), [])

  return <>
    <LabelDesignerContext.Provider value={resources}>
      {children}
    </LabelDesignerContext.Provider>
  </>
}

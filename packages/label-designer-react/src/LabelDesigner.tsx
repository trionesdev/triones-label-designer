import React, {FC, PropsWithChildren, useMemo} from "react"
import {LabelDesignerContext} from "./context/LabelDesignerContext";
import {LabelDesignerEngine} from "./LabelDesignerEngine";

type LabelDesignerProps = {}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({children}) => {

  let engine = useMemo(()=> new LabelDesignerEngine({}), [])

  return <>
    <LabelDesignerContext.Provider value={engine}>
      {children}
    </LabelDesignerContext.Provider>
  </>
}

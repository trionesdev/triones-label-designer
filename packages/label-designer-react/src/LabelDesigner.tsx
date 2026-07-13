import React, {FC, PropsWithChildren, useEffect, useMemo} from "react"
import {LabelDesignerContext} from "./context/LabelDesignerContext";
import {LabelDesignerEngine} from "./LabelDesignerEngine";
import {transformSchemaToTreeNode} from "./util/convert-utils";

type LabelDesignerProps = {
  value?: any
}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({children, value}) => {

  let engine = useMemo(() => new LabelDesignerEngine({}), [])

  useEffect(() => {
    if (value){
      engine.tree.from(transformSchemaToTreeNode(value))
    }
  }, [value]);

  return <>
    <LabelDesignerContext.Provider value={engine}>
      {children}
    </LabelDesignerContext.Provider>
  </>
}

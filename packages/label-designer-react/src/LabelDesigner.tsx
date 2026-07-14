import React, {FC, PropsWithChildren, useEffect, useMemo} from "react"
import {LabelDesignerContext} from "./context/LabelDesignerContext";
import {LabelDesignerEngine} from "./LabelDesignerEngine";
import {transformSchemaToTreeNode} from "./util";

type LabelDesignerProps = {
  value?: any
}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({children, value}) => {

  let engine = useMemo(() => new LabelDesignerEngine({}), [])

  useEffect(() => {
    if (value){
      const tree = transformSchemaToTreeNode(value)
      engine.tree.from(tree)
    }
  }, [value]);

  return <>
    <LabelDesignerContext.Provider value={engine}>
      {children}
    </LabelDesignerContext.Provider>
  </>
}

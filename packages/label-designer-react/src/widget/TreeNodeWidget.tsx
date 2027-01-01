import {TreeNode} from "../model/TreeNode";
import {TreeNodeContext} from "../context/TreeNodeContext";
import React, {FC} from "react";
import {useWorkbench} from "../hooks";
import {observer} from "@formily/reactive-react";

type TreeNodeWidgetProps = {
  treeNode: TreeNode
}
export const TreeNodeWidget: FC<TreeNodeWidgetProps> = observer(({treeNode}) => {
  const {components} = useWorkbench()
  const Component = components?.[treeNode.componentName];
  const children = treeNode.children.map((item) => <TreeNodeWidget key={item.id} treeNode={item}/>)

  return <TreeNodeContext.Provider value={treeNode}>
    {Component
      ? <Component {...treeNode.props} x={treeNode.x} y={treeNode.y}>{children}</Component>
      : children}
  </TreeNodeContext.Provider>
})

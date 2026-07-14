import {TreeNode} from "./TreeNode";
import {TreeNodeContext} from "./context/TreeNodeContext";
import {FC} from "react";
import {useWorkbench} from "./hooks/useWorkbench";
import React from "react";
import {size} from "lodash-es";
import {observer} from "@formily/reactive-react";

type TreeNodeWidgetProps = {
  treeNode: TreeNode
}
export const TreeNodeWidget: FC<TreeNodeWidgetProps> = observer(({treeNode}) => {
    const {components} = useWorkbench()

    const handleRender = () => {
      const Component = components?.[treeNode.componentName];
      const renderChildren = () => {
        if (size(treeNode.children) > 0) {
          return treeNode.children!.map((item, index) => {
            return <TreeNodeWidget key={index} treeNode={item}/>;
          });
        } else {
          return [];
        }
      };
      const renderProps = () => {
        const componentProps = treeNode.schema?.['component-props'] || {};
        return {
          key: treeNode.id,
          ...componentProps,
          x: treeNode.x,
          y: treeNode.y
        };
      };

      if (Component) {
        return React.createElement(
          Component,
          renderProps(),
          ...renderChildren(),
        );
      } else {
        if (size(treeNode.children) > 0) {
          return <>{renderChildren()}</>;
        }
      }
    };


    return <TreeNodeContext.Provider value={treeNode}>
      {handleRender()}
    </TreeNodeContext.Provider>
  }
)

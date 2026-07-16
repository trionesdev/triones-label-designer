import {TreeNode} from "../model/TreeNode";
import {useContext} from "react";
import {TreeNodeContext} from "../context/TreeNodeContext";

export const useTree = (): TreeNode | undefined => {
  return useContext(TreeNodeContext)
}

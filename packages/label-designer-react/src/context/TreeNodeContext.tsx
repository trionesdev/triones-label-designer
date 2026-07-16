import {createContext} from "react";
import {TreeNode} from "../model/TreeNode";

export const TreeNodeContext = createContext<TreeNode|undefined>(undefined)

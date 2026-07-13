import {createContext} from "react";
import {TreeNode} from "../TreeNode";

export const TreeNodeContext = createContext<TreeNode|undefined>(undefined)

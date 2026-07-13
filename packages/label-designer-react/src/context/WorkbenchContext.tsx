import {createContext} from "react";
import {IDesignerComponents} from "../types";

export interface IWorkbenchContext {
  components: IDesignerComponents
}

export const WorkbenchContext = createContext<IWorkbenchContext>({components: {}})

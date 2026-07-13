import {createContext} from "react";
import {IResource} from "../types";

export interface DesignerContextValue {
  resources?: Record<string, IResource>
  registerResource?: (resource: IResource) => void
}

export const DesignerContext = createContext<DesignerContextValue>({})

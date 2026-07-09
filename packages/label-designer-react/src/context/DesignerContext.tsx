import {createContext} from "react";
import {IResource} from "../types";

interface DesignerContextValue {
  resources?: Record<string, IResource>
  registerResource?: (resource: IResource) => void
}

export const DesignerContext = createContext<DesignerContextValue>({})

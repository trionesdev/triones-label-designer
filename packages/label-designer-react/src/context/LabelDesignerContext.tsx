import {createContext} from "react";
import {LabelDesignerEngine} from "../LabelDesignerEngine";

export const LabelDesignerContext = createContext<LabelDesignerEngine|undefined>(undefined)

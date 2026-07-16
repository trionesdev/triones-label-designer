import {createContext} from "react";
import {LabelDesignerEngine} from "../model/LabelDesignerEngine";

export const LabelDesignerContext = createContext<LabelDesignerEngine|undefined>(undefined)

import {createContext} from "react";
import Konva from "konva";

interface ResourceContextValue {
  box?: { width?: number, height?: number }
  getTransformer?: () => Konva.Transformer | null
}

export const ResourceContext = createContext<ResourceContextValue>({})

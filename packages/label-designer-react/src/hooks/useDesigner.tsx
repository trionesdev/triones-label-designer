import {DesignerContext} from "../context/DesignerContext";
import {useContext} from "react";

export const useDesigner = () => {
  return useContext(DesignerContext);
}

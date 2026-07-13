import {LabelDesignerContext} from "../context/LabelDesignerContext";
import {useContext} from "react";

export const useLabelDesigner = () => {
  return useContext(LabelDesignerContext);
}

import {useContext} from "react";
import {WorkbenchContext} from "../context/WorkbenchContext";

export const useWorkbench = () => {
  return  useContext(WorkbenchContext)
}

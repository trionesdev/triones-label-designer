import {useContext} from "react";
import {ResourceContext} from "./context";

export const useResourceContext = () => {
  return useContext(ResourceContext)
}

import React from "react";

export interface IResource{
  name: string;
}

export type LDFC<P = {}> = React.FC<P> & {
  Resource?: IResource[];
};

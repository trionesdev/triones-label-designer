import React from "react";

export interface IResource{
  name: string;
}

export type LdFC<P = {}> = React.FC<P> & {
  Resource?: IResource[];
};

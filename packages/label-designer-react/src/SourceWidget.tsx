import styled from "@emotion/styled";
import React, {FC} from "react";
import {DesignerComponent} from "./types";

type SourceWidgetProps = {
  source: DesignerComponent;
}

const Widget = styled.div`
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  min-height: 18px;
  cursor: grab;
  user-select: none;

  &:hover {
    background-color: #f0f0f0;
    color: #4096ff;
    border: 1px solid #4096ff;
  }
`

export const SourceWidget:FC<SourceWidgetProps> = ({ source}) => {
  return <Widget>
    {source.title}
  </Widget>
}

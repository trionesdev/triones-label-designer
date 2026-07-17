import styled from "@emotion/styled";
import React, {FC} from "react";
import {DesignerComponent} from "../../types";
import {useLabelDesigner} from "../../hooks";
import {useDraggable} from "@dnd-kit/react";

type SourceWidgetProps = {
  source: DesignerComponent;
  itemRender?: (item: DesignerComponent) => React.ReactNode
}

const Widget = styled.div`
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  background-color: white;
  min-height: 18px;
  cursor: grab;
  user-select: none;
  display: flex;
  flex-direction: row;
  gap: 8px;
  align-items: center;
  padding-inline: 8px;
  padding-block: 4px;
  font-size: 14px;

  &:hover {
    background-color: #f0f0f0;
    color: #4096ff;
    border: 1px solid #4096ff;
  }
`

export const SourceWidget: FC<SourceWidgetProps> = ({source, itemRender}) => {
  const id = source.id ?? source.node?.id ?? source.name
  const {ref} = useDraggable({
    id,
    data: {source: source}
  });
  const Icon = useLabelDesigner()?.getIcon(source.icon);
  return (
    <div ref={ref}>
      {itemRender ? itemRender(source) : <Widget>
        {Icon && <Icon size={16}/>}
        {source.title}
      </Widget>}
    </div>
  )


}

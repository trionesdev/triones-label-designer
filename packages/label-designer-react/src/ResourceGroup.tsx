import React, {useState} from "react";
import {FC} from "react";
import styled from "@emotion/styled";
import {ChevronDown, ChevronUp} from "lucide-react";
import classNames from "classnames";
import {DesignerComponent} from "./types";
import {SourceWidget} from "./SourceWidget";
import {concat, reduce} from "lodash-es";
import {useDraggable} from "@dnd-kit/react";

type ResourceItemProps = {
  item: DesignerComponent
  itemRender?: (item: DesignerComponent) => React.ReactNode
}
const ResourceItem: FC<ResourceItemProps> = ({item, itemRender}) => {
  const {ref} = useDraggable({
    id: 'draggable',
  });
  return <div ref={ref}>{(() => {
    if (itemRender) {
      return itemRender(item)
    } else {
      return <SourceWidget source={item}/>
    }
  })()}</div>
}

type ResourcesWidgetProps = {
  columns?: number,
  title?: React.ReactNode,
  sources?: DesignerComponent[],
  itemRender?: (item: DesignerComponent) => React.ReactNode
}


const Widget = styled.div<{ columns: number }>`
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px;
    background-color: #f8f8f8;
    border-bottom: 1px solid #e0e0e0;

    .title {
      font-size: 14px;
      font-weight: bold;
    }

    .icon {
      font-size: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
    }
  }

  .body {
    display: grid;
    grid-template-columns: repeat(${(props) => props.columns}, 1fr);
    grid-gap: 8px;
    padding: 8px;

    &.collapsed {
      display: none;
    }
  }
`
export const ResourceGroup: FC<ResourcesWidgetProps> = ({columns = 1, title, sources, itemRender}) => {
  const [collapsed, setCollapsed] = useState(false)

  const scopeSources: DesignerComponent[] = reduce(
    sources,
    (result: any, source: any) => {
      return concat(result, source.Resource);
    },
    [],
  );

  return <Widget columns={columns}>
    <div className={"header"}>
      <div className="title">{title}</div>
      <div className="icon" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <ChevronDown/> : <ChevronUp/>}
      </div>
    </div>
    <div className={classNames("body", {collapsed})}>
      {scopeSources?.filter((item) => (item))?.map((item, index) => {
        return <ResourceItem item={item} itemRender={itemRender} key={index}/>
      })}
    </div>
  </Widget>
}

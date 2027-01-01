import React, {FC, PropsWithChildren} from "react";
import styled from "@emotion/styled";
import {observer} from "@formily/reactive-react";
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  BringToFront,
  Copy,
  Download,
  Maximize,
  Printer,
  Redo2,
  RotateCw,
  SendToBack,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {useLabelDesigner} from "../hooks";
import {DesignerIcon} from "../model/LabelDesignerEngine";

type ToolbarWidgetProps = {
  /** 导出 / 打印失败时的处理，默认弹出提示 */
  onError?: (error: Error) => void
}

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 6px 8px;
  background-color: #ffffff;
  border-bottom: 1px solid #ebeef5;

  button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    height: 28px;
    padding: 0 6px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: inherit;
    cursor: pointer;

    &:hover:not(:disabled) {
      background-color: #f0f0f0;
    }

    &:focus-visible {
      outline: 2px solid #4096ff;
    }

    &:disabled {
      color: #bfbfbf;
      cursor: not-allowed;
    }
  }

  .divider {
    width: 1px;
    height: 16px;
    margin-inline: 6px;
    background-color: #e0e0e0;
  }

  .percent {
    min-width: 48px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .extra {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: 8px;
  }
`

type ActionProps = {
  title: string
  icon: DesignerIcon
  disabled?: boolean
  onClick: () => void
}

const Action: FC<ActionProps> = ({title, icon: Icon, disabled, onClick}) => (
  <button
    type="button"
    title={title}
    aria-label={title}
    disabled={disabled}
    onClick={onClick}
    // 点击时不抢走画布焦点，之后仍可直接使用快捷键
    onMouseDown={(e) => e.preventDefault()}
  >
    <Icon size={16}/>
  </button>
)

const Divider = () => <span className="divider"/>

/** 设计器工具栏；children 渲染在右侧，用于放置保存等业务按钮 */
export const ToolbarWidget: FC<PropsWithChildren<ToolbarWidgetProps>> = observer(({
                                                                                    children,
                                                                                    onError = (error: Error) => window.alert(error.message),
                                                                                  }) => {
  const engine = useLabelDesigner()!
  const {operation, viewport} = engine
  const node = operation.selectionNode
  const disabled = !node

  const run = async (action: () => void | Promise<void>) => {
    try {
      await action()
    } catch (e) {
      const tainted = e instanceof DOMException && e.name === 'SecurityError'
      onError(tainted ? new Error('标签中的图片不允许跨域读取，无法导出或打印，请改用本地图片') : e as Error)
    }
  }

  const download = () => {
    const link = document.createElement('a')
    link.href = engine.toDataURL()
    link.download = 'label.png'
    link.click()
  }

  return <Toolbar role="toolbar" aria-label="标签工具栏">
    <Action title="撤销 (Ctrl+Z)" icon={Undo2} disabled={!operation.canUndo} onClick={() => operation.undo()}/>
    <Action title="重做 (Ctrl+Y)" icon={Redo2} disabled={!operation.canRedo} onClick={() => operation.redo()}/>
    <Divider/>
    <Action title="创建副本 (Ctrl+D)" icon={Copy} disabled={disabled} onClick={() => operation.duplicateNode()}/>
    <Action title="删除 (Delete)" icon={Trash2} disabled={disabled} onClick={() => operation.removeNode()}/>
    <Action title="顺时针旋转 90°" icon={RotateCw} disabled={!node?.rotatable} onClick={() => operation.rotateNode()}/>
    <Action title="置于顶层" icon={BringToFront} disabled={disabled} onClick={() => operation.moveLayer('top')}/>
    <Action title="置于底层" icon={SendToBack} disabled={disabled} onClick={() => operation.moveLayer('bottom')}/>
    <Divider/>
    <Action title="左对齐" icon={AlignStartVertical} disabled={disabled} onClick={() => operation.alignNode('left')}/>
    <Action title="水平居中" icon={AlignCenterVertical} disabled={disabled} onClick={() => operation.alignNode('center')}/>
    <Action title="右对齐" icon={AlignEndVertical} disabled={disabled} onClick={() => operation.alignNode('right')}/>
    <Action title="顶对齐" icon={AlignStartHorizontal} disabled={disabled} onClick={() => operation.alignNode('top')}/>
    <Action title="垂直居中" icon={AlignCenterHorizontal} disabled={disabled} onClick={() => operation.alignNode('middle')}/>
    <Action title="底对齐" icon={AlignEndHorizontal} disabled={disabled} onClick={() => operation.alignNode('bottom')}/>
    <Divider/>
    <Action title="缩小" icon={ZoomOut} onClick={() => viewport.zoomOut()}/>
    <span className="percent">{viewport.percent}%</span>
    <Action title="放大" icon={ZoomIn} onClick={() => viewport.zoomIn()}/>
    <Action title="适应画布" icon={Maximize} onClick={() => engine.fitViewport()}/>
    <Divider/>
    <Action title="导出 PNG" icon={Download} onClick={() => run(download)}/>
    <Action title="打印" icon={Printer} onClick={() => run(() => engine.print())}/>
    {children && <div className="extra">{children}</div>}
  </Toolbar>
})

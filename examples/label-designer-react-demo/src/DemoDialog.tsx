import {useId, useRef, useState} from "react";
import type {ReactNode} from "react";

type DemoDialogProps = {
  title: string
  /** 打开按钮的文字 */
  trigger: string
  /** 标题栏右侧的操作 */
  actions?: ReactNode
  children: ReactNode
}

/** 按钮 + 模态框；关闭时不渲染内容 */
export const DemoDialog = ({title, trigger, actions, children}: DemoDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)

  return <>
    <button
      type="button"
      onClick={() => {
        setOpen(true)
        dialogRef.current?.showModal()
      }}
    >{trigger}</button>
    <dialog
      ref={dialogRef}
      className="demo-dialog"
      aria-labelledby={titleId}
      onClose={() => setOpen(false)}
      // dialog 自身无内边距，点到它即点到遮罩
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="demo-dialog-content">
        <header>
          <h3 id={titleId}>{title}</h3>
          {actions}
          <button type="button" onClick={() => dialogRef.current?.close()}>关闭</button>
        </header>
        {open && children}
      </div>
    </dialog>
  </>
}

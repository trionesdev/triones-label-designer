import {useRef} from "react";
import type {ILdSchema} from "@trionesdev/label-designer-react";

/** 按钮 + 模态框：展示当前标签数据 */
export const SchemaDialog = ({value}: { value: ILdSchema }) => {
  const dialogRef = useRef<HTMLDialogElement>(null)

  return <>
    <button type="button" onClick={() => dialogRef.current?.showModal()}>查看内容</button>
    <dialog
      ref={dialogRef}
      className="schema-dialog"
      aria-labelledby="schema-dialog-title"
      // dialog 自身无内边距，点到它即点到遮罩
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      <div className="schema-dialog-content">
        <header>
          <h3 id="schema-dialog-title">标签内容</h3>
          <button type="button" onClick={() => dialogRef.current?.close()}>关闭</button>
        </header>
        <pre tabIndex={0}>{JSON.stringify(value, null, 2)}</pre>
      </div>
    </dialog>
  </>
}

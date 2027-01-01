import React, {FC, PropsWithChildren, useEffect, useMemo, useRef} from "react"
import {LabelDesignerContext} from "./context/LabelDesignerContext";
import {LabelDesignerEngine} from "./model/LabelDesignerEngine";
import {ILdSchema} from "./LdSchema";
import {ILabelField} from "./types";

type LabelDesignerProps = {
  /** 标签数据，坐标与尺寸单位均为 mm */
  value?: ILdSchema
  /** 用户编辑后触发，可直接回写给 value */
  onChange?: (value: ILdSchema) => void
  /** 可供组件绑定的业务字段；不传则不显示字段选择 */
  fields?: ILabelField[]
  /** 自定义引擎实例，便于在组件外调用打印、导出等能力；需保持引用稳定 */
  engine?: LabelDesignerEngine
}

export const LabelDesigner: FC<PropsWithChildren<LabelDesignerProps>> = ({
                                                                           children,
                                                                           value,
                                                                           onChange,
                                                                           fields,
                                                                           engine: propsEngine
                                                                         }) => {
  const engine = useMemo(() => propsEngine ?? new LabelDesignerEngine(), [propsEngine])
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    engine.fields = fields ?? []
  }, [engine, fields])

  useEffect(() => {
    const {operation} = engine
    operation.onChange = (schema) => onChangeRef.current?.(schema)
    return () => {
      // 卸载前提交尚未落盘的输入，避免丢失
      operation.commitLater.flush()
      operation.onChange = undefined
    }
  }, [engine])

  useEffect(() => {
    // 受控模式下 onChange 回写的数据无需重新载入，否则会丢失选中与历史
    if (value && !engine.operation.isCurrent(value)) {
      engine.operation.load(value)
      engine.fitViewport()
    }
  }, [engine, value]);

  return <LabelDesignerContext.Provider value={engine}>
    {children}
  </LabelDesignerContext.Provider>
}

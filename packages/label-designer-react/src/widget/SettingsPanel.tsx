import React, {FC, useEffect, useMemo} from "react";
import {useLabelDesigner} from "../hooks";
import {observer} from "@formily/reactive-react";
import {createSchemaField, FormProvider, ISchema} from "@formily/react";
import styled from "@emotion/styled";
import {createForm, onFieldInputValueChange} from "@formily/core";
import {toJS} from "@formily/reactive";
import {ImageSourceInput} from "./ImageSourceInput";

type SettingsPanelWidgetProps = {
  className?: string;
  components?: Record<string, React.ComponentType<any>>;
  /**
   * form 组件属性
   */
  formProps?: Omit<any, 'form'>;
  children?: React.ReactNode;
};

const Panel = styled.div`
  flex: 0 0 350px;
  width: 350px;
  flex-grow: 0;
  flex-shrink: 0;
  border-left: 1px solid #ebeef5;
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;

  .settings-header {
    padding-block: 7px;
    padding-inline: 14px;
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #d9d9d9;
    &-title{
      font-size: 16px;
      font-weight: 600;
    }
  }

  .settings-body {
    flex-grow: 2;
    flex-shrink: 2;
    overflow: hidden;
    min-height: 0;

    .form-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;

      .form-content {
        flex-grow: 1;
        min-height: 0;
        overflow-y: auto;

        .settings-section {
          padding: 16px 20px 0;

          & + .settings-section {
            border-top: 1px solid #ebeef5;
          }

          &-title {
            margin: 0 0 12px;
            font-size: 14px;
            font-weight: 600;
            color: inherit;
          }
        }
      }
    }
  }
`

/** 有值的组件在“内容”区块末尾追加的绑定字段选择，选项在运行时设置 */
const bindFieldSchema: ISchema = {
  type: 'object',
  properties: {
    field: {
      type: 'string',
      title: '绑定字段',
      'x-decorator': 'FormItem',
      'x-decorator-props': {extra: '渲染时取该字段的值，取不到则显示上方内容'},
      'x-component': 'Select',
      'x-component-props': {allowClear: true, placeholder: '不绑定'},
    },
  },
}

const SchemaField = createSchemaField({
  components: {ImageSourceInput},
});

export const SettingsPanel: FC<SettingsPanelWidgetProps> = observer(({className, components, formProps, children}) => {
  const {operation, fields} = useLabelDesigner()!
  const settingsNode = operation.selectionNode || operation.tree
  const {values, valueSchema} = settingsNode
  const {field: boundField} = values

  const fieldOptions = useMemo(() => {
    // 已绑定的字段不在选项中时仍要显示出来，避免用户误以为没有绑定
    const missing = boundField && !fields.some(({value}) => value === boundField)
    return missing ? [...fields, {label: `${boundField}（字段不存在）`, value: boundField}] : fields
  }, [fields, boundField])
  const bindable = !!valueSchema && fieldOptions.length > 0

  const form = useMemo(() => createForm({
    initialValues: settingsNode.values,
    effects() {
      // 只响应用户输入；画布操作引起的 setValues 不会触发，避免循环更新
      onFieldInputValueChange('*', (field, form) => {
        const key = String(field.path.segments[0])
        settingsNode.update({[key]: toJS(form.values[key])})
        operation.commitLater()
      })
    },
  }), [operation, settingsNode]);

  // 画布 → 表单：拖拽、缩放、旋转等操作后同步显示
  useEffect(() => {
    // 覆盖而非合并，撤销后被移除的属性才会从表单中清掉
    form.setValues(values, 'overwrite')
  }, [form, settingsNode.x, settingsNode.y, settingsNode.schema])

  useEffect(() => {
    if (!bindable) return
    form.setFieldState('field', (state) => {
      state.dataSource = fieldOptions
    })
  }, [form, bindable, fieldOptions])

  /**
   * 如果有Form组件，则使用Form组件包裹，如果没有则使用FormProvider包裹
   * @param children
   */
  const formRender = (children: React.ReactNode) => {
    const formComp = components?.['Form'];
    if (formComp) {
      return React.createElement(formComp, {key: settingsNode.id, form, ...formProps}, children);
    } else {
      return React.createElement(FormProvider, {key: settingsNode.id, form}, children);
    }
  };

  return <Panel className={className}>
    <div className={`settings-header`}>
      <div className={`settings-header-title`}>
        {settingsNode.title}
      </div>
    </div>
    <div className={`settings-body`}>
      <div className={`form-wrapper`}>
        <div className={`form-content`}>
          {formRender(<>
            {valueSchema && <section className={`settings-section`}>
              <h3 className={`settings-section-title`}>内容</h3>
              <SchemaField components={components} schema={valueSchema}/>
              {bindable && <SchemaField components={components} schema={bindFieldSchema}/>}
            </section>}
            <section className={`settings-section`}>
              <h3 className={`settings-section-title`}>属性</h3>
              <SchemaField components={components} schema={settingsNode.designerProps}/>
            </section>
          </>)}
        </div>
      </div>

    </div>
  </Panel>
})

import React, {useMemo} from "react";
import {FC} from "react";
import {useOperation} from "../hooks";
import {observer} from "@formily/reactive-react";
import {createSchemaField, FormProvider} from "@formily/react";
import styled from "@emotion/styled";
import {createForm, onFormValuesChange} from "@formily/core";
import {merge} from "lodash-es";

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
      font-size: 20px;
    }
  }

  .settings-body {
    flex-grow: 2;
    flex-shrink: 2;
    overflow: hidden;
    height: 100%;

    .form-wrapper {
      height: 100%;
      display: flex;
      flex-direction: column;
      position: relative;
      overflow: hidden;

      .form-content {
        flex-grow: 1;

        .props-form {
          padding-inline: 20px;
          padding-block: 20px;
        }
      }
    }
  }
`

const SchemaField = createSchemaField({
  components: {},
});

export const SettingsPanel: FC<SettingsPanelWidgetProps> = observer(({className, components, formProps, children}) => {
  const operation = useOperation()
  const {selectionNode, tree} = operation!

  const settingsNode = selectionNode || tree

  const form = useMemo(() => {
    console.log('settings selectionNode', selectionNode)
    console.log('settings selectionNode', selectionNode?.designerProps)
    if (!selectionNode) {
      return createForm()
    }

    const form = createForm({
      initialValues: settingsNode?.defaultProps,
      // values: selectionNode?.schema,
      effects() {
        onFormValuesChange((form: any) => {
          selectionNode!.schema = merge(selectionNode!.schema, form.values);
          if (selectionNode!.root == selectionNode) {

          }
        });
      },
    });

    form.setValues(settingsNode?.schema)
    return form;
  }, [settingsNode, settingsNode?.id]);

  /**
   * 如果有Form组件，则使用Form组件包裹，如果没有则使用FormProvider包裹
   * @param children
   */
  const formRender = (children: React.ReactNode) => {
    const formComp = components?.['Form'];
    if (!form) {
      return null
    }
    if (formComp) {
      return React.createElement(formComp, {form, ...formProps}, children);
    } else {
      return React.createElement(FormProvider, {form}, children);
    }
  };

  return <Panel className={className}>
    <div className={`settings-header`}>
      <div className={`settings-header-title`}>
        属性设置
      </div>
    </div>
    <div className={`settings-body`}>
      <div className={`form-wrapper`}>
        <div className={`form-content`}>
          <div className={`props-form`}>
            {formRender(
              <SchemaField
                components={components}
                schema={settingsNode?.designerProps}
              />,
            )}
          </div>
        </div>
      </div>

    </div>
  </Panel>
})

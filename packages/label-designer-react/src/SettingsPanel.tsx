import React, {useMemo} from "react";
import {FC} from "react";
import {useOperation} from "./hooks";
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
  flex: 0 0 280px;
  width: 280px;
  border-left: 1px solid #ebeef5;
`

const SchemaField = createSchemaField({
  components: {},
});

export const SettingsPanel: FC<SettingsPanelWidgetProps> = observer(({className, components, formProps,children}) => {
  const operation = useOperation()
  const {selectionNode} = operation!

  const form = useMemo(() => {
    console.log('selectionNode', selectionNode)
    console.log('selectionNode', selectionNode?.designerProps)
    if (!selectionNode) {
      return createForm()
    }

    const form = createForm({
      initialValues: selectionNode?.designerProps?.defaultProps,
      // values: selectionNode?.schema,
      effects() {
        onFormValuesChange((form: any) => {
          selectionNode!.schema = merge(selectionNode!.schema, form.values);
          if (selectionNode!.root == selectionNode) {

          }
        });
      },
    });

    form.setValues(selectionNode?.schema)
    return form;
  }, [selectionNode, selectionNode?.id]);

  /**
   * 如果有Form组件，则使用Form组件包裹，如果没有则使用FormProvider包裹
   * @param children
   */
  const formRender = (children: React.ReactNode) => {
    const formComp = components?.['Form'];
    debugger
    if (!form){
      return null
    }
    if (formComp) {
      return React.createElement(formComp, {form, ...formProps}, children);
    } else {
      return React.createElement(FormProvider, {form}, children);
    }
  };

  return <Panel className={className}>
    {/*<div className={`properties-body`}>*/}
    {/*  {formRender(*/}
    {/*    <SchemaField*/}
    {/*      components={components}*/}
    {/*      schema={{*/}
    {/*        type: 'object',*/}
    {/*        properties: {*/}
    {/*          input: {*/}
    {/*            type: 'string',*/}
    {/*            'x-component': 'Input',*/}
    {/*          },*/}
    {/*          select: {*/}
    {/*            type: 'string',*/}
    {/*            'x-component': 'Select',*/}
    {/*            'x-component-props': {*/}
    {/*              style: {*/}
    {/*                width: 200,*/}
    {/*                marginTop: 20,*/}
    {/*              },*/}
    {/*            },*/}
    {/*          },*/}
    {/*        },*/}
    {/*      }}*/}
    {/*    />,*/}
    {/*  )}*/}
    {/*</div>*/}
    {children}
  </Panel>
})

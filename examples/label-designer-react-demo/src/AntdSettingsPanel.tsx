import {SettingsPanel} from "@trionesdev/label-designer-react";
import {Form, FormItem, Input,Select, Switch} from "@trionesdev/formily-antd";
import {createForm} from "@formily/core";
import {createSchemaField, Field} from "@formily/react";



export const AntdSettingsPanel = () => {

  const form = createForm()

  const SchemaField = createSchemaField({
    components: {
      Input,
    },
  })

  return <SettingsPanel components={{Form, FormItem, Input,Select, Switch}}>
{/*<Form form={ form}>*/}
{/*      <SchemaField*/}
{/*        components={{Input,Select, Switch}}*/}
{/*        schema={{*/}
{/*          type: 'object',*/}
{/*          properties: {*/}
{/*            input: {*/}
{/*              type: 'string',*/}
{/*              'x-component': 'Input',*/}
{/*            },*/}
{/*            select: {*/}
{/*              type: 'string',*/}
{/*              'x-component': 'Select',*/}
{/*              'x-component-props': {*/}
{/*                style: {*/}
{/*                  width: 200,*/}
{/*                  marginTop: 20,*/}
{/*                },*/}
{/*              },*/}
{/*            },*/}
{/*          },*/}
{/*        }}*/}
{/*      />*/}

{/*</Form>*/}
  </SettingsPanel>
}

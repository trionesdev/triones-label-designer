import {SettingsPanel} from "@trionesdev/label-designer-react";
import {Form, FormItem, Input, NumberPicker, Select, Switch} from "@trionesdev/formily-antd";


export const AntdSettingsPanel = () => {

  return <SettingsPanel
    components={{Form, FormItem, Input, NumberPicker, Select, Switch}}
    formProps={{layout: 'vertical'}}
  />
}

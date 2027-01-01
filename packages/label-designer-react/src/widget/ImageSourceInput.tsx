import React, {ChangeEvent, FC, useRef} from "react";
import styled from "@emotion/styled";

type ImageSourceInputProps = {
  value?: string
  onChange?: (value?: string) => void
}

const Wrapper = styled.div`
  display: flex;
  gap: 8px;

  input[type=text], button {
    font: inherit;
    color: inherit;
    border: 1px solid #d9d9d9;
    border-radius: 6px;
    background: #fff;
    padding: 4px 11px;
  }

  input[type=text] {
    flex: 1;
    min-width: 0;
  }

  button {
    flex-shrink: 0;
    cursor: pointer;
  }

  input[type=text]:focus-visible, button:hover, button:focus-visible {
    border-color: #4096ff;
    outline: none;
  }
`

/** 图片来源：填写地址，或选择本地图片（转为 data URL 保存在 schema 中） */
export const ImageSourceInput: FC<ImageSourceInputProps> = ({value, onChange}) => {
  const fileRef = useRef<HTMLInputElement>(null)
  const embedded = value?.startsWith('data:')

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    // 清空以便再次选择同一文件
    e.target.value = ''
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => onChange?.(reader.result as string)
    reader.readAsDataURL(file)
  }

  return <Wrapper>
    <input
      type="text"
      aria-label="图片地址"
      placeholder={embedded ? '已使用本地图片' : '图片地址'}
      value={embedded ? '' : value ?? ''}
      onChange={(e) => onChange?.(e.target.value || undefined)}
    />
    <button type="button" onClick={() => fileRef.current?.click()}>选择图片</button>
    <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile}/>
  </Wrapper>
}

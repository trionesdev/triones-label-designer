import React, {FC, useMemo} from "react";
import {Group, Layer, Line, Rect, Text} from "react-konva";
import {RULER_SIZE} from "../../model/Viewport";

type RuleProps = {
  width: number
  height: number
  /** 每毫米像素数 */
  scale: number
  /** 标签原点在画布上的像素位置 */
  x: number
  y: number
}

type Tick = {
  /** 毫米值 */
  value: number
  /** 画布像素位置 */
  position: number
  size: number
  label?: string
}

/** 可选的主刻度间隔（mm） */
const MAJOR_STEPS = [1, 5, 10, 20, 50, 100, 200, 500, 1000]
const MIN_MAJOR_PX = 50

const RULER_BG = "#ffffff"
const RULER_BORDER = "#c8c8c8"
const TICK_COLOR = "#666"
const ORIGIN_COLOR = "#333"
const LABEL_COLOR = "#444"

const buildTicks = (origin: number, length: number, scale: number): Tick[] => {
  const major = MAJOR_STEPS.find((step) => step * scale >= MIN_MAJOR_PX) ?? MAJOR_STEPS[MAJOR_STEPS.length - 1]
  const minor = major / 10
  const start = Math.ceil((RULER_SIZE - origin) / scale / minor)
  const end = Math.floor((length - origin) / scale / minor)
  const ticks: Tick[] = []

  // 按整数序号迭代，避免小数步长累加误差
  for (let index = start; index <= end; index++) {
    const value = index * minor
    const isMajor = index % 10 === 0
    const isMid = index % 5 === 0
    ticks.push({
      value,
      position: origin + value * scale,
      size: RULER_SIZE * (isMajor ? 0.95 : isMid ? 0.5 : 0.25),
      label: isMajor ? String(value) : undefined,
    })
  }

  return ticks
}

export const Rule: FC<RuleProps> = ({width, height, scale, x: originX, y: originY}) => {
  const horizontalTicks = useMemo(() => buildTicks(originX, width, scale), [originX, width, scale])
  const verticalTicks = useMemo(() => buildTicks(originY, height, scale), [originY, height, scale])

  return (
    <Layer listening={false}>
      <Rect x={0} y={0} width={width} height={RULER_SIZE} fill={RULER_BG}/>
      <Rect x={0} y={0} width={RULER_SIZE} height={height} fill={RULER_BG}/>

      <Line points={[0, RULER_SIZE, width, RULER_SIZE]} stroke={RULER_BORDER} strokeWidth={1}/>
      <Line points={[RULER_SIZE, 0, RULER_SIZE, height]} stroke={RULER_BORDER} strokeWidth={1}/>

      <Group>
        {horizontalTicks.map(({value, position: x, size, label}) => {
          return (
            <Group key={`h-${value}`}>
              <Line
                points={[x, RULER_SIZE, x, RULER_SIZE - size]}
                stroke={value === 0 ? ORIGIN_COLOR : TICK_COLOR}
                strokeWidth={0.5}
              />
              {label !== undefined && (
                <Text
                  x={x + 1}
                  y={0}
                  text={label}
                  fontSize={10}
                  fill={LABEL_COLOR}
                />
              )}
            </Group>
          )
        })}
      </Group>

      <Group>
        {verticalTicks.map(({value, position: y, size, label}) => {
          return (
            <Group key={`v-${value}`}>
              <Line
                points={[RULER_SIZE, y, RULER_SIZE - size, y]}
                stroke={value === 0 ? ORIGIN_COLOR : TICK_COLOR}
                strokeWidth={0.5}
              />
              {label !== undefined && (
                <Text
                  x={4}
                  y={y - 2}
                  text={label}
                  fontSize={10}
                  fill={LABEL_COLOR}
                  rotation={-90}
                  offsetY={3}
                />
              )}
            </Group>
          )
        })}
      </Group>

      <Group x={0} y={0}>
        <Rect x={0} y={0} width={RULER_SIZE} height={RULER_SIZE} fill={RULER_BG}/>
        <Text height={RULER_SIZE} width={RULER_SIZE} text="mm" fontSize={10} verticalAlign={"middle"} align={"center"}
              fill={LABEL_COLOR}/>
      </Group>
    </Layer>
  )
}

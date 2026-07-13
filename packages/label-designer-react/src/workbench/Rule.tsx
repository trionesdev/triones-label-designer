import React, {FC, useMemo} from "react";
import {Group, Layer, Line, Rect, Text} from "react-konva";

type RuleProps = {
  width: number
  height: number
  offsetX?: number
  offsetY?: number
}

type Tick = {
  canvasPos: number
  size: number
  label?: string
}

const RULER_SIZE = 20
const MINOR_STEP = 2
const MAJOR_STEP = 100

const RULER_BG = "#ffffff"
const RULER_BORDER = "#c8c8c8"
const TICK_COLOR = "#666"
const ORIGIN_COLOR = "#333"
const LABEL_COLOR = "#444"

const alignStart = (value: number, step: number) => Math.floor(value / step) * step
const alignEnd = (value: number, step: number) => Math.ceil(value / step) * step

const buildTicks = (min: number, max: number, rulerSize: number): Tick[] => {
  const ticks: Tick[] = []
  const start = alignStart(min, MINOR_STEP)
  const end = alignEnd(max, MINOR_STEP)

  for (let canvasPos = start; canvasPos <= end; canvasPos += MINOR_STEP) {
    const isMajor = canvasPos % MAJOR_STEP === 0
    const isMid = canvasPos % 10 === 0 && !isMajor
    ticks.push({
      canvasPos,
      size: isMajor ? rulerSize - 1 : isMid ? rulerSize * 0.55 : rulerSize * 0.1,
      label: isMajor ? String(canvasPos) : undefined,
    })
  }

  return ticks
}

export const Rule: FC<RuleProps> = ({width, height, offsetX = 0, offsetY = 0}) => {
  const originX = Math.max(0, -offsetX)
  const originY = Math.max(0, -offsetY)

  const viewMinX = -originX
  const viewMaxX = width - originX
  const viewMinY = -originY
  const viewMaxY = height - originY

  const horizontalTicks = useMemo(
    () => buildTicks(viewMinX, viewMaxX, RULER_SIZE),
    [viewMinX, viewMaxX],
  )

  const verticalTicks = useMemo(
    () => buildTicks(viewMinY, viewMaxY, RULER_SIZE),
    [viewMinY, viewMaxY],
  )

  const toStageX = (canvasX: number) => originX + canvasX
  const toStageY = (canvasY: number) => originY + canvasY

  return (
    <Layer listening={false}>
      <Rect x={0} y={0} width={width} height={RULER_SIZE} fill={RULER_BG}/>
      <Rect x={0} y={0} width={RULER_SIZE} height={height} fill={RULER_BG}/>

      <Line points={[0, RULER_SIZE, width, RULER_SIZE]} stroke={RULER_BORDER} strokeWidth={1}/>
      <Line points={[RULER_SIZE, 0, RULER_SIZE, height]} stroke={RULER_BORDER} strokeWidth={1}/>

      <Line
        points={[toStageX(0), 0, toStageX(0), RULER_SIZE]}
        stroke={ORIGIN_COLOR}
        strokeWidth={1}
      />
      <Line
        points={[0, toStageY(0), RULER_SIZE, toStageY(0)]}
        stroke={ORIGIN_COLOR}
        strokeWidth={1}
      />

      <Group>
        {horizontalTicks.map(({canvasPos, size, label}) => {
          const x = toStageX(canvasPos)
          return (
            <Group key={`h-${canvasPos}`}>
              <Line
                points={[x, RULER_SIZE, x, RULER_SIZE - size]}
                stroke={canvasPos === 0 ? ORIGIN_COLOR : TICK_COLOR}
                strokeWidth={0.5}
              />
              {label !== undefined && x >= RULER_SIZE && (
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
        {verticalTicks.map(({canvasPos, size, label}) => {
          const y = toStageY(canvasPos)
          return (
            <Group key={`v-${canvasPos}`}>
              <Line
                points={[RULER_SIZE, y, RULER_SIZE - size, y]}
                stroke={canvasPos === 0 ? ORIGIN_COLOR : TICK_COLOR}
                strokeWidth={0.5}
              />
              {label !== undefined && y >= RULER_SIZE && (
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

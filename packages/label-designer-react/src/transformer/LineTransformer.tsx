import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
} from "react";
import {Group} from "react-konva";
import Konva from "konva";
import {
  LineTransformer as Transformer,
  type LineOrientation,
  type LineEndpoints,
  type LineTransformerConfig,
} from "@trionesdev/label-designer-core";

export type {LineOrientation, LineEndpoints};

export type LineTransformerProps = Omit<
  LineTransformerConfig,
  "nodes" | "displayEnabled"
> & {
  /** 是否显示；false 时即使已附着节点也不绘制 */
  visible?: boolean;
};

export type LineTransformerHandle = {
  nodes: {
    (): Konva.Node[];
    (nodes: Konva.Node[]): void;
  };
  forceUpdate: () => void;
  getLayer: () => Konva.Layer | null;
};

/**
 * React 薄封装：内部使用命令式 {@link LineTransformer}，对外保持 ref Handle API。
 */
export const LineTransformer = forwardRef<
  LineTransformerHandle,
  LineTransformerProps
>((props, ref) => {
  const hostRef = useRef<Konva.Group>(null);
  const trRef = useRef<Transformer | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useLayoutEffect(() => {
    const host = hostRef.current;
    const layer = host?.getLayer();
    if (!layer) return;

    const {visible = true, ...config} = propsRef.current;
    const tr = new Transformer({
      ...config,
      displayEnabled: visible,
    });
    layer.add(tr);
    trRef.current = tr;

    return () => {
      tr.destroy();
      trRef.current = null;
    };
    // 仅挂载一次；后续 props 由下方 effect 同步
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;

    const {
      visible = true,
      anchorsEnabled = true,
      orientation,
      minLength,
    } = props;

    tr.displayEnabled(visible);
    tr.anchorsEnabled(anchorsEnabled);
    tr.orientation(orientation);
    if (minLength !== undefined) {
      tr.minLength(minLength);
    }
  }, [
    props.visible,
    props.anchorsEnabled,
    props.orientation,
    props.minLength,
  ]);

  useImperativeHandle(
    ref,
    () => ({
      nodes: ((next?: Konva.Node[]) => {
        const tr = trRef.current;
        if (!tr) {
          return next === undefined ? [] : undefined;
        }
        if (next === undefined) {
          return tr.nodes();
        }
        tr.nodes(next);
      }) as LineTransformerHandle["nodes"],
      forceUpdate: () => {
        trRef.current?.forceUpdate();
      },
      getLayer: () =>
        trRef.current?.getLayer() ?? hostRef.current?.getLayer() ?? null,
    }),
    [],
  );

  // 占位节点：用于拿到 Layer；LineTransformer 作为同层兄弟命令式挂载，避免被 react-konva reconcile 清掉
  return <Group ref={hostRef} listening={false} />;
});

LineTransformer.displayName = "LineTransformer";

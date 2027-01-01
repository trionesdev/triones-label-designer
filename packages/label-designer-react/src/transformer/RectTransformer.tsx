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
  PlaneTransformer as Transformer,
  type PlaneAnchorName as AnchorName,
  type PlaneTransformerBox as TransformerBox,
  type PlaneTransformerConfig as TransformerConfig,
} from "@trionesdev/label-designer-core";

export type {AnchorName, TransformerBox};

export type RectTransformerProps = Omit<TransformerConfig, "nodes" | "displayEnabled"> & {
  /** 是否显示；false 时即使已附着节点也不绘制 */
  visible?: boolean;
};

export type RectTransformerHandle = {
  nodes: {
    (): Konva.Node[];
    (nodes: Konva.Node[]): void;
  };
  forceUpdate: () => void;
  getLayer: () => Konva.Layer | null;
};

/**
 * React 薄封装：内部使用命令式 {@link Transformer}，对外保持 ref Handle API。
 */
export const RectTransformer = forwardRef<
  RectTransformerHandle,
  RectTransformerProps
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
      ignoreStroke = false,
      enabledAnchors,
      keepRatio,
      draggable,
    } = props;

    tr.displayEnabled(visible);
    tr.anchorsEnabled(anchorsEnabled);
    tr.ignoreStroke(ignoreStroke);
    if (enabledAnchors) {
      tr.enabledAnchors(enabledAnchors);
    }
    if (keepRatio !== undefined) {
      tr.keepRatio(keepRatio);
    }
    if (draggable !== undefined) {
      tr.draggable(draggable);
    }
  }, [
    props.visible,
    props.anchorsEnabled,
    props.ignoreStroke,
    props.enabledAnchors,
    props.keepRatio,
    props.draggable,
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
      }) as RectTransformerHandle["nodes"],
      forceUpdate: () => {
        trRef.current?.forceUpdate();
      },
      getLayer: () =>
        trRef.current?.getLayer() ?? hostRef.current?.getLayer() ?? null,
    }),
    [],
  );

  // 占位节点：用于拿到 Layer；Transformer 作为同层兄弟命令式挂载，避免被 react-konva reconcile 清掉
  return <Group ref={hostRef} listening={false} />;
});

RectTransformer.displayName = "RectTransformer";

import { createUsePuck, useGetPuck } from "@puckeditor/core";
import { ArrowLeftRight } from "lucide-react";
import { useEffect, useState } from "react";
import type { BuilderConfig, BuilderData } from "../../types/blocks";
import { swapNodes } from "../../utils/swap";
import { IconAction } from "./IconAction";

const usePuck = createUsePuck<BuilderConfig>();

/** Chọn A, bấm nút, chọn B: hoán đổi đúng vị trí. Kéo thả của Puck chỉ chèn nên không thay được thao tác này. */
export function SwapAction({ run }: { run: (action: () => Promise<string | void>) => Promise<void> }) {
  const getPuck = useGetPuck();
  const selectedId = usePuck((s) => s.selectedItem?.props.id ?? null);
  const [sourceId, setSourceId] = useState<string | null>(null);

  useEffect(() => {
    if (!sourceId || !selectedId || selectedId === sourceId) return;
    void run(async () => {
      setSourceId(null);
      const { appState, dispatch } = getPuck();
      const data = swapNodes(appState.data as BuilderData, sourceId, selectedId);
      dispatch({ type: "setData", data, recordHistory: true });
      return "Đã đổi chỗ hai thành phần.";
    });
  }, [sourceId, selectedId, run, getPuck]);

  const toggle = () => {
    setSourceId(sourceId ? null : selectedId);
    void run(async () =>
      sourceId ? undefined : "Chọn thành phần muốn đổi chỗ. Bấm lại nút Đổi chỗ để hủy.",
    );
  };

  return (
    <IconAction
      label="Đổi chỗ với…"
      aria-pressed={sourceId !== null}
      disabled={!selectedId && !sourceId}
      onClick={toggle}
    >
      <ArrowLeftRight />
    </IconAction>
  );
}

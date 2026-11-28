"use client";

import type { ReactNode } from "react";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export type WorkspacePane = "side" | "code" | "output";

/**
 * A full-height workspace: text on one side, the editor above its output on the other. On phones
 * the three panes become tabs; `pane` is the one in view there. Panes stay mounted either way.
 */
export function WorkspaceLayout({
  header,
  side,
  sideLabel,
  editor,
  output,
  pane,
  onPaneChange,
}: {
  header: ReactNode;
  side: ReactNode;
  sideLabel: string;
  editor: ReactNode;
  output: ReactNode;
  pane: WorkspacePane;
  onPaneChange: (pane: WorkspacePane) => void;
}) {
  const isMobile = useIsMobile();

  return (
    <div className="-m-4 flex h-[calc(100svh-3.5rem)] flex-col sm:-m-6 md:h-svh">
      {header}
      {isMobile ? (
        <>
          <PanelTabs
            value={pane}
            onChange={onPaneChange}
            className="shrink-0 border-b px-3 py-1"
            size="sm"
            fill
            tabs={[
              { value: "side", label: sideLabel },
              { value: "code", label: "Code" },
              { value: "output", label: "Output" },
            ]}
          />
          <div className="min-h-0 flex-1">
            <div className={cn("h-full", pane !== "side" && "hidden")}>{side}</div>
            <div className={cn("h-full", pane !== "code" && "hidden")}>{editor}</div>
            <div className={cn("h-full", pane !== "output" && "hidden")}>{output}</div>
          </div>
        </>
      ) : (
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize="42%" minSize="25%" maxSize="60%">
            {side}
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel>
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="58%" minSize="20%">
                {editor}
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="42%" minSize="15%">
                {output}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </div>
  );
}

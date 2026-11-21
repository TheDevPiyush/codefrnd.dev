"use client";

import {
  CaretRightIcon,
  DotsThreeIcon,
  FileIcon,
  FilePlusIcon,
  FolderIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  PencilSimpleIcon,
  PlayIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type TreeAction =
  | { kind: "new-file" | "new-folder"; parent: string }
  | { kind: "rename" | "delete"; path: string; type: "FILE" | "FOLDER" }
  | { kind: "set-entry"; path: string };

interface TreeNode {
  name: string;
  path: string;
  type: "FILE" | "FOLDER";
  children: TreeNode[];
}

function buildTree(filePaths: string[], folderPaths: string[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", type: "FOLDER", children: [] };
  const add = (path: string, type: TreeNode["type"]) => {
    let parent = root;
    const parts = path.split("/");
    parts.forEach((name, i) => {
      const nodePath = parts.slice(0, i + 1).join("/");
      const isLeaf = i === parts.length - 1;
      let node = parent.children.find((child) => child.name === name);
      if (!node) {
        node = { name, path: nodePath, type: isLeaf ? type : "FOLDER", children: [] };
        parent.children.push(node);
      }
      parent = node;
    });
  };
  folderPaths.forEach((path) => add(path, "FOLDER"));
  filePaths.forEach((path) => add(path, "FILE"));

  const sort = (nodes: TreeNode[]) => {
    nodes.sort((a, b) =>
      a.type === b.type ? a.name.localeCompare(b.name) : a.type === "FOLDER" ? -1 : 1,
    );
    nodes.forEach((node) => sort(node.children));
  };
  sort(root.children);
  return root.children;
}

export function FileTree({
  filePaths,
  folderPaths,
  activePath,
  entryPath,
  dirtyPaths,
  onOpen,
  onAction,
}: {
  filePaths: string[];
  folderPaths: string[];
  activePath: string | null;
  entryPath: string;
  dirtyPaths: Set<string>;
  onOpen: (path: string) => void;
  onAction: (action: TreeAction) => void;
}) {
  const tree = useMemo(() => buildTree(filePaths, folderPaths), [filePaths, folderPaths]);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const toggle = (path: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  const renderNodes = (nodes: TreeNode[], depth: number) =>
    nodes.map((node) => {
      const isFolder = node.type === "FOLDER";
      const isOpen = isFolder && !collapsed.has(node.path);
      return (
        <li key={node.path}>
          <div
            className={cn(
              "group flex h-8 items-center gap-1.5 rounded-lg pr-1 text-sm",
              node.path === activePath
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            style={{ paddingLeft: `${0.5 + depth * 0.875}rem` }}
          >
            <button
              type="button"
              onClick={() => (isFolder ? toggle(node.path) : onOpen(node.path))}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
            >
              {isFolder ? (
                <>
                  <CaretRightIcon
                    className={cn("size-3 shrink-0 transition-transform", isOpen && "rotate-90")}
                  />
                  {isOpen ? (
                    <FolderOpenIcon weight="fill" className="size-4 shrink-0 text-highlight" />
                  ) : (
                    <FolderIcon weight="fill" className="size-4 shrink-0 text-highlight" />
                  )}
                </>
              ) : (
                <FileIcon className="ml-[1.125rem] size-4 shrink-0" />
              )}
              <span className="truncate font-mono text-[13px]">{node.name}</span>
              {dirtyPaths.has(node.path) && (
                <span className="size-1.5 shrink-0 rounded-full bg-foreground/60" />
              )}
              {node.path === entryPath && (
                <PlayIcon
                  weight="fill"
                  className="size-3 shrink-0 text-success"
                  aria-label="Entry file"
                />
              )}
            </button>
            <NodeMenu node={node} isEntry={node.path === entryPath} onAction={onAction} />
          </div>
          {isFolder && isOpen && node.children.length > 0 && (
            <ul>{renderNodes(node.children, depth + 1)}</ul>
          )}
        </li>
      );
    });

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 items-center justify-between border-b pr-1 pl-3">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Files
        </span>
        <div className="flex">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New file"
            onClick={() => onAction({ kind: "new-file", parent: "" })}
          >
            <FilePlusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New folder"
            onClick={() => onAction({ kind: "new-folder", parent: "" })}
          >
            <FolderPlusIcon />
          </Button>
        </div>
      </div>
      <ul className="flex-1 overflow-auto p-1.5">{renderNodes(tree, 0)}</ul>
    </div>
  );
}

function NodeMenu({
  node,
  isEntry,
  onAction,
}: {
  node: TreeNode;
  isEntry: boolean;
  onAction: (action: TreeAction) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Actions for ${node.name}`}
            className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100"
          />
        }
      >
        <DotsThreeIcon weight="bold" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        {node.type === "FOLDER" && (
          <>
            <DropdownMenuItem onClick={() => onAction({ kind: "new-file", parent: node.path })}>
              <FilePlusIcon />
              New file
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAction({ kind: "new-folder", parent: node.path })}>
              <FolderPlusIcon />
              New folder
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        {node.type === "FILE" && !isEntry && (
          <DropdownMenuItem onClick={() => onAction({ kind: "set-entry", path: node.path })}>
            <PlayIcon />
            Run this file
          </DropdownMenuItem>
        )}
        <DropdownMenuItem
          onClick={() => onAction({ kind: "rename", path: node.path, type: node.type })}
        >
          <PencilSimpleIcon />
          Rename / move
        </DropdownMenuItem>
        <DropdownMenuItem
          variant="destructive"
          onClick={() => onAction({ kind: "delete", path: node.path, type: node.type })}
        >
          <TrashIcon />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

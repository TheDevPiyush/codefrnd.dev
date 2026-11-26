"use client";

import { dirname, FilePathSchema, isSameOrDescendant, joinPath } from "@codefrnd/shared";
import {
  ArrowsInLineVerticalIcon,
  CaretRightIcon,
  CopyIcon,
  FileIcon,
  FilePlusIcon,
  FolderIcon,
  FolderOpenIcon,
  FolderPlusIcon,
  PencilSimpleIcon,
  PlayIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

type NodeType = "FILE" | "FOLDER";

interface TreeNode {
  name: string;
  path: string;
  type: NodeType;
  children: TreeNode[];
}

type Editing =
  { kind: "create"; type: NodeType; parent: string } | { kind: "rename"; node: TreeNode };

const indent = (depth: number) => ({ paddingLeft: `${0.5 + depth * 0.875}rem` });

function buildTree(filePaths: string[], folderPaths: string[]) {
  const root: TreeNode = { name: "", path: "", type: "FOLDER", children: [] };
  const index = new Map<string, TreeNode>();
  const add = (path: string, type: NodeType) => {
    let parent = root;
    const parts = path.split("/");
    parts.forEach((name, i) => {
      const nodePath = parts.slice(0, i + 1).join("/");
      let node = index.get(nodePath);
      if (!node) {
        node = {
          name,
          path: nodePath,
          type: i === parts.length - 1 ? type : "FOLDER",
          children: [],
        };
        index.set(nodePath, node);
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
  return { roots: root.children, index };
}

/**
 * The project's files, VS Code style: right-click for actions, names typed in place, drag and
 * drop to move. F2 renames and Delete deletes the focused item.
 */
export function FileTree({
  filePaths,
  folderPaths,
  activePath,
  entryPath,
  dirtyPaths,
  canSetEntry,
  onOpen,
  onCreate,
  onMove,
  onDelete,
  onSetEntry,
}: {
  filePaths: string[];
  folderPaths: string[];
  activePath: string | null;
  entryPath: string;
  dirtyPaths: Set<string>;
  /** Whether "Run this file" applies (not for web projects, which always open index.html). */
  canSetEntry: boolean;
  onOpen: (path: string) => void;
  onCreate: (path: string, type: NodeType) => Promise<void>;
  onMove: (path: string, newPath: string) => Promise<void>;
  onDelete: (path: string, type: NodeType) => void;
  onSetEntry: (path: string) => void;
}) {
  const { roots, index } = useMemo(
    () => buildTree(filePaths, folderPaths),
    [filePaths, folderPaths],
  );
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  const [menuTarget, setMenuTarget] = useState<TreeNode | null>(null);
  const [dragging, setDragging] = useState<TreeNode | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);

  const toggle = (path: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });

  function startCreate(type: NodeType, parent: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      for (let folder = parent; folder; folder = dirname(folder)) next.delete(folder);
      return next;
    });
    setEditing({ kind: "create", type, parent });
  }

  // New items from the header go where the selection is, like an editor's explorer.
  const selectedNode = index.get(selected ?? activePath ?? "");
  const selectedFolder = !selectedNode
    ? ""
    : selectedNode.type === "FOLDER"
      ? selectedNode.path
      : dirname(selectedNode.path);

  function validate(name: string, parent: string, current?: string) {
    const parsed = FilePathSchema.safeParse(joinPath(parent, name));
    if (!parsed.success || name.startsWith("/") || name.endsWith("/")) {
      return "Names can't contain < > : \" \\ | ? * or start or end with a space.";
    }
    if (parsed.data !== current && index.has(parsed.data)) {
      return `"${name}" already exists here.`;
    }
    return null;
  }

  function nodeFromEvent(event: { target: EventTarget }) {
    const row = (event.target as HTMLElement).closest<HTMLElement>("[data-tree-path]");
    return row ? (index.get(row.dataset.treePath!) ?? null) : null;
  }

  // Dropping on a file means its folder, as in VS Code.
  function dropFolderFor(event: DragEvent) {
    const node = nodeFromEvent(event);
    if (!node) return "";
    return node.type === "FOLDER" ? node.path : dirname(node.path);
  }

  const canDrop = (node: TreeNode, folder: string) =>
    dirname(node.path) !== folder && !isSameOrDescendant(folder, node.path);

  function move(node: TreeNode, newPath: string) {
    onMove(node.path, newPath).catch((err: unknown) =>
      toast.error(err instanceof ApiError ? err.message : `Couldn't move ${node.name}`),
    );
  }

  function onKeyDown(event: KeyboardEvent, node: TreeNode) {
    if (event.key === "F2") {
      event.preventDefault();
      setEditing({ kind: "rename", node });
    } else if (event.key === "Delete") {
      event.preventDefault();
      onDelete(node.path, node.type);
    }
  }

  const nameInput = (editingState: Editing, depth: number) => {
    const isRename = editingState.kind === "rename";
    const type = isRename ? editingState.node.type : editingState.type;
    const parent = isRename ? dirname(editingState.node.path) : editingState.parent;
    return (
      <NameInput
        key={isRename ? editingState.node.path : `${parent}:${type}`}
        depth={depth}
        icon={
          type === "FOLDER" ? (
            <FolderIcon weight="fill" className="ml-[1.125rem] size-4 shrink-0 text-highlight" />
          ) : (
            <FileIcon className="ml-[1.125rem] size-4 shrink-0 text-muted-foreground" />
          )
        }
        initial={isRename ? editingState.node.name : ""}
        validate={(name) => validate(name, parent, isRename ? editingState.node.path : undefined)}
        onSubmit={async (name) => {
          const path = FilePathSchema.parse(joinPath(parent, name));
          if (isRename) await onMove(editingState.node.path, path);
          else await onCreate(path, type);
          setSelected(path);
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );
  };

  const renderNodes = (nodes: TreeNode[], parent: string, depth: number): ReactNode => {
    const creating = editing?.kind === "create" && editing.parent === parent ? editing : null;
    const folders = nodes.filter((node) => node.type === "FOLDER").length;
    const rows = nodes.map((node) => {
      if (editing?.kind === "rename" && editing.node.path === node.path) {
        return <li key={node.path}>{nameInput(editing, depth)}</li>;
      }
      const isFolder = node.type === "FOLDER";
      const isOpen = isFolder && !collapsed.has(node.path);
      return (
        <li key={node.path}>
          <button
            type="button"
            data-tree-path={node.path}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", node.path);
              setDragging(node);
            }}
            onDragEnd={() => {
              setDragging(null);
              setDropTarget(null);
            }}
            onClick={() => {
              setSelected(node.path);
              if (isFolder) toggle(node.path);
              else onOpen(node.path);
            }}
            onKeyDown={(event) => onKeyDown(event, node)}
            className={cn(
              "flex h-8 w-full cursor-pointer items-center gap-1.5 rounded-lg pr-2 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
              node.path === activePath
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              menuTarget?.path === node.path && "ring-1 ring-ring",
              isFolder && dropTarget === node.path && "bg-highlight/10 ring-1 ring-highlight",
              dragging?.path === node.path && "opacity-50",
            )}
            style={indent(depth)}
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
            {node.path === entryPath && canSetEntry && (
              <PlayIcon
                weight="fill"
                className="ml-auto size-3 shrink-0 text-success"
                aria-label="Entry file"
              />
            )}
          </button>
          {isFolder && isOpen && renderNodes(node.children, node.path, depth + 1)}
        </li>
      );
    });
    if (creating) {
      // A new folder goes first, a new file after the folders: where it'll be once created.
      const at = creating.type === "FOLDER" ? 0 : folders;
      rows.splice(at, 0, <li key="new">{nameInput(creating, depth)}</li>);
    }
    return rows.length > 0 ? <ul>{rows}</ul> : null;
  };

  const target = menuTarget;
  const targetFolder = target ? (target.type === "FOLDER" ? target.path : null) : "";

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between border-b pr-1 pl-3">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Files
        </span>
        <div className="flex">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New file"
            title="New file"
            onClick={() => startCreate("FILE", selectedFolder)}
          >
            <FilePlusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New folder"
            title="New folder"
            onClick={() => startCreate("FOLDER", selectedFolder)}
          >
            <FolderPlusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Collapse folders"
            title="Collapse folders"
            onClick={() =>
              setCollapsed(
                new Set([...index.values()].filter((n) => n.type === "FOLDER").map((n) => n.path)),
              )
            }
          >
            <ArrowsInLineVerticalIcon />
          </Button>
        </div>
      </div>

      <ContextMenu onOpenChange={(open) => !open && setMenuTarget(null)}>
        <ContextMenuTrigger
          render={
            <div
              className={cn(
                "min-h-0 flex-1 overflow-auto p-1.5",
                dragging && dropTarget === "" && "bg-highlight/5",
              )}
              onContextMenu={(event) => setMenuTarget(nodeFromEvent(event))}
              onClick={(event) => {
                if (!nodeFromEvent(event)) setSelected(null);
              }}
              onDragOver={(event) => {
                if (!dragging) return;
                const folder = dropFolderFor(event);
                if (!canDrop(dragging, folder)) {
                  setDropTarget(null);
                  return;
                }
                event.preventDefault();
                setDropTarget(folder);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) setDropTarget(null);
              }}
              onDrop={(event) => {
                event.preventDefault();
                const folder = dropFolderFor(event);
                if (dragging && canDrop(dragging, folder)) {
                  move(dragging, joinPath(folder, dragging.name));
                }
                setDragging(null);
                setDropTarget(null);
              }}
            />
          }
        >
          {renderNodes(roots, "", 0) ?? (
            <p className="px-2 py-6 text-center text-xs text-muted-foreground">
              No files yet. Right-click to add one.
            </p>
          )}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-56" finalFocus={false}>
          {targetFolder !== null && (
            <>
              <ContextMenuItem onClick={() => startCreate("FILE", targetFolder)}>
                <FilePlusIcon />
                New file
              </ContextMenuItem>
              <ContextMenuItem onClick={() => startCreate("FOLDER", targetFolder)}>
                <FolderPlusIcon />
                New folder
              </ContextMenuItem>
            </>
          )}
          {target && (
            <>
              {target.type === "FILE" && canSetEntry && target.path !== entryPath && (
                <ContextMenuItem onClick={() => onSetEntry(target.path)}>
                  <PlayIcon />
                  Run this file
                </ContextMenuItem>
              )}
              {(target.type === "FOLDER" || (canSetEntry && target.path !== entryPath)) && (
                <ContextMenuSeparator />
              )}
              <ContextMenuItem onClick={() => setEditing({ kind: "rename", node: target })}>
                <PencilSimpleIcon />
                Rename
                <ContextMenuShortcut>F2</ContextMenuShortcut>
              </ContextMenuItem>
              <ContextMenuItem
                onClick={() =>
                  navigator.clipboard
                    .writeText(target.path)
                    .then(() => toast.success("Path copied"))
                    .catch(() => {})
                }
              >
                <CopyIcon />
                Copy path
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem
                variant="destructive"
                onClick={() => onDelete(target.path, target.type)}
              >
                <TrashIcon />
                Delete
                <ContextMenuShortcut>Del</ContextMenuShortcut>
              </ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
    </div>
  );
}

function NameInput({
  depth,
  icon,
  initial,
  validate,
  onSubmit,
  onCancel,
}: {
  depth: number;
  icon: ReactNode;
  initial: string;
  validate: (name: string) => string | null;
  onSubmit: (name: string) => Promise<void>;
  onCancel: () => void;
}) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const finished = useRef(false);

  // Renaming selects the name without its extension, so typing replaces just that.
  useEffect(() => {
    const dot = initial.lastIndexOf(".");
    input.current?.focus();
    input.current?.setSelectionRange(0, dot > 0 ? dot : initial.length);
  }, [initial]);

  async function commit(fromBlur: boolean) {
    if (pending || finished.current) return;
    const name = value.trim();
    const problem = name && name !== initial ? validate(name) : null;
    // Clicking away from an empty, unchanged or invalid name just cancels, like VS Code.
    if (!name || name === initial || (problem && fromBlur)) {
      finished.current = true;
      onCancel();
      return;
    }
    if (problem) {
      setError(problem);
      return;
    }
    setPending(true);
    try {
      await onSubmit(name);
      finished.current = true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
      setPending(false);
      input.current?.focus();
    }
  }

  return (
    <div className="relative flex h-8 items-center gap-1.5 pr-1" style={indent(depth)}>
      {icon}
      <input
        ref={input}
        value={value}
        disabled={pending}
        spellCheck={false}
        aria-label={initial ? `Rename ${initial}` : "Name"}
        aria-invalid={error ? true : undefined}
        onChange={(event) => {
          setValue(event.target.value);
          setError(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            void commit(false);
          } else if (event.key === "Escape") {
            event.preventDefault();
            finished.current = true;
            onCancel();
          }
        }}
        onBlur={() => void commit(true)}
        className="h-6 min-w-0 flex-1 rounded-md border border-ring bg-background px-1.5 font-mono text-[13px] outline-none aria-invalid:border-destructive"
      />
      {pending && <Spinner className="size-3.5 text-muted-foreground" />}
      {error && (
        <p
          role="alert"
          className="absolute inset-x-1 top-full z-20 -mt-0.5 rounded-md border border-destructive bg-popover px-2 py-1.5 text-xs text-destructive shadow-md"
          style={{ marginLeft: indent(depth).paddingLeft }}
        >
          {error}
        </p>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronRight, BookOpen, FolderTree } from "lucide-react";
import type { ClassNode } from "@/types";

type TreeNodeProps = {
  node: ClassNode;
  selectedId?: string;
  onSelect: (node: ClassNode) => void;
  getLabel: (node: ClassNode) => string;
  expandLabel: string;
  collapseLabel: string;
  selectLabel: string;
};

export function TreeNode({
  node,
  selectedId,
  onSelect,
  getLabel,
  expandLabel,
  collapseLabel,
  selectLabel,
}: TreeNodeProps) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = Boolean(node.children?.length);
  const selected = node.id === selectedId;
  const label = getLabel(node);

  const handleClick = () => {
    if (hasChildren) {
      setExpanded((current) => !current);
      return;
    }

    if (node.kind === "subject") onSelect(node);
  };

  return (
    <div className="relative">
      <button
        id={node.id}
        type="button"
        onClick={handleClick}
        aria-expanded={hasChildren ? expanded : undefined}
        aria-controls={hasChildren ? `class-tree-${node.id}` : undefined}
        aria-label={`${hasChildren ? (expanded ? collapseLabel : expandLabel) : selectLabel} ${label}`}
        className={`group flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left shadow-soft-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
          selected
            ? "border-accent bg-accent/10 text-primary shadow-[0_0_20px_rgba(242,169,0,0.3)]"
            : expanded
              ? "border-secondary/40 bg-secondary/5 text-primary"
              : "border-border bg-card text-card-foreground hover:border-secondary/50"
        }`}
      >
        {hasChildren ? (
          <ChevronRight
            aria-hidden="true"
            className={`size-5 shrink-0 text-secondary transition-transform duration-300 ${
              expanded ? "rotate-90" : ""
            }`}
          />
        ) : node.kind === "subject" ? (
          <BookOpen aria-hidden="true" className="size-5 shrink-0 text-secondary" />
        ) : (
          <FolderTree aria-hidden="true" className="size-5 shrink-0 text-secondary" />
        )}
        <span className="font-semibold">{label}</span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && node.children && (
          <motion.div
            id={`class-tree-${node.id}`}
            key="children"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="relative ml-4 overflow-hidden pl-5 pt-3"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 16 100"
              preserveAspectRatio="none"
              className="absolute top-3 bottom-0 left-0 h-[calc(100%-0.75rem)] w-4 text-border"
            >
              <motion.path
                d="M8 0V100"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                exit={{ pathLength: 0 }}
                transition={{ duration: 0.3 }}
              />
            </svg>
            <div className="space-y-3">
              {node.children.map((child) => (
                <div key={child.id} className="relative">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 12"
                    className="absolute top-5 -left-5 h-3 w-5 text-border"
                  >
                    <motion.path
                      d="M0 6H20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  </svg>
                  <TreeNode
                    node={child}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    getLabel={getLabel}
                    expandLabel={expandLabel}
                    collapseLabel={collapseLabel}
                    selectLabel={selectLabel}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

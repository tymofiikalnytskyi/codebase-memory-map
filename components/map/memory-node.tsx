"use client";

import { type NodeProps } from "reactflow";

export function MemoryNode({
  data
}: NodeProps<{
  className: string;
  kind: string;
  label: string;
  path: string;
  summary: string;
}>) {
  return (
    <div className={data.className}>
      <span>{data.kind}</span>
      <strong>{data.label}</strong>
      <small>{data.path}</small>
      <em>{data.summary}</em>
    </div>
  );
}

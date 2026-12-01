"use client";

import {
  useEffect,
  useRef,
  type HTMLAttributes,
  type TableHTMLAttributes,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";

interface TableContainerProps extends HTMLAttributes<HTMLDivElement> {
  mobileCards?: boolean;
}

export function TableContainer({
  className = "",
  mobileCards = true,
  children,
  ...props
}: TableContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !mobileCards) return;

    const syncLabels = () => {
      const headers = Array.from(el.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").trim()
      );
      if (headers.length === 0) return;

      el.querySelectorAll("tbody tr").forEach((row) => {
        const cells = Array.from(row.children).filter(
          (node): node is HTMLTableCellElement => node.tagName === "TD"
        );
        if (cells.length !== headers.length) {
          cells.forEach((td) => td.removeAttribute("data-label"));
          return;
        }
        cells.forEach((td, idx) => {
          td.setAttribute("data-label", headers[idx] || "");
        });
      });
    };

    syncLabels();
    const observer = new MutationObserver(syncLabels);
    observer.observe(el, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [mobileCards, children]);

  return (
    <div
      ref={containerRef}
      className={`w-full bg-white ${
        mobileCards ? "hrd-mobile-cards overflow-x-visible md:overflow-x-auto" : "overflow-x-auto"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function Table({
  className = "",
  children,
  ...props
}: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <table className={`w-full border-collapse text-left text-sm ${className}`} {...props}>
      {children}
    </table>
  );
}

export function TableHeader({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={`border-b border-[#EEF2F6] text-xs font-semibold text-[#64748B] ${className}`}
      {...props}
    >
      {children}
    </thead>
  );
}

export function TableBody({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody className={`divide-y divide-[#F1F5F9] bg-white ${className}`} {...props}>
      {children}
    </tbody>
  );
}

export function TableRow({
  className = "",
  children,
  ...props
}: HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={`transition-colors hover:bg-[#F8FAFC]/80 ${className}`} {...props}>
      {children}
    </tr>
  );
}

export function TableHead({
  className = "",
  children,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={`px-4 py-3 font-semibold leading-snug ${className}`} {...props}>
      {children}
    </th>
  );
}

export function TableCell({
  className = "",
  children,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={`px-4 py-3.5 text-sm text-[#1E293B] align-middle ${className}`} {...props}>
      {children}
    </td>
  );
}

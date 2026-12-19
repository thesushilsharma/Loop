"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  type PaginationState,
  type RowData,
  rowPaginationFeature,
  rowSortingFeature,
  type SortingState,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatCount } from "@/lib/utils";

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
});

export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<typeof dataTableFeatures, TData>();
}

export interface DataTableProps<TData extends RowData> {
  columns: ReadonlyArray<ColumnDef<typeof dataTableFeatures, TData, unknown>>;
  data: TData[];
  filterColumnId?: string;
  filterPlaceholder?: string;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  pageSize?: number;
  emptyMessage?: string;
  getRowClassName?: (row: TData) => string | undefined;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  filterColumnId,
  filterPlaceholder = "Filter rows…",
  filterValue,
  onFilterChange,
  pageSize = 15,
  emptyMessage = "No matching rows.",
  getRowClassName,
}: DataTableProps<TData>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [internalFilters, setInternalFilters] = useState<ColumnFiltersState>(
    [],
  );
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  const isControlledFilter =
    filterColumnId !== undefined && filterValue !== undefined;

  const columnFilters = useMemo<ColumnFiltersState>(() => {
    if (!isControlledFilter) return internalFilters;
    return filterValue ? [{ id: filterColumnId, value: filterValue }] : [];
  }, [isControlledFilter, filterColumnId, filterValue, internalFilters]);

  const currentFilterText = useMemo(() => {
    if (isControlledFilter) return filterValue;
    if (!filterColumnId) return "";
    const found = internalFilters.find((f) => f.id === filterColumnId);
    return typeof found?.value === "string" ? found.value : "";
  }, [isControlledFilter, filterValue, filterColumnId, internalFilters]);

  const handleFilterInput = (nextValue: string) => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    if (onFilterChange) {
      onFilterChange(nextValue);
      return;
    }
    if (!filterColumnId) return;
    setInternalFilters(
      nextValue ? [{ id: filterColumnId, value: nextValue }] : [],
    );
  };

  const table = useTable({
    features: dataTableFeatures,
    data,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: (updater) => {
      if (!isControlledFilter) {
        setInternalFilters(updater);
      }
    },
    onPaginationChange: setPagination,
    state: {
      sorting,
      columnFilters,
      pagination,
    },
  });

  const rows = table.getRowModel().rows;
  const filteredTotal = table.getFilteredRowModel().rows.length;
  const pageCount = table.getPageCount();

  return (
    <div className="flex flex-col gap-4">
      {filterColumnId && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <InputGroup className="max-w-sm bg-card transition-[border-color,box-shadow] duration-150 ease-out">
            <InputGroupAddon>
              <Search
                aria-hidden="true"
                className="transition-colors duration-150 ease-out group-focus-within/input-group:text-primary"
              />
            </InputGroupAddon>
            <InputGroupInput
              ref={inputRef}
              type="search"
              value={currentFilterText}
              onChange={(event) => handleFilterInput(event.target.value)}
              placeholder={filterPlaceholder}
              aria-label={filterPlaceholder}
              autoComplete="off"
              className="[&::-webkit-search-cancel-button]:hidden"
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size="icon-xs"
                aria-label="Clear filter"
                aria-hidden={!currentFilterText}
                tabIndex={currentFilterText ? 0 : -1}
                onClick={() => {
                  handleFilterInput("");
                  inputRef.current?.focus();
                }}
                className={cn(
                  "transition-[opacity,transform,background-color] duration-150 ease-out",
                  currentFilterText
                    ? "scale-100 opacity-100"
                    : "pointer-events-none scale-95 opacity-0",
                )}
              >
                <X aria-hidden="true" />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <span className="text-xs text-muted-foreground tabular-nums">
            {formatCount(filteredTotal)}{" "}
            {filteredTotal === 1 ? "contributor" : "contributors"}
          </span>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow
                key={headerGroup.id}
                className="bg-muted/40 hover:bg-muted/40"
              >
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  className={getRowClassName?.(row.original)}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            Page {pagination.pageIndex + 1} of {pageCount}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft data-icon="inline-start" aria-hidden="true" />
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
              <ChevronRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

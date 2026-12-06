"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import OrdersHeader from "./components/OrdersHeader";
import FiltersBar, { ParcelFilters } from "@/components/FiltersBar";
import OrdersTable from "./components/OrdersTable";
import Pagination from "./components/Pagination";
import { useOrdersData } from "@/hooks/useOrdersData";

// The list remembers its page and filters for this tab, so coming back
// from a parcel's details lands on the same page (e.g. page 2) again.
const STATE_KEY = "parcels_list_state";
const EMPTY_FILTERS: ParcelFilters = { status: null, search: null, searchBy: null };

type ListState = { page: number; filters: ParcelFilters };

const readState = (): ListState => {
  try {
    const raw = sessionStorage.getItem(STATE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return {
        page: Number(s.page) > 0 ? Number(s.page) : 1,
        filters: { ...EMPTY_FILTERS, ...(s.filters || {}) },
      };
    }
  } catch {
    // ignore storage errors
  }
  return { page: 1, filters: EMPTY_FILTERS };
};

const noopSubscribe = () => () => {};

const sameFilters = (a: ParcelFilters, b: ParcelFilters) =>
  a.status === b.status && a.search === b.search && a.searchBy === b.searchBy;

const OrdersList = ({ initial }: { initial: ListState }) => {
  const [currentPage, setCurrentPage] = useState(initial.page);
  const [filters, setFilters] = useState<ParcelFilters>(initial.filters);
  const filtersRef = useRef(initial.filters);
  const { orders, loading, error, pagination } = useOrdersData(
    currentPage,
    10,
    filters
  );

  useEffect(() => {
    try {
      sessionStorage.setItem(STATE_KEY, JSON.stringify({ page: currentPage, filters }));
    } catch {
      // ignore storage errors
    }
  }, [currentPage, filters]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (newFilters: ParcelFilters) => {
    // FiltersBar re-reports its (restored) filters on mount; only a real
    // change goes back to the first page.
    if (sameFilters(filtersRef.current, newFilters)) return;
    filtersRef.current = newFilters;
    setFilters(newFilters);
    setCurrentPage(1);
  };

  const shouldShowPagination =
    pagination && (pagination.total_pages > 1 || orders.length > 0);

  return (
    <div className="mt-2">
      <FiltersBar onFilterChange={handleFilterChange} initialFilters={initial.filters} />
      <div className="mt-4">
        <OrdersTable orders={orders} loading={loading} error={error} />
        {shouldShowPagination && (
          <Pagination
            currentPage={pagination.current_page}
            totalPages={pagination.total_pages}
            totalOrders={pagination.total_orders}
            onPageChange={handlePageChange}
          />
        )}
      </div>
    </div>
  );
};

const OrdersPage = () => {
  // sessionStorage is browser-only: render the list once on the client
  // (false during server render / hydration, true afterwards).
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const initial = useMemo(() => (isClient ? readState() : null), [isClient]);

  return (
    <div className="p-4 sm:p-5 w-full">
      <OrdersHeader />
      {initial && <OrdersList initial={initial} />}
    </div>
  );
};

export default OrdersPage;

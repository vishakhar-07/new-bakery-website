function RecordFilters({
  view,
  setView,
  totalCount,
  todayCount,
  dateFrom,
  dateTo,
  setDateFrom,
  setDateTo,
}) {
  const tabClass = (active) =>
    `px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
      active
        ? "bg-[#5A4A3E] text-white shadow"
        : "bg-[#F7F3ED] text-[#806A58] hover:bg-[#E8DED3]"
    }`;

  const dateClass =
    "border border-[#E8DED3] rounded-xl px-3 py-2 text-sm outline-none focus:border-[#806A58] bg-white";

  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex gap-2">
        <button onClick={() => setView("all")} className={tabClass(view === "all")}>
          All Records ({totalCount})
        </button>
        <button onClick={() => setView("today")} className={tabClass(view === "today")}>
          Today ({todayCount})
        </button>
      </div>

      {view === "all" && (
        <div className="flex flex-wrap items-center gap-2 text-sm text-[#806A58]">
          <span>From</span>
          <input
            type="date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => setDateFrom(e.target.value)}
            className={dateClass}
          />
          <span>To</span>
          <input
            type="date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => setDateTo(e.target.value)}
            className={dateClass}
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => {
                setDateFrom("");
                setDateTo("");
              }}
              className="text-red-600 font-semibold hover:underline"
            >
              Clear dates
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default RecordFilters;
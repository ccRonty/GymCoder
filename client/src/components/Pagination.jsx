export const Pagination = ({ page, limit, total, onPage }) => {
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  return (
    <div className="mt-4 flex items-center justify-between text-sm">
      <span className="text-slate-500">
        Page {page} of {totalPages} | {total} records
      </span>
      <div className="flex gap-2">
        <button
          className="btn btn-ghost"
          type="button"
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          Prev
        </button>
        <button
          className="btn btn-ghost"
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};

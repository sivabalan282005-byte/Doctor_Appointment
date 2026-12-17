// 1 ... 4 5 6 ... 12
function buildPages(page, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = [1];
  if (page > 3) pages.push("...");
  for (let p = Math.max(2, page - 1); p <= Math.min(totalPages - 1, page + 1); p++) {
    pages.push(p);
  }
  if (page < totalPages - 2) pages.push("...");
  pages.push(totalPages);
  return pages;
}

export default function Pagination({ page, totalPages, onChange, from, to, total }) {
  if (total === 0) return null;

  return (
    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 mt-3">
      <div className="text-muted small">
        Showing {from}-{to} of {total}
      </div>

      {totalPages > 1 && (
        <ul className="pagination pagination-sm mb-0">
          <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(page - 1)}>
              <i className="bi bi-chevron-left" />
            </button>
          </li>

          {buildPages(page, totalPages).map((p, i) =>
            p === "..." ? (
              <li key={`dots-${i}`} className="page-item disabled">
                <span className="page-link">...</span>
              </li>
            ) : (
              <li key={p} className={`page-item ${p === page ? "active" : ""}`}>
                <button className="page-link" onClick={() => onChange(p)}>
                  {p}
                </button>
              </li>
            )
          )}

          <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
            <button className="page-link" onClick={() => onChange(page + 1)}>
              <i className="bi bi-chevron-right" />
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
import React, { useState } from 'react';
import './DataTable.css';

/**
 * Reusable DataTable component with search, pagination, and action buttons.
 */
const DataTable = ({ columns, data, onEdit, onDelete, loading, searchPlaceholder = 'Search...' }) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Filter rows based on search term
  const filtered = data.filter((row) =>
    columns.some((col) => {
      const val = col.accessor ? row[col.accessor] : '';
      return String(val || '').toLowerCase().includes(search.toLowerCase());
    })
  );

  // Paginate
  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated  = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="datatable__loading">
        <div className="spinner"></div>
        <span>Loading data...</span>
      </div>
    );
  }

  return (
    <div className="datatable">
      {/* Search bar */}
      <div className="datatable__toolbar">
        <input
          type="text"
          className="datatable__search"
          placeholder={searchPlaceholder}
          value={search}
          onChange={handleSearch}
          aria-label="Search"
        />
        <span className="datatable__count">
          {filtered.length} record{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="datatable__wrapper">
        <table className="datatable__table" role="table">
          <thead>
            <tr>
              <th>#</th>
              {columns.map((col) => (
                <th key={col.key || col.accessor}>{col.header}</th>
              ))}
              {(onEdit || onDelete) && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2} className="datatable__empty">
                  No records found
                </td>
              </tr>
            ) : (
              paginated.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td>{(page - 1) * pageSize + idx + 1}</td>
                  {columns.map((col) => (
                    <td key={col.key || col.accessor}>
                      {col.render ? col.render(row) : row[col.accessor]}
                    </td>
                  ))}
                  {(onEdit || onDelete) && (
                    <td>
                      <div className="datatable__actions">
                        {onEdit && (
                          <button
                            className="btn btn--sm btn--outline"
                            onClick={() => onEdit(row)}
                            aria-label={`Edit ${row.name || row.id}`}
                          >
                            ✏️ Edit
                          </button>
                        )}
                        {onDelete && (
                          <button
                            className="btn btn--sm btn--danger"
                            onClick={() => onDelete(row)}
                            aria-label={`Delete ${row.name || row.id}`}
                          >
                            🗑️ Delete
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="datatable__pagination">
          <button
            className="btn btn--sm btn--outline"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            ← Prev
          </button>
          <span className="datatable__page-info">
            Page {page} of {totalPages}
          </span>
          <button
            className="btn btn--sm btn--outline"
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default DataTable;

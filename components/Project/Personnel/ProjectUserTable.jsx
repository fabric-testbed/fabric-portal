import React, { useState, useMemo, useCallback } from "react";
import Pagination from "../../common/Pagination";
import _ from "lodash";
import paginate from "../../../utils/paginate";
import Link from "next/link";
import { Search, ArrowUp, ArrowDown } from "lucide-react";

const thStyle = {
  padding: "9px 14px",
  background: "var(--fp-surface-alt)",
  borderBottom: "1px solid var(--fp-border)",
  fontSize: 10,
  fontWeight: 600,
  letterSpacing: ".08em",
  textTransform: "uppercase",
  color: "var(--fp-faint)",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 14px",
  borderBottom: "1px solid var(--fp-border-soft)",
  fontSize: 12,
  color: "var(--fp-ink-body)",
};

const ProjectUserTable = ({ canUpdate, users, personnelType, inputText, operation, onUpdateUsers }) => {
  const [pageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState({ path: "name", order: "asc" });
  const [searchQuery, setSearchQuery] = useState("");
  const [checkedUserIDs, setCheckedUserIDs] = useState([]);

  const handleCheckUser = useCallback((userID) => {
    setCheckedUserIDs(prev => {
      if (!prev.includes(userID)) {
        return [...prev, userID];
      } else {
        return prev.filter(id => id !== userID);
      }
    });
  }, []);

  const handleSort = (path) => {
    setSortColumn(prev => ({
      path,
      order: prev.path === path && prev.order === "asc" ? "desc" : "asc",
    }));
  };

  const handlePageChange = (page, pagesCount) => {
    if (page === -1 && currentPage > 1) {
      setCurrentPage(currentPage - 1);
    } else if (page === -2 && currentPage < pagesCount) {
      setCurrentPage(currentPage + 1);
    } else {
      setCurrentPage(page);
    }
  };

  const reloadPageData = () => {
    const lowercaseQuery = searchQuery.toLowerCase();
    let filtered = users.filter(user => user.email ?
      (user.name.toLowerCase().includes(lowercaseQuery) || user.email.toLowerCase().includes(lowercaseQuery))
      :
      user.name.toLowerCase().includes(lowercaseQuery)
    );

    const sorted = _.orderBy(filtered, [sortColumn.path], [sortColumn.order]);
    const checked = sorted.map(user => ({ ...user, isChecked: checkedUserIDs.includes(user.uuid) }));
    const data = paginate(checked, currentPage, pageSize);

    return { totalCount: filtered.length, data: data };
  };

  const handleInputChange = (e) => {
    if (searchQuery !== "" && e.target.value === "") {
      setCurrentPage(1);
      setSearchQuery("");
    } else {
      setSearchQuery(e.target.value);
    }
  };

  const raiseInputKeyDown = (e) => {
    if (e.key === "Enter" && e.target.value) {
      setCurrentPage(1);
    }
  };

  const { totalCount, data } = reloadPageData();

  const SortIcon = ({ field }) => {
    if (sortColumn.path !== field) return null;
    return sortColumn.order === "asc"
      ? <ArrowUp size={11} style={{ marginLeft: 3 }} />
      : <ArrowDown size={11} style={{ marginLeft: 3 }} />;
  };

  return (
    <div>
      {/* Search input */}
      <div style={{ display: "flex", marginBottom: 8 }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 6, flex: "1 1 0", minWidth: 0,
          height: 32, border: "1px solid var(--fp-border)", background: "var(--fp-surface)", padding: "0 10px",
        }}>
          <Search size={13} color="#9BA3AE" strokeWidth={1.5} />
          <input
            type="text"
            placeholder={inputText}
            value={searchQuery}
            onChange={handleInputChange}
            onKeyDown={raiseInputKeyDown}
            style={{ flex: "1 1 0", minWidth: 0, border: 0, outline: "none", fontSize: 12, color: "var(--fp-ink-body)", background: "transparent" }}
          />
        </div>
      </div>

      {/* Count + selected */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        {checkedUserIDs.length > 0 && (
          <span style={{ fontSize: 12, color: "var(--fp-blue)", fontWeight: 500 }}>{checkedUserIDs.length} row(s) selected.</span>
        )}
        <span style={{ fontSize: 12, color: "var(--fp-muted)", marginLeft: "auto" }}>{totalCount} result(s).</span>
      </div>

      {/* Table */}
      <section style={{ border: "1px solid var(--fp-border)", background: "var(--fp-surface)", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {canUpdate && <th style={{ ...thStyle, width: 36, textAlign: "center" }}></th>}
              <th style={{ ...thStyle, minWidth: 140, cursor: "pointer" }} onClick={() => handleSort("name")}>
                Name <SortIcon field="name" />
              </th>
              <th style={{ ...thStyle, minWidth: 180, cursor: "pointer" }} onClick={() => handleSort("email")}>
                Email <SortIcon field="email" />
              </th>
              <th style={{ ...thStyle, minWidth: 260, cursor: "pointer" }} onClick={() => handleSort("uuid")}>
                ID <SortIcon field="uuid" />
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((user, i) => (
              <tr key={user.uuid || i}>
                {canUpdate && (
                  <td style={{ ...tdStyle, width: 36, textAlign: "center" }}>
                    <input
                      type="checkbox"
                      checked={user.isChecked || false}
                      onChange={() => handleCheckUser(user.uuid)}
                      style={{ accentColor: "#1A73B5", cursor: "pointer" }}
                    />
                  </td>
                )}
                <td style={{ ...tdStyle, fontWeight: 500 }}>
                  <Link href={`/user/public-profile/${user.uuid}`}>{user.name}</Link>
                </td>
                <td style={{ ...tdStyle, fontSize: 11.5, color: "var(--fp-muted)" }}>{user.email}</td>
                <td style={{ ...tdStyle, fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "var(--fp-muted)", wordBreak: "break-all" }}>{user.uuid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Pagination
        itemsCount={totalCount}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={handlePageChange}
      />

      {/* Action button */}
      {canUpdate && (
        <button
          onClick={() => onUpdateUsers(personnelType, checkedUserIDs, operation)}
          disabled={checkedUserIDs.length === 0}
          style={{
            display: "inline-flex", alignItems: "center",
            border: `1px solid ${operation === "remove" ? "#D9534F" : "var(--fp-blue)"}`,
            color: operation === "remove" ? "#D9534F" : "var(--fp-blue)",
            background: "var(--fp-surface)",
            fontSize: 12, fontWeight: 600, padding: "0 14px", height: 32,
            cursor: checkedUserIDs.length === 0 ? "not-allowed" : "pointer",
            opacity: checkedUserIDs.length === 0 ? 0.5 : 1,
            marginTop: 10,
          }}
        >
          {operation === "add" && `Add to ${personnelType}`}
          {operation === "remove" && `Remove from ${personnelType}`}
        </button>
      )}
    </div>
  );
};

export default ProjectUserTable;

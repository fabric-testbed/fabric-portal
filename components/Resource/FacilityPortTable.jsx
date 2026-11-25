import React from "react";
import { ArrowUpDown, Search } from "lucide-react";

const columns = [
  { path: "name",                 label: "Name",            flex: "minmax(120px, 1.4fr)" },
  { path: "site",                 label: "Site",            flex: "minmax(60px, 0.6fr)" },
  { path: "port",                 label: "Port",            flex: "minmax(140px, 1.6fr)" },
  { path: "switchPath",           label: "Switch",          flex: "minmax(160px, 2fr)" },
  { path: "vlan_range",           label: "VLAN Range",      flex: "minmax(90px, 0.8fr)" },
  { path: "allocated_vlan_range", label: "Allocated VLANs", flex: "minmax(90px, 0.8fr)" },
  { path: "description",          label: "Description",     flex: "minmax(140px, 1.8fr)" },
];

const gridCols = columns.map(c => c.flex).join(" ");

const FacilityPortTable = ({ facilityPorts, totalCount, onChange, value, sortColumn, onSort }) => {
  const handleSort = (path) => {
    if (sortColumn.path === path) {
      onSort({ path, order: sortColumn.order === "asc" ? "desc" : "asc" });
    } else {
      onSort({ path, order: "asc" });
    }
  };

  const renderCell = (fp, col) => {
    if (col.path === "vlan_range") {
      return (
        <>
          {fp.vlan_range && fp.vlan_range.length > 0 &&
            fp.vlan_range.map((range, i) => (
              <span key={i} className="res-fp-tag font-mono">[{range}]</span>
            ))
          }
          {!fp.vlan_range && fp.vlan &&
            <span className="res-fp-tag font-mono">{fp.vlan}</span>
          }
        </>
      );
    }
    if (col.path === "allocated_vlan_range") {
      return (
        <>
          {fp.allocated_vlan_range && fp.allocated_vlan_range.length > 0 &&
            fp.allocated_vlan_range.map((range, i) => (
              <span key={i} className="res-fp-tag font-mono">{range}</span>
            ))
          }
        </>
      );
    }
    return <span className="font-mono">{fp[col.path]}</span>;
  };

  return (
    <div className="res-fp-table-outer">
      {/* Header bar */}
      <div className="res-fp-header-bar">
        <span className="res-fp-heading">Facility Ports ({totalCount})</span>
        <div className="res-search-box">
          <Search size={13} />
          <input
            placeholder="Search by name or site"
            value={value}
            onChange={(e) => onChange(e.currentTarget.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="res-fp-scroll">
        <div className="res-fp-grid" style={{ gridTemplateColumns: gridCols }}>
          {/* Column headers */}
          {columns.map(col => (
            <span
              key={col.path}
              className="res-fp-th"
              onClick={() => handleSort(col.path)}
            >
              {col.label} <ArrowUpDown size={10} />
            </span>
          ))}

          {/* Rows */}
          {facilityPorts.map((fp, idx) => (
            <React.Fragment key={fp.name + idx}>
              {columns.map(col => (
                <span key={col.path} className="res-fp-td">
                  {renderCell(fp, col)}
                </span>
              ))}
            </React.Fragment>
          ))}
        </div>

        {facilityPorts.length === 0 && (
          <div className="res-st-empty">No facility ports match your search.</div>
        )}
      </div>
    </div>
  );
};

export default FacilityPortTable;

import React from 'react';

export default function SliverKeyMultiSelect({ keys, selectedKeyIDs, onKeyCheck }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
      {keys.map(key => (
        <label
          key={`sliver-key-${key.uuid}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 7,
            fontSize: 12,
            color: "var(--fp-ink-body)",
            cursor: "pointer",
            margin: 0,
          }}
        >
          <input
            type="checkbox"
            defaultChecked={selectedKeyIDs.includes(key.uuid)}
            onClick={() => onKeyCheck(key.uuid)}
            style={{ accentColor: "#1A73B5", width: 14, height: 14, cursor: "pointer" }}
          />
          {key.comment}
        </label>
      ))}
    </div>
  );
}

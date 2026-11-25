import React from "react";
import KeyCard from "./KeyCard";

const KeyCards = ({ keys, disableKeyDelete }) => {
  return (
    <div style={{
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
      gap: 12,
      alignItems: "start",
    }}>
      {keys.map((key, index) => (
        <KeyCard
          key={`sshkey-card-${index}`}
          data={key}
          disableKeyDelete={disableKeyDelete}
        />
      ))}
    </div>
  );
};

export default KeyCards;

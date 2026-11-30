import React, { useState, useEffect } from "react";
import StorageCard from "./StorageCard";
import { toast } from "react-toastify";
import { getStorage } from "../../../services/storageService";

function PersistentStorage({ projectId }) {
  const [volumes, setVolumes] = useState([]);

  const parseVolumes = (volumes) => {
    const parsedVolumes = [];
    for(const volume of volumes) {
      const parsedVolume = { ...volume };
      parsedVolume.created_on = volume.created_on.substring(0, 10);
      parsedVolume.expires_on = volume.expires_on.substring(0, 10);
      parsedVolumes.push(parsedVolume);
    }

    return parsedVolumes;
  };

  useEffect(() => {
    const loadStorage = async () => {
      try {
        const { data: res } = await getStorage(projectId, 0, 100);
        setVolumes(parseVolumes(res.results));
      } catch (err) {
        toast.error("Failed to load persistent storage.")
      }
    };

    loadStorage();
  }, []);

  return (
    <div id="persistentStorage">
      {
        volumes && volumes.length === 0 &&
        <div style={{ border: "1px solid var(--fp-blue-tint-border)", background: "var(--fp-blue-tint-fill)", padding: "11px 14px", fontSize: 12, color: "var(--fp-ink)" }}>
          No persistent storage volumes allocated for this project. Project Owners can request storage
          by clicking the <b>Request Storage</b> button next to the project name.
        </div>
      }
      {volumes && volumes.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 16 }}>
          {volumes.map((volume, index) => (
            <StorageCard key={`storage-card-${index}`} data={volume} />
          ))}
        </div>
      )}
    </div>
  );
}

export default PersistentStorage;

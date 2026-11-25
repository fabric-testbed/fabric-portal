import React, { useState, useEffect, useRef } from 'react';
import Cytoscape from 'cytoscape';
import FCose from 'cytoscape-fcose';
import CytoscapeComponent from 'react-cytoscapejs';
import { saveAs } from "file-saver";
import _ from "lodash";

Cytoscape.use(FCose);

function setCytoscape(cy){
  return cy;
}

function safeLocalStorageGet(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

export default function Graph({ elements, defaultSize, onNodeSelect, sliceName, isNewSlice, sliceState, onSaveJSON, onUseDraft, onSaveDraft, onClearGraph, className }) {
  const [w, setW] = useState(0);
  const [h, setH] = useState(0);
  const cyRef = useRef(null);
  const containerRef = useRef(null);
  const onNodeSelectRef = useRef(onNodeSelect);

  useEffect(() => {
    onNodeSelectRef.current = onNodeSelect;
  }, [onNodeSelect]);

  useEffect(() => {
    const measure = () => {
      const el = containerRef.current;
      if (!el) return;
      const measuredW = el.offsetWidth;
      if (measuredW > 0) setW(measuredW);
      else setW(window.innerWidth * defaultSize.width);
      const containerH = el.offsetHeight;
      if (containerH > 100) {
        // Subtract toolbar height (~44px)
        setH(containerH - 44);
      } else {
        setH(Math.max(400, window.innerHeight * defaultSize.height));
      }
    };
    // Double rAF to let flex layout fully settle
    requestAnimationFrame(() => requestAnimationFrame(measure));

    const handleResize = () => measure();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const lastCyRef = useRef(null);

  const setUpListeners = (cy) => {
    const SELECT_THRESHOLD = 200;

    const refreshLayout = _.debounce(() => {
      if (!cy || cy.destroyed() || cy.nodes().length === 0) return;
      const layout = {name: 'fcose', infinite: false};
      const l = cy.layout(layout);
      l.one('layoutstop', () => { cy.fit(undefined, 40); });
      l.run();
    }, SELECT_THRESHOLD);

    refreshLayout();

    cy.on('add', 'node',() => {
      refreshLayout();
    });

    cy.on('remove', 'node', () => {
      refreshLayout();
    });

    cy.on('tap', 'node', (event) => {
      onNodeSelectRef.current(event.target["_private"].data);
    });
  }

  const resetGraph = () => {
    const SELECT_THRESHOLD = 200;

    const refreshLayout = _.debounce(() => {
      const layout = {name: 'fcose', infinite: false};
      const l = cyRef.current.layout(layout);
      l.one('layoutstop', () => { cyRef.current.fit(undefined, 40); });
      l.run();
    }, SELECT_THRESHOLD);

    refreshLayout();
  }

  const savePNG = () => {
    var png64 = cyRef.current.png({
      'bg': 'white',
      'full': true,
    });
    saveAs( png64, `${sliceName}.png` );
  }

  const tbBtn = (color) => ({
    border: `1px solid ${color}`,
    color: color,
    background: "#fff",
    fontSize: 11,
    fontWeight: 600,
    padding: "0 10px",
    height: 28,
    cursor: "pointer",
    whiteSpace: "nowrap",
  });

  return(
    <div className={`border${className ? ` ${className}` : ''}`} ref={containerRef} style={{ border: "1px solid #E2E6EA", display: "flex", flexDirection: "column", overflow: "hidden", flex: 1, minHeight: 0 }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "space-between", padding: 6, background: "#F7F9FB", borderBottom: "1px solid #E2E6EA", flexShrink: 0 }}>
        <button onClick={resetGraph} style={tbBtn("#1A73B5")}>Reset Layout</button>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {isNewSlice && (
            <button onClick={onSaveJSON} title="Export the topology setup as JSON file." style={tbBtn("#1A73B5")}>Download JSON</button>
          )}
          <button onClick={savePNG} style={tbBtn("#1A73B5")}>Download PNG</button>
          {isNewSlice && (
            <button
              onClick={onUseDraft}
              disabled={!safeLocalStorageGet("sliceDraft")}
              title="Use the slice topology draft stored in your browser."
              style={{ ...tbBtn("#1E7A45"), opacity: safeLocalStorageGet("sliceDraft") ? 1 : 0.4, cursor: safeLocalStorageGet("sliceDraft") ? "pointer" : "not-allowed" }}
            >
              Use Draft
            </button>
          )}
          {isNewSlice && (
            <button onClick={onSaveDraft} title="Save this slice draft in your current browser. Newly saved draft will override the previous one." style={tbBtn("#1E7A45")}>Save Draft</button>
          )}
          {isNewSlice && (
            <button onClick={onClearGraph} style={tbBtn("#D9534F")}>Clear Topology</button>
          )}
        </div>
      </div>
      {w > 0 && h > 0 ? <CytoscapeComponent
        elements={elements}
        zoom={defaultSize.zoom}
        pan={ { x: 350, y: 275 } }
        minZoom={0.1}
        maxZoom={2}
        wheelSensitivity={0.1}
        style={{ width: w, height: h, flex: 1, minHeight: 0 }}
        cy={(cy) => {
          cyRef.current = setCytoscape(cy);
          if (lastCyRef.current !== cy) {
            lastCyRef.current = cy;
            setUpListeners(cy);
          }
        }}
        stylesheet={[
          {
            "selector": "node",
            "style": {
              "shape": "data(type)",
              "label": "data(label)",
            }
          },
          {
            "selector": "edge",
            "style": {
              "width": 3,
            }
          },
          {
            "selector": ".graphGPU",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/GPU.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphVM",
            "style": {
              "background-color": "#fff",
              "min-width": 150,
              "min-height": 150,
            }
          },
          {
            "selector": ".graphFacility",
            "style": {
              "background-color": "#fff",
              "min-width": 150,
              "min-height": 150,
            }
          },
          {
            "selector": ".graphSmartNIC",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/SmartNIC.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphSharedNIC",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/SharedNIC.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphFPGA",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/FPGA.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphNVME",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/NVME.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphStorage",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/RotatingStorage.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphSwitch",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/Switch.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphLink",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/Link.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 20,
              "width": 40,
            }
          },
          {
            "selector": ".graphNetworkService",
            "style": {
              "background-image": `/imgs/SliceComponentIcons/NetworkService.png`,
              "background-fit": "cover",
              "background-clip": "node",
              "background-color": "#fff",
              "height": 70,
              "width": 100,
            }
          },
          {
            "selector": ".graphInterfaces",
            "style": {
              "height": 8,
              "width": 8,
            }
          },
          // State-based VM/Switch border coloring
          ...(!isNewSlice && sliceState ? (() => {
            const stateStyles = {
              "StableOK":      { "border-color": "#1E7A45", "border-width": 3, "border-style": "solid" },
              "ModifyOK":      { "border-color": "#1E7A45", "border-width": 3, "border-style": "solid" },
              "AllocatedOK":   { "border-color": "#1E7A45", "border-width": 3, "border-style": "solid" },
              "Configuring":   { "border-color": "#D4A017", "border-width": 3, "border-style": "dashed" },
              "Modifying":     { "border-color": "#D4A017", "border-width": 3, "border-style": "dashed" },
              "Nascent":       { "border-color": "#1A73B5", "border-width": 3, "border-style": "dashed" },
              "StableError":   { "border-color": "#D9534F", "border-width": 3, "border-style": "solid" },
              "ModifyError":   { "border-color": "#D9534F", "border-width": 3, "border-style": "solid" },
              "AllocatedError":{ "border-color": "#D9534F", "border-width": 3, "border-style": "solid" },
              "Closing":       { "border-color": "#9BA3AE", "border-width": 2, "border-style": "dashed" },
              "Dead":          { "border-color": "#9BA3AE", "border-width": 2, "border-style": "dashed" },
            };
            const s = stateStyles[sliceState];
            if (!s) return [];
            return [".graphVM", ".graphSwitch", ".graphFacility"].map(sel => ({
              selector: sel,
              style: s,
            }));
          })() : []),
        ]
      }
    /> : <div style={{ flex: 1 }} />}
    </div>
  )
}

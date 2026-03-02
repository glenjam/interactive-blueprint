import React, { useState, useRef, useEffect } from 'react';
import { Download, RotateCcw, Plus, Trash2, Edit2 } from 'lucide-react';

const InteractiveBlueprint = () => {
  const canvasRef = useRef(null);
  const [floors, setFloors] = useState({
    ground: {
      name: 'Ground Floor',
      zones: [
        { id: 1, name: 'PARKING ZONE', x: 50, y: 50, width: 350, height: 280, length: 65, width_m: 58, area: 3770, color: '#00ccff' },
        { id: 2, name: 'STORAGE UNIT', x: 420, y: 50, width: 130, height: 90, length: 25, width_m: 18, area: 450, color: '#00aadd' },
        { id: 3, name: 'SECURITY OFFICE', x: 420, y: 160, width: 130, height: 80, length: 25, width_m: 16, area: 400, color: '#0088bb' },
      ]
    },
    first: {
      name: 'First Floor',
      zones: [
        { id: 1, name: 'MAIN KITCHEN', x: 50, y: 50, width: 230, height: 180, length: 45, width_m: 35, area: 1575, color: '#00ccff' },
        { id: 2, name: 'BOH', x: 310, y: 50, width: 240, height: 180, length: 45, width_m: 35, area: 1575, color: '#00aadd' },
        { id: 3, name: 'PREP AREA', x: 50, y: 260, width: 115, height: 85, length: 28, width_m: 20, area: 560, color: '#0088bb' },
        { id: 4, name: 'COLD STORAGE', x: 180, y: 260, width: 115, height: 85, length: 28, width_m: 20, area: 560, color: '#006699' },
        { id: 5, name: 'DELIVERY', x: 310, y: 260, width: 150, height: 85, length: 29, width_m: 20, area: 580, color: '#004477' },
      ]
    },
    rooftop: {
      name: 'Rooftop',
      zones: [
        { id: 1, name: 'BAR COUNTER', x: 50, y: 50, width: 380, height: 200, length: 85, width_m: 48, area: 4080, color: '#00ccff' },
        { id: 2, name: 'LOUNGE AREA', x: 50, y: 280, width: 380, height: 100, length: 95, width_m: 30, area: 2850, color: '#00aadd' },
        { id: 3, name: 'FACILITIES', x: 50, y: 410, width: 380, height: 80, length: 95, width_m: 15, area: 1425, color: '#0088bb' },
      ]
    }
  });

  const [activeFloor, setActiveFloor] = useState('ground');
  const [draggingZone, setDraggingZone] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [editingZone, setEditingZone] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);

  const handleZoneMouseDown = (zoneId, e) => {
    e.preventDefault();
    const zone = floors[activeFloor].zones.find(z => z.id === zoneId);
    setDraggingZone(zoneId);
    setDragOffset({
      x: e.clientX - zone.x,
      y: e.clientY - zone.y
    });
  };

  const handleMouseMove = (e) => {
    if (draggingZone && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const newX = e.clientX - rect.left - dragOffset.x;
      const newY = e.clientY - rect.top - dragOffset.y;

      setFloors(prev => ({
        ...prev,
        [activeFloor]: {
          ...prev[activeFloor],
          zones: prev[activeFloor].zones.map(zone =>
            zone.id === draggingZone
              ? { ...zone, x: Math.max(0, Math.min(newX, 500)), y: Math.max(0, Math.min(newY, 400)) }
              : zone
          )
        }
      }));
    }
  };

  const handleMouseUp = () => {
    setDraggingZone(null);
  };

  const updateZone = (zoneId, field, value) => {
    setFloors(prev => ({
      ...prev,
      [activeFloor]: {
        ...prev[activeFloor],
        zones: prev[activeFloor].zones.map(zone =>
          zone.id === zoneId
            ? {
              ...zone,
              [field]: isNaN(value) ? value : parseFloat(value),
              ...(field === 'length' || field === 'width_m'
                ? { area: Math.round(parseFloat(value) * (field === 'length' ? zone.width_m : zone.length)) }
                : {})
            }
            : zone
        )
      }
    }));
  };

  const deleteZone = (zoneId) => {
    setFloors(prev => ({
      ...prev,
      [activeFloor]: {
        ...prev[activeFloor],
        zones: prev[activeFloor].zones.filter(z => z.id !== zoneId)
      }
    }));
  };

  const addZone = () => {
    const newId = Math.max(...floors[activeFloor].zones.map(z => z.id), 0) + 1;
    setFloors(prev => ({
      ...prev,
      [activeFloor]: {
        ...prev[activeFloor],
        zones: [
          ...prev[activeFloor].zones,
          {
            id: newId,
            name: `ZONE ${newId}`,
            x: 100,
            y: 100,
            width: 100,
            height: 100,
            length: 20,
            width_m: 20,
            area: 400,
            color: '#00ccff'
          }
        ]
      }
    }));
  };

  const resetLayout = () => {
    setFloors(prevFloors => ({
      ...prevFloors,
      [activeFloor]: {
        ...prevFloors[activeFloor],
        zones: prevFloors[activeFloor].zones.map((zone, idx) => ({
          ...zone,
          x: 50 + (idx * 100),
          y: 50
        }))
      }
    }));
  };

  const exportData = () => {
    const data = JSON.stringify(floors, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blueprint-data.json';
    a.click();
    setShowExportModal(false);
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
      minHeight: '100vh',
      padding: '20px',
      fontFamily: "'Courier Prime', 'Courier New', monospace",
      color: '#e0e0e0'
    }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(to bottom, #003d5c 0%, #002d45 100%)',
          padding: '30px',
          borderBottom: '3px solid #00ccff',
          marginBottom: '30px',
          borderRadius: '8px'
        }}>
          <h1 style={{
            fontSize: '2.5em',
            color: '#00ccff',
            margin: '0 0 20px 0',
            letterSpacing: '3px',
            textTransform: 'uppercase'
          }}>
            Interactive Blueprint Editor
          </h1>
          <p style={{ color: '#88ddff', margin: '0', letterSpacing: '2px' }}>
            Drag zones to reposition • Edit measurements in real-time • Add/remove zones
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '20px' }}>
          {/* Main Canvas */}
          <div>
            {/* Floor Tabs */}
            <div style={{
              display: 'flex',
              gap: '10px',
              marginBottom: '20px',
              borderBottom: '2px solid rgba(0, 204, 255, 0.2)',
              paddingBottom: '10px'
            }}>
              {Object.entries(floors).map(([key, floor]) => (
                <button
                  key={key}
                  onClick={() => setActiveFloor(key)}
                  style={{
                    padding: '12px 20px',
                    background: activeFloor === key ? '#00ccff' : 'rgba(0, 204, 255, 0.1)',
                    color: activeFloor === key ? '#003366' : '#00ccff',
                    border: '2px solid #00ccff',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    letterSpacing: '1px',
                    transition: 'all 0.3s ease',
                    fontFamily: "'Courier Prime', 'Courier New', monospace"
                  }}
                >
                  {floor.name}
                </button>
              ))}
            </div>

            {/* Canvas */}
            <div
              ref={canvasRef}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                background: 'linear-gradient(to bottom, #003d66 0%, #001f33 100%)',
                border: '3px solid #00ccff',
                width: '100%',
                height: '600px',
                position: 'relative',
                borderRadius: '4px',
                overflow: 'hidden',
                backgroundImage: 'repeating-linear-gradient(0deg, rgba(0, 204, 255, 0.05) 0px, rgba(0, 204, 255, 0.05) 1px, transparent 1px, transparent 2px)',
                cursor: draggingZone ? 'grabbing' : 'grab'
              }}
            >
              {/* Grid Pattern */}
              {[...Array(6)].map((_, i) => (
                <div
                  key={`v${i}`}
                  style={{
                    position: 'absolute',
                    left: `${(i + 1) * 16.666}%`,
                    top: '0',
                    width: '1px',
                    height: '100%',
                    background: 'rgba(0, 204, 255, 0.1)',
                    pointerEvents: 'none'
                  }}
                />
              ))}
              {[...Array(6)].map((_, i) => (
                <div
                  key={`h${i}`}
                  style={{
                    position: 'absolute',
                    top: `${(i + 1) * 16.666}%`,
                    left: '0',
                    width: '100%',
                    height: '1px',
                    background: 'rgba(0, 204, 255, 0.1)',
                    pointerEvents: 'none'
                  }}
                />
              ))}

              {/* Zones */}
              {floors[activeFloor].zones.map(zone => (
                <div
                  key={zone.id}
                  onMouseDown={(e) => handleZoneMouseDown(zone.id, e)}
                  style={{
                    position: 'absolute',
                    left: `${zone.x}px`,
                    top: `${zone.y}px`,
                    width: `${zone.width}px`,
                    height: `${zone.height}px`,
                    background: `${zone.color}15`,
                    border: `2px solid ${zone.color}`,
                    borderRadius: '4px',
                    padding: '8px',
                    cursor: draggingZone === zone.id ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    transition: draggingZone === zone.id ? 'none' : 'box-shadow 0.2s ease',
                    boxShadow: draggingZone === zone.id ? `0 0 15px ${zone.color}` : `none`,
                    textAlign: 'center',
                    fontSize: '11px',
                    color: zone.color,
                    fontWeight: 'bold'
                  }}
                  onClick={() => setEditingZone(zone.id)}
                >
                  <div style={{ letterSpacing: '0.5px' }}>{zone.name}</div>
                  <div style={{ fontSize: '10px', opacity: '0.8' }}>{zone.length}m × {zone.width_m}m</div>
                </div>
              ))}
            </div>

            {/* Canvas Controls */}
            <div style={{
              display: 'flex',
              gap: '10px',
              marginTop: '15px',
              justifyContent: 'flex-end'
            }}>
              <button
                onClick={addZone}
                style={{
                  padding: '10px 15px',
                  background: 'rgba(0, 204, 255, 0.1)',
                  color: '#00ccff',
                  border: '2px solid #00ccff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontFamily: "'Courier Prime', 'Courier New', monospace",
                  fontWeight: 'bold'
                }}
              >
                <Plus size={16} /> Add Zone
              </button>
              <button
                onClick={resetLayout}
                style={{
                  padding: '10px 15px',
                  background: 'rgba(0, 204, 255, 0.1)',
                  color: '#00ccff',
                  border: '2px solid #00ccff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontFamily: "'Courier Prime', 'Courier New', monospace",
                  fontWeight: 'bold'
                }}
              >
                <RotateCcw size={16} /> Reset Layout
              </button>
              <button
                onClick={() => setShowExportModal(true)}
                style={{
                  padding: '10px 15px',
                  background: 'rgba(0, 204, 255, 0.1)',
                  color: '#00ccff',
                  border: '2px solid #00ccff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontFamily: "'Courier Prime', 'Courier New', monospace",
                  fontWeight: 'bold'
                }}
              >
                <Download size={16} /> Export
              </button>
            </div>
          </div>

          {/* Sidebar - Zone Properties */}
          <div style={{
            background: 'rgba(0, 51, 102, 0.6)',
            border: '2px solid #00ccff',
            borderRadius: '4px',
            padding: '20px',
            maxHeight: '700px',
            overflowY: 'auto'
          }}>
            <h3 style={{
              color: '#00ccff',
              margin: '0 0 20px 0',
              fontSize: '1.1em',
              borderBottom: '2px solid #00ccff',
              paddingBottom: '10px',
              letterSpacing: '1px',
              textTransform: 'uppercase'
            }}>
              Zone Editor
            </h3>

            {editingZone ? (
              <div>
                {floors[activeFloor].zones
                  .filter(z => z.id === editingZone)
                  .map(zone => (
                    <div key={zone.id}>
                      <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', color: '#00ccff', fontSize: '0.85em', marginBottom: '5px', fontWeight: 'bold' }}>
                          Name
                        </label>
                        <input
                          type="text"
                          value={zone.name}
                          onChange={(e) => updateZone(zone.id, 'name', e.target.value)}
                          style={{
                            width: '100%',
                            padding: '8px',
                            background: 'rgba(0, 0, 0, 0.3)',
                            border: '1px solid #00ccff',
                            color: '#00ccff',
                            borderRadius: '4px',
                            fontFamily: "'Courier Prime', 'Courier New', monospace"
                          }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
                        <div>
                          <label style={{ display: 'block', color: '#00ccff', fontSize: '0.85em', marginBottom: '5px', fontWeight: 'bold' }}>
                            Length (m)
                          </label>
                          <input
                            type="number"
                            value={zone.length}
                            onChange={(e) => updateZone(zone.id, 'length', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '8px',
                              background: 'rgba(0, 0, 0, 0.3)',
                              border: '1px solid #00ccff',
                              color: '#00ccff',
                              borderRadius: '4px',
                              fontFamily: "'Courier Prime', 'Courier New', monospace"
                            }}
                          />
                        </div>
                        <div>
                          <label style={{ display: 'block', color: '#00ccff', fontSize: '0.85em', marginBottom: '5px', fontWeight: 'bold' }}>
                            Width (m)
                          </label>
                          <input
                            type="number"
                            value={zone.width_m}
                            onChange={(e) => updateZone(zone.id, 'width_m', e.target.value)}
                            style={{
                              width: '100%',
                              padding: '8px',
                              background: 'rgba(0, 0, 0, 0.3)',
                              border: '1px solid #00ccff',
                              color: '#00ccff',
                              borderRadius: '4px',
                              fontFamily: "'Courier Prime', 'Courier New', monospace"
                            }}
                          />
                        </div>
                      </div>

                      <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', color: '#00ccff', fontSize: '0.85em', marginBottom: '5px', fontWeight: 'bold' }}>
                          Area (m²) - Auto calculated
                        </label>
                        <input
                          type="number"
                          value={zone.area}
                          disabled
                          style={{
                            width: '100%',
                            padding: '8px',
                            background: 'rgba(0, 0, 0, 0.5)',
                            border: '1px solid rgba(0, 204, 255, 0.3)',
                            color: '#008899',
                            borderRadius: '4px',
                            fontFamily: "'Courier Prime', 'Courier New', monospace",
                            opacity: '0.7'
                          }}
                        />
                      </div>

                      <button
                        onClick={() => deleteZone(zone.id)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: 'rgba(255, 100, 100, 0.1)',
                          color: '#ff6464',
                          border: '2px solid #ff6464',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          fontFamily: "'Courier Prime', 'Courier New', monospace"
                        }}
                      >
                        <Trash2 size={16} /> Delete Zone
                      </button>
                    </div>
                  ))}
              </div>
            ) : (
              <div style={{ color: '#888' }}>
                Click on a zone to edit its properties
              </div>
            )}

            {/* Zone List */}
            <div style={{ marginTop: '30px' }}>
              <h4 style={{
                color: '#00ccff',
                fontSize: '0.95em',
                marginBottom: '12px',
                borderBottom: '1px solid rgba(0, 204, 255, 0.2)',
                paddingBottom: '8px',
                letterSpacing: '1px'
              }}>
                All Zones
              </h4>
              <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                {floors[activeFloor].zones.map(zone => (
                  <div
                    key={zone.id}
                    onClick={() => setEditingZone(zone.id)}
                    style={{
                      padding: '10px',
                      marginBottom: '8px',
                      background: editingZone === zone.id ? 'rgba(0, 204, 255, 0.15)' : 'rgba(0, 204, 255, 0.05)',
                      border: editingZone === zone.id ? '1px solid #00ccff' : '1px solid rgba(0, 204, 255, 0.1)',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.85em',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ color: '#00ccff', fontWeight: 'bold', marginBottom: '4px' }}>
                      {zone.name}
                    </div>
                    <div style={{ color: '#88ddff', fontSize: '0.8em' }}>
                      {zone.length}m × {zone.width_m}m = {zone.area}m²
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && (
        <div style={{
          position: 'fixed',
          top: '0',
          left: '0',
          right: '0',
          bottom: '0',
          background: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: '1000'
        }}>
          <div style={{
            background: '#003366',
            border: '3px solid #00ccff',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h2 style={{ color: '#00ccff', marginBottom: '15px', letterSpacing: '2px' }}>Export Blueprint</h2>
            <p style={{ color: '#cccccc', marginBottom: '20px' }}>
              Export your blueprint data as JSON for backup or sharing.
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={exportData}
                style={{
                  flex: '1',
                  padding: '12px',
                  background: '#00ccff',
                  color: '#003366',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontFamily: "'Courier Prime', 'Courier New', monospace"
                }}
              >
                Download JSON
              </button>
              <button
                onClick={() => setShowExportModal(false)}
                style={{
                  flex: '1',
                  padding: '12px',
                  background: 'rgba(0, 204, 255, 0.1)',
                  color: '#00ccff',
                  border: '2px solid #00ccff',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontFamily: "'Courier Prime', 'Courier New', monospace"
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveBlueprint;

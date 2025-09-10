import React, { useState, useEffect } from 'react';
import { Calendar, Package, FileText, Lock, User } from 'lucide-react';
import { useRouter } from 'next/router';

const HotelWascheApp = () => {
  const router = useRouter();
  const { user } = router.query;

  const usuarios = {
    'R': { name: 'R', type: 'operator', canMark: true },
    'M': { name: 'M', type: 'operator', canMark: true },
    'J': { name: 'J', type: 'operator', canMark: true },
    'B': { name: 'B', type: 'operator', canMark: true },
    'recepcion1': { name: 'Recepción 1', type: 'admin', canMark: false },
    'recepcion2': { name: 'Recepción 2', type: 'admin', canMark: false },
    'recepcion3': { name: 'Recepción 3', type: 'admin', canMark: false }
  };

  const habitaciones = [
    { id: 1, name: "Querelle", type: "double" },
    { id: 3, name: "Märchen", type: "double" },
    { id: 4, name: "Room machine", type: "special" },
    { id: 5, name: "Mauer", type: "double" },
    { id: 6, name: "Tiefsee", type: "single" },
    { id: 7, name: "Steve McQueen", type: "double" },
    { id: 8, name: "Tatort", type: "double" },
    { id: 9, name: "Lese", type: "double" },
    { id: 10, name: "Streetart", type: "double" },
    { id: 11, name: "Bernstein", type: "double" },
    { id: 12, name: "Heimat", type: "double" },
    { id: 13, name: "Liebes", type: "double" },
    { id: 14, name: "Media", type: "double" },
    { id: 15, name: "Japan", type: "double" },
    { id: 16, name: "Paradies", type: "double" },
    { id: 17, name: "Kissenschlacht", type: "double" },
    { id: 18, name: "Eremitage", type: "double" }
  ];

  const inventarioEstandar = {
    double: {
      "Kopfkissenbezüge groß": 2,
      "Kopfkissenbezüge klein": 2,
      "Bettbezüge": 2,
      "Laken groß": 2,
      "Handtücher klein": 2,
      "Handtücher mittel": 2,
      "Handtücher groß": 2,
      "Fußhandtücher mit Logo": 1,
      "Fußhandtücher ohne Logo": 1
    },
    special: {
      "Kopfkissenbezüge groß": 2,
      "Kopfkissenbezüge klein": 2,
      "Bettbezüge": 2,
      "Laken klein": 2,
      "Handtücher klein": 2,
      "Handtücher mittel": 2,
      "Handtücher groß": 2,
      "Fußhandtücher mit Logo": 1,
      "Fußhandtücher ohne Logo": 1
    },
    single: {
      "Kopfkissenbezüge groß": 1,
      "Kopfkissenbezüge klein": 1,
      "Bettbezüge": 1,
      "Laken groß": 1,
      "Handtücher klein": 1,
      "Handtücher mittel": 1,
      "Handtücher groß": 1,
      "Fußhandtücher mit Logo": 1,
      "Fußhandtücher ohne Logo": 1
    }
  };

  const [currentUser, setCurrentUser] = useState(user || 'R');
  const [currentPeriod, setCurrentPeriod] = useState('dienstag');
  const [saubereWasche, setSaubereWasche] = useState({});
  const [blockedRooms, setBlockedRooms] = useState({});
  const [activeTab, setActiveTab] = useState('markieren');
  const [waschzettel, setWaschzettel] = useState([]);
  const [totalAcumulado, setTotalAcumulado] = useState({});

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSaubere = localStorage.getItem('saubereWasche');
      const savedBlocked = localStorage.getItem('blockedRooms');
      const savedWaschzettel = localStorage.getItem('waschzettel');
      const savedTotal = localStorage.getItem('totalAcumulado');
      
      if (savedSaubere) setSaubereWasche(JSON.parse(savedSaubere));
      if (savedBlocked) setBlockedRooms(JSON.parse(savedBlocked));
      if (savedWaschzettel) setWaschzettel(JSON.parse(savedWaschzettel));
      if (savedTotal) setTotalAcumulado(JSON.parse(savedTotal));
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('saubereWasche', JSON.stringify(saubereWasche));
    }
  }, [saubereWasche]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('blockedRooms', JSON.stringify(blockedRooms));
    }
  }, [blockedRooms]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('waschzettel', JSON.stringify(waschzettel));
    }
  }, [waschzettel]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('totalAcumulado', JSON.stringify(totalAcumulado));
    }
  }, [totalAcumulado]);

  useEffect(() => {
    if (user && usuarios[user]) {
      setCurrentUser(user);
    }
  }, [user]);

  if (!user || !usuarios[user]) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Ungültiger Benutzer</h1>
          <p className="text-gray-600">Gültige Benutzer: R, M, J, B, recepcion1, recepcion2, recepcion3</p>
        </div>
      </div>
    );
  }

  const getCurrentDate = () => {
    return new Date().toLocaleDateString('de-DE');
  };

  const getInventario = (habitacion) => {
    return inventarioEstandar[habitacion.type] || inventarioEstandar.double;
  };

  const isRoomBlocked = (habitacionId) => {
    return blockedRooms[habitacionId] !== undefined;
  };

  const canUserMarkRoom = (habitacionId) => {
    const userInfo = usuarios[currentUser];
    if (!userInfo.canMark) return false;
    
    const blocked = blockedRooms[habitacionId];
    if (!blocked) return true;
    
    return blocked.user === currentUser;
  };

  const getSchmutzigRopa = (habitacion) => {
    const inventario = getInventario(habitacion);
    const sauber = saubereWasche[habitacion.id] || {};
    const schmutzig = {};

    Object.keys(inventario).forEach(item => {
      const total = inventario[item];
      const clean = sauber[item] || 0;
      schmutzig[item] = Math.max(0, total - clean);
    });

    return schmutzig;
  };

  const updateSaubereWasche = (habitacionId, item, value) => {
    const userInfo = usuarios[currentUser];
    if (!userInfo.canMark) return;

    const newValue = Math.max(0, parseInt(value) || 0);
    
    if (!isRoomBlocked(habitacionId) && newValue > 0) {
      setBlockedRooms(blocked => ({
        ...blocked,
        [habitacionId]: {
          user: currentUser,
          timestamp: new Date().toLocaleString('de-DE')
        }
      }));
    }
    
    if (!canUserMarkRoom(habitacionId)) return;
    
    setSaubereWasche(prev => ({
      ...prev,
      [habitacionId]: {
        ...prev[habitacionId],
        [item]: newValue
      }
    }));
  };

  const generateWaschzettel = () => {
    const userInfo = usuarios[currentUser];
    if (userInfo.type !== 'admin') {
      alert('Nur Rezeption kann Waschzettel erstellen!');
      return;
    }

    const total = {};
    const date = getCurrentDate();
    
    const allItemTypes = Object.keys(inventarioEstandar.double);
    allItemTypes.forEach(item => {
      total[item] = 0;
    });
    
    habitaciones.forEach(habitacion => {
      const schmutzig = getSchmutzigRopa(habitacion);
      Object.keys(schmutzig).forEach(item => {
        total[item] = (total[item] || 0) + schmutzig[item];
      });
    });

    const nuevoTotalAcumulado = {...totalAcumulado};
    Object.keys(total).forEach(item => {
      nuevoTotalAcumulado[item] = (nuevoTotalAcumulado[item] || 0) + total[item];
    });
    setTotalAcumulado(nuevoTotalAcumulado);

    const markedBy = {};
    Object.entries(blockedRooms).forEach(([roomId, info]) => {
      const room = habitaciones.find(h => h.id.toString() === roomId);
      if (room) {
        markedBy[room.name] = info.user;
      }
    });

    const neuerZettel = {
      id: Date.now(),
      periode: currentPeriod,
      datum: date,
      total: total,
      totalAcumulado: nuevoTotalAcumulado,
      markedBy: markedBy,
      createdBy: currentUser,
      status: 'gesendet'
    };

    setWaschzettel(prev => [...prev, neuerZettel]);
    
    setSaubereWasche({});
    setBlockedRooms({});
    
    const totalPiezasEstaRonda = Object.values(total).reduce((sum, count) => sum + count, 0);
    const totalAcumuladoPiezas = Object.values(nuevoTotalAcumulado).reduce((sum, count) => sum + count, 0);
    
    alert(`Waschzettel für ${currentPeriod.toUpperCase()} erstellt!\nDiese Runde: ${totalPiezasEstaRonda} Teile\nTotal: ${totalAcumuladoPiezas} Teile\nErstellt von: ${usuarios[currentUser].name}`);
  };

  const resetRoom = (habitacionId) => {
    const userInfo = usuarios[currentUser];
    if (userInfo.type !== 'admin') return;

    setSaubereWasche(prev => ({
      ...prev,
      [habitacionId]: {}
    }));
    
    setBlockedRooms(prev => {
      const updated = {...prev};
      delete updated[habitacionId];
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Hotel Wäsche Management</h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{getCurrentDate()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  <span>Periode: {currentPeriod.charAt(0).toUpperCase() + currentPeriod.slice(1)}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <User className="w-3 h-3" />
                <span className="font-medium text-sm">{usuarios[currentUser].name}</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  usuarios[currentUser].type === 'admin' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {usuarios[currentUser].type === 'admin' ? 'Admin' : 'Op'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab('markieren')}
              className={`px-6 py-3 font-medium ${activeTab === 'markieren' 
                ? 'border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-500 hover:text-gray-700'}`}
            >
              Saubere Wäsche markieren
            </button>
            <button
              onClick={() => setActiveTab('waschzettel')}
              className={`px-6 py-3 font-medium ${activeTab === 'waschzettel' 
                ? 'border-b-2 border-blue-500 text-blue-600' 
                : 'text-gray-500 hover:text-gray-700'}`}
            >
              Waschzettel verwalten
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'markieren' && (
              <div>
                <div className="mb-4">
                  <h2 className="text-lg font-semibold mb-4">Saubere Wäsche pro Zimmer markieren</h2>
                  <p className="text-gray-600 text-sm mb-4">
                    Markieren Sie nur die SAUBERE Wäsche, die in jedem Zimmer geblieben ist. 
                    Die App berechnet automatisch die schmutzige Wäsche.
                  </p>
                  {usuarios[currentUser].canMark && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-4">
                      <p className="text-xs text-yellow-800">
                        <strong>Achtung:</strong> Erster Klick sperrt das Zimmer für andere Benutzer.
                      </p>
                    </div>
                  )}
                </div>

                <div className="mb-6">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setCurrentPeriod('dienstag')}
                      className={`px-4 py-2 rounded text-sm ${currentPeriod === 'dienstag' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-700'}`}
                    >
                      Dienstag
                    </button>
                    <button
                      onClick={() => setCurrentPeriod('freitag')}
                      className={`px-4 py-2 rounded text-sm ${currentPeriod === 'freitag' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-200 text-gray-700'}`}
                    >
                      Freitag
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {habitaciones.map(habitacion => {
                    const inventario = getInventario(habitacion);
                    const sauber = saubereWasche[habitacion.id] || {};
                    const schmutzig = getSchmutzigRopa(habitacion);
                    const blocked = isRoomBlocked(habitacion.id);
                    const canMark = canUserMarkRoom(habitacion.id);
                    const blockedInfo = blockedRooms[habitacion.id];
                    
                    return (
                      <div key={habitacion.id} className={`border rounded-lg p-4 ${
                        blocked 
                          ? 'bg-gray-100 border-gray-300' 
                          : 'bg-gray-50'
                      }`}>
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-semibold text-sm text-blue-700">
                            #{habitacion.id} {habitacion.name}
                          </h3>
                          {blocked && (
                            <div className="flex items-center gap-1">
                              <Lock className="w-3 h-3 text-gray-500" />
                              {usuarios[currentUser].type === 'admin' && (
                                <button
                                  onClick={() => resetRoom(habitacion.id)}
                                  className="text-xs bg-red-500 text-white px-1 py-0.5 rounded hover:bg-red-600"
                                >
                                  Reset
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {blocked && blockedInfo && (
                          <div className="mb-2 p-2 bg-blue-50 rounded">
                            <p className="text-xs"><strong>Von:</strong> {usuarios[blockedInfo.user]?.name || blockedInfo.user}</p>
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          {Object.keys(inventario).map(item => (
                            <div key={item} className="space-y-1">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-700 text-xs font-medium">{item}:</span>
                                <span className="text-red-600 font-bold text-xs">
                                  Schmutzig: {schmutzig[item]}
                                </span>
                              </div>
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => updateSaubereWasche(habitacion.id, item, Math.max(0, (sauber[item] || 0) - 1))}
                                  className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${
                                    canMark 
                                      ? 'bg-red-500 hover:bg-red-600 text-white' 
                                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  }`}
                                  disabled={!canMark || (sauber[item] || 0) <= 0}
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  max={inventario[item]}
                                  value={sauber[item] || 0}
                                  onChange={(e) => updateSaubereWasche(habitacion.id, item, e.target.value)}
                                  className={`border rounded px-1 py-1 w-10 text-center text-xs font-medium ${
                                    canMark ? '' : 'bg-gray-100 cursor-not-allowed'
                                  }`}
                                  disabled={!canMark}
                                />
                                <button
                                  onClick={() => updateSaubereWasche(habitacion.id, item, Math.min(inventario[item], (sauber[item] || 0) + 1))}
                                  className={`w-6 h-6 rounded text-xs font-bold flex items-center justify-center ${
                                    canMark 
                                      ? 'bg-green-500 hover:bg-green-600 text-white' 
                                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  }`}
                                  disabled={!canMark || (sauber[item] || 0) >= inventario[item]}
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {usuarios[currentUser].type === 'admin' && (
                  <div className="mt-8 text-center">
                    <button
                      onClick={generateWaschzettel}
                      className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg font-medium"
                    >
                      <FileText className="w-5 h-5 inline mr-2" />
                      Waschzettel für {currentPeriod.toUpperCase()} erstellen
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'waschzettel' && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Waschzettel Historie</h2>
                
                {Object.keys(totalAcumulado).length > 0 && (
                  <div className="mb-6 border rounded-lg p-4 bg-green-50">
                    <h3 className="font-semibold text-lg mb-3 text-green-800">
                      Aktueller Stand {currentPeriod.toUpperCase()}
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {Object.entries(totalAcumulado).map(([item, menge]) => (
                        <div key={item} className="text-sm">
                          <span className="text-gray-600">{item}:</span>
                          <span className="font-bold ml-2 text-green-700">{menge}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-2 text-sm text-green-600">
                      Gesamt: {Object.values(totalAcumulado).reduce((sum, count) => sum + count, 0)} Teile
                    </div>
                  </div>
                )}
                
                {waschzettel.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Noch keine Waschzettel erstellt</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {waschzettel.map(zettel => (
                      <div key={zettel.id} className="border rounded-lg p-4 bg-white">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-lg">
                            Waschzettel {zettel.periode.toUpperCase()} - {zettel.datum}
                          </h3>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">
                              Erstellt von: {usuarios[zettel.createdBy]?.name || zettel.createdBy}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-sm ${
                              zettel.status === 'gesendet' 
                                ? 'bg-blue-100 text-blue-700' 
                                : 'bg-green-100 text-green-700'
                            }`}>
                              {zettel.status === 'gesendet' ? 'Gesendet' : 'Erhalten'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          {Object.entries(zettel.total || {}).map(([item, menge]) => (
                            <div key={item} className="text-sm">
                              <span className="text-gray-600">{item}:</span>
                              <span className="font-medium ml-2">{menge}</span>
                            </div>
                          ))}
                        </div>

                        {zettel.markedBy && Object.keys(zettel.markedBy).length > 0 && (
                          <div className="border-t pt-3">
                            <h4 className="font-medium text-sm mb-2">Markiert von:</h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                              {Object.entries(zettel.markedBy).map(([room, user]) => (
                                <div key={room} className="text-xs">
                                  <span className="text-gray-600">{room}:</span>
                                  <span className="font-medium ml-1">{usuarios[user]?.name || user}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelWascheApp;

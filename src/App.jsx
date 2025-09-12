import React, { useEffect, useState, useRef, useMemo } from 'react';
import { User, Check, X, Plus } from 'lucide-react';

const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}_${Math.random().toString(16).slice(2)}`);

const COLORS = {
  cleanActive: '#8aa10a',
  dirtyBase:   '#7a6192',
  dirtyActive: '#6b5583',
  dirtyMuted:  '#2f2940',
  inactive:    '#3b3b3b',
  textOnDark:  '#ffffff',
  textDisabled:'#9ca3af'
};

export default function HotelManagementApp() {
  const [currentUser, setCurrentUser] = useState('R');
  const users = {
    R: { name: 'R', isAdmin: false },
    J: { name: 'J', isAdmin: false },
    B: { name: 'B', isAdmin: false },
    M: { name: 'M', isAdmin: false },
    'Rezeption 1': { name: 'Rezeption 1', isAdmin: true },
    'Rezeption 2': { name: 'Rezeption 2', isAdmin: true },
    'Rezeption 3': { name: 'Rezeption 3', isAdmin: true }
  };

  const roomNames = [
    'Querelle', 'Promi', 'Märchen', 'Room machine', 'Mauer', 'Tiefsee',
    'Steve McQueen', 'Tatort', 'Lese', 'Streetart', 'Bernstein', 'Heimat',
    'Liebes', 'Media', 'Japan', 'Paradies', 'Kissenschlacht', 'Eremitage'
  ];

  const [rooms, setRooms] = useState(() => {
    const initial = {};
    roomNames.forEach((name, i) => {
      initial[name] = {
        number: i + 1,
        name,
        status: 'schmutzig',
        lockedBy: null,
        lockedAt: null
      };
    });
    return initial;
  });

  const [repairs, setRepairs] = useState({});
  const [showRepairModal, setShowRepairModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [newRepair, setNewRepair] = useState({ description: '', isUrgent: false });
  const repairsEndRef = useRef(null);

  const [shoppingList, setShoppingList] = useState({});
  const [showShoppingModal, setShowShoppingModal] = useState(false);
  const [newShoppingItem, setNewShoppingItem] = useState({
    product: '',
    quantity: '',
    unit: '',
    isUrgent: false,
    selectedReference: '',
    suggestedUnits: '',
    customProduct: ''
  });

  const [orderBatches, setOrderBatches] = useState([]);
  const [activeTab, setActiveTab] = useState('zimmer');

  const isAdmin = ['Rezeption 1', 'Rezeption 2', 'Rezeption 3'].includes(currentUser);
  const isSuperAdmin = currentUser === 'Rezeption 1';

  const predefinedProducts = [
    {
      name: 'Nitrilhandschuhe Kolibri Premium',
      reference: 'Ref. 2134088',
      units: '1 Karton oder 1 Einheit'
    },
    {
      name: 'Transparente Abfallbeutel PRO 73 (18 L, 25 Rollen à 50 Stück)',
      reference: 'Art.-Nr. 2133926',
      units: '1 Karton oder 1 Einheit'
    },
    {
      name: 'Sanitärreiniger und Kalklöser Milizid (10 L) – Dr. Schnell',
      reference: '',
      units: '1 Kanister'
    },
    {
      name: 'Antikal Kalkreiniger (10 × 750 ml)',
      reference: '',
      units: '1 Karton oder 1 Einheit'
    },
    {
      name: 'Glasreiniger (10 L)',
      reference: '',
      units: '1 Kanister'
    },
    {
      name: 'Sonstiges',
      reference: '',
      units: 'Nach Bedarf'
    }
  ];

  useEffect(() => {
    const hasModal = showRepairModal || showShoppingModal;
    if (hasModal) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [showRepairModal, showShoppingModal]);

  useEffect(() => {
    const b = localStorage.getItem('orderBatches');
    const s = localStorage.getItem('shoppingList');
    const r = localStorage.getItem('repairs');
    const rm = localStorage.getItem('rooms');
    
    if (b) setOrderBatches(JSON.parse(b));
    if (s) setShoppingList(JSON.parse(s));
    if (r) setRepairs(JSON.parse(r));
    if (rm) setRooms(JSON.parse(rm));
  }, []);

  useEffect(() => {
    localStorage.setItem('orderBatches', JSON.stringify(orderBatches));
  }, [orderBatches]);

  useEffect(() => {
    localStorage.setItem('shoppingList', JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem('repairs', JSON.stringify(repairs));
  }, [repairs]);

  useEffect(() => {
    localStorage.setItem('rooms', JSON.stringify(rooms));
  }, [rooms]);

  useEffect(() => {
    if (showRepairModal && selectedRoom) {
      repairsEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [repairs, selectedRoom, showRepairModal]);

  const updateRoomStatus = (roomName, status) => {
    if (status === 'sauber') {
      setRooms(prev => ({
        ...prev,
        [roomName]: {
          ...prev[roomName],
          status,
          lockedBy: currentUser,
          lockedAt: new Date().toISOString()
        }
      }));
    } else if (users[currentUser].isAdmin) {
      setRooms(prev => ({
        ...prev,
        [roomName]: {
          ...prev[roomName],
          status,
          lockedBy: null,
          lockedAt: null
        }
      }));
    }
  };

  const addRepair = () => {
    if (!newRepair.description.trim() || !selectedRoom) return;

    const id = uid();
    const repair = {
      id,
      roomName: selectedRoom,
      description: newRepair.description.trim(),
      isUrgent: !!newRepair.isUrgent,
      createdAt: new Date().toISOString(),
      createdBy: currentUser,
      isCompleted: false,
      completedAt: null,
      completedBy: null
    };

    setRepairs(prev => ({ ...prev, [id]: repair }));
    setNewRepair({ description: '', isUrgent: false });
  };

  const completeRepair = (id) => {
    if (!users[currentUser].isAdmin) return;

    setRepairs(prev => ({
      ...prev,
      [id]: {
        ...prev[id],
        isCompleted: true,
        completedAt: new Date().toISOString(),
        completedBy: currentUser
      }
    }));
  };

  const getRoomRepairs = (room) =>
    Object.values(repairs).filter(r => r.roomName === room);

  const hasUrgentRepairs = (room) =>
    getRoomRepairs(room).some(r => r.isUrgent && !r.isCompleted);

  const addShoppingItem = () => {
    const isOther = newShoppingItem.product === 'Sonstiges';
    const nameTrim = (isOther ? newShoppingItem.customProduct : newShoppingItem.product).trim();
    if (!nameTrim) return;

    const qty = Math.max(1, parseInt(newShoppingItem.quantity || '1', 10) || 1);
    if (!newShoppingItem.unit) return;

    const id = uid();
    const item = {
      id,
      product: nameTrim,
      reference: newShoppingItem.selectedReference || '',
      quantity: String(qty),
      unit: newShoppingItem.unit,
      isUrgent: !!newShoppingItem.isUrgent,
      createdAt: new Date().toISOString(),
      createdBy: currentUser,
      isPurchased: false,
      purchasedAt: null,
      purchasedBy: null
    };

    setShoppingList(prev => ({ ...prev, [id]: item }));
    setNewShoppingItem({
      product: '',
      quantity: '',
      unit: '',
      isUrgent: false,
      selectedReference: '',
      suggestedUnits: '',
      customProduct: ''
    });
    setShowShoppingModal(false);
  };

  const markAsPurchased = (id) => {
    if (!isAdmin) return;

    setShoppingList(prev => {
      const item = prev[id];
      if (!item) return prev;

      const updated = {
        ...prev,
        [id]: {
          ...item,
          isPurchased: true,
          purchasedAt: new Date().toISOString(),
          purchasedBy: currentUser
        }
      };
      return updated;
    });
  };

  const removeShoppingItem = (id) => {
    if (!isAdmin) return;

    setShoppingList(prev => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const archiveIndividualItem = (itemId) => {
    if (!isAdmin) return;
    
    const item = shoppingList[itemId];
    if (!item) return;

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');

    const batch = {
      id: uid(),
      date: `${yyyy}-${mm}-${dd}`,
      createdAt: today.toISOString(),
      createdBy: currentUser,
      items: [{ ...item }],
      note: `Einzelarchivierung von ${item.product}`
    };

    setOrderBatches(prev => [batch, ...prev]);
    
    setShoppingList(prev => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  const archiveFromCompleted = (itemId) => {
    if (!isAdmin) return;

    const item = shoppingList[itemId];
    if (!item) return;

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');

    const batch = {
      id: uid(),
      date: `${yyyy}-${mm}-${dd}`,
      createdAt: today.toISOString(),
      createdBy: currentUser,
      items: [{ ...item }],
      note: `Archiviert aus Erledigte: ${item.product}`
    };

    setOrderBatches(prev => [batch, ...prev]);

    setShoppingList(prev => {
      const copy = { ...prev };
      delete copy[itemId];
      return copy;
    });
  };

  const deleteBatch = (batchId) => {
    if (!isSuperAdmin) return;
    setOrderBatches(prev => prev.filter(b => b.id !== batchId));
  };

  const pendingItems = useMemo(
    () => Object.values(shoppingList).filter(i => !i.isPurchased),
    [shoppingList]
  );
  const completedItems = useMemo(
    () => Object.values(shoppingList).filter(i => i.isPurchased),
    [shoppingList]
  );

  return (
    <div className="min-h-screen p-4" style={{ backgroundColor: '#553d2a' }}>
      <div className="rounded-lg shadow-xl p-6 mb-6 text-white" style={{ backgroundColor: '#553d2a' }}>
        <h1 className="text-xl font-bold mb-4 drop-shadow-sm">Hotel-Management-System</h1>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <select 
              value={currentUser} 
              onChange={(e) => setCurrentUser(e.target.value)}
              className="border rounded-lg px-2 py-1 text-sm w-32 text-gray-800 bg-white shadow-sm"
            >
              {Object.entries(users).map(([k, u]) => (
                <option key={k} value={k}>
                  {u.name} {u.isAdmin ? '(Admin)' : ''}
                </option>
              ))}
            </select>
          </div>
          {activeTab === 'bestellungen' && (
            <button
              type="button"
              onClick={() => setShowShoppingModal(true)}
              className="text-white px-3 py-1.5 rounded-lg flex items-center gap-1 text-xs shadow-md transition-colors hover:shadow-lg hover:brightness-95"
              style={{backgroundColor: '#69503c'}}
            >
              <Plus className="w-3 h-3" />
              Neue Bestellung
            </button>
          )}
        </div>
        
        <div className="flex gap-4 border-b border-white border-opacity-30 pb-2">
          <button
            onClick={() => setActiveTab('zimmer')}
            className={`px-4 py-2 rounded-t-lg transition-all ${
              activeTab === 'zimmer' 
                ? 'bg-white bg-opacity-20 text-white font-semibold' 
                : 'text-white text-opacity-70 hover:text-opacity-100 hover:bg-white hover:bg-opacity-10'
            }`}
          >
            Zimmer
          </button>
          <button
            onClick={() => setActiveTab('bestellungen')}
            className={`px-4 py-2 rounded-t-lg transition-all ${
              activeTab === 'bestellungen' 
                ? 'bg-white bg-opacity-20 text-white font-semibold' 
                : 'text-white text-opacity-70 hover:text-opacity-100 hover:bg-white hover:bg-opacity-10'
            }`}
          >
            Bestellungen ({pendingItems.length})
          </button>
          <button
            onClick={() => setActiveTab('archiv')}
            className={`px-4 py-2 rounded-t-lg transition-all ${
              activeTab === 'archiv' 
                ? 'bg-white bg-opacity-20 text-white font-semibold' 
                : 'text-white text-opacity-70 hover:text-opacity-100 hover:bg-white hover:bg-opacity-10'
            }`}
          >
            Archiv ({orderBatches.length})
          </button>
        </div>
      </div>

      {activeTab === 'zimmer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Object.values(rooms).map((room, index) => {
            const roomRepairs = getRoomRepairs(room.name);
            const pendingRepairs = roomRepairs.filter(r => !r.isCompleted);
            const isEven = index % 2 === 0;

            return (
              <div 
                key={room.name} 
                className="backdrop-blur-sm rounded-lg shadow-lg hover:shadow-xl p-4 border transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: isEven ? '#ab9680' : '#c7b69f',
                  borderColor: isEven ? '#907761' : '#ab9680'
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold flex items-center gap-2" style={{color: '#553d2a'}}>
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shadow-md"
                        style={{
                          backgroundColor: isEven ? '#907761' : '#ab9680',
                          color: '#2D1B0F'
                        }}
                      >
                        {room.number}
                      </div>
                      {room.name}
                    </h3>
                  </div>
                </div>

                {(() => {
                  const isClean = room.status === 'sauber';
                  const dirtyDisabledForNonAdmin = isClean && !users[currentUser].isAdmin;
                  
                  return (
                    <div className="flex gap-2 mb-4">
                      <button
                        type="button"
                        onClick={() => updateRoomStatus(room.name, 'sauber')}
                        disabled={isClean}
                        className="flex-1 py-1.5 px-3 rounded-lg font-medium transition-all shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-2"
                        style={{
                          backgroundColor: isClean ? COLORS.cleanActive : COLORS.inactive,
                          color: COLORS.textOnDark
                        }}
                        aria-pressed={isClean}
                        aria-label="Zimmer ist sauber"
                      >
                        <Check className="w-3 h-3 inline mr-1" />
                        Sauber
                      </button>

                      <button
                        type="button"
                        onClick={() => updateRoomStatus(room.name, 'schmutzig')}
                        disabled={dirtyDisabledForNonAdmin}
                        className="flex-1 py-1.5 px-3 rounded-lg font-medium transition-all shadow-sm hover:shadow-md focus-visible:outline-none focus-visible:ring-2"
                        style={{
                          backgroundColor: isClean
                            ? COLORS.dirtyMuted
                            : room.status === 'schmutzig'
                              ? COLORS.dirtyActive
                              : COLORS.dirtyBase,
                          color: dirtyDisabledForNonAdmin ? COLORS.textDisabled : COLORS.textOnDark,
                          opacity: dirtyDisabledForNonAdmin ? 0.75 : 1
                        }}
                        aria-pressed={room.status === 'schmutzig'}
                        aria-label="Zimmer ist schmutzig"
                        title={
                          dirtyDisabledForNonAdmin
                            ? 'Nur Admin darf von sauber zu schmutzig wechseln'
                            : 'Als schmutzig markieren'
                        }
                      >
                        <X className="w-3 h-3 inline mr-1" />
                        Schmutzig
                      </button>
                    </div>
                  );
                })()}

                {room.status === 'sauber' && room.lockedBy && (
                  <div 
                    className="text-xs mb-3 p-2 rounded-lg border shadow-sm"
                    style={{
                      color: '#553d2a',
                      backgroundColor: '#fff9e1',
                      borderColor: '#c7b69f'
                    }}
                  >
                    Als sauber markiert von {room.lockedBy} am{' '}
                    {new Date(room.lockedAt).toLocaleString('de-DE')}
                  </div>
                )}

                <div className="border-t pt-3" style={{borderColor: '#907761'}}>
                  <div 
                    className="flex justify-between items-center mb-2 p-2 rounded-lg transition-all hover:shadow-sm"
                    style={{backgroundColor: 'rgba(255, 249, 225, 0.3)'}}
                  >
                    <span className="text-sm font-medium flex items-center gap-1" style={{color: '#553d2a'}}>
                      <div className="w-1 h-4 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
                      Reparaturen ({pendingRepairs.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRoom(room.name);
                        setShowRepairModal(true);
                      }}
                      className="p-1.5 rounded-lg transition-all shadow-sm hover:shadow-md"
                      style={{backgroundColor: '#e3d7bf', color: '#69503c'}}
                      aria-label="Reparatur hinzufügen"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {roomRepairs.length > 0 && (
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {roomRepairs.map((repair) => (
                        <div
                          key={repair.id}
                          className="text-xs p-2 rounded-lg border backdrop-blur-sm shadow-sm"
                          style={{
                            backgroundColor: repair.isCompleted
                              ? '#fff9e1'
                              : repair.isUrgent
                              ? '#fef2f2'
                              : '#e3d7bf',
                            borderColor: repair.isCompleted
                              ? '#c7b69f'
                              : repair.isUrgent
                              ? '#fecaca'
                              : '#c7b69f'
                          }}
                        >
                          <div className="flex justify-between items-start">
                            <span 
                              className={repair.isCompleted ? 'line-through' : ''}
                              style={{color: repair.isCompleted ? '#6b7280' : '#553d2a'}}
                            >
                              {repair.description}
                            </span>
                            {!repair.isCompleted && users[currentUser].isAdmin && (
                              <button
                                type="button"
                                onClick={() => completeRepair(repair.id)}
                                className="ml-2 p-1 rounded-lg transition-all"
                                style={{color: '#69503c'}}
                                aria-label="Reparatur als erledigt markieren"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <div className="mt-1" style={{color: '#735945'}}>
                            {repair.createdBy} - {new Date(repair.createdAt).toLocaleDateString('de-DE')}
                            {repair.isUrgent && (
                              <span className="text-red-600 font-bold ml-2">DRINGEND</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'bestellungen' && (
        <div className="space-y-6">
          {pendingItems.length > 0 && (
            <div className="backdrop-blur-sm rounded-lg shadow-xl p-6 border" style={{backgroundColor: '#c7b69f', borderColor: '#ab9680'}}>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{color: '#553d2a'}}>
                <div className="w-2 h-6 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
                Offene Bestellungen ({pendingItems.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {pendingItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border backdrop-blur-sm shadow-sm hover:shadow-md transition-all"
                    style={{
                      backgroundColor: item.isUrgent ? '#e3d7bf' : '#fff9e1',
                      borderColor: item.isUrgent ? '#c7b69f' : '#e3d7bf'
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium" style={{color: '#553d2a'}}>{item.product}</div>
                        {item.reference && (
                          <div className="text-xs" style={{color: '#69503c'}}>{item.reference}</div>
                        )}
                        <div className="text-sm" style={{color: '#5f4633'}}>
                          {item.quantity} {item.unit}
                        </div>
                        {item.isUrgent && (
                          <span className="text-red-600 font-bold text-xs">DRINGEND</span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => archiveIndividualItem(item.id)}
                            className="text-xs px-2 py-1 rounded text-white transition-colors hover:brightness-95"
                            style={{backgroundColor: '#3b3b3b'}}
                            aria-label="Einzeln archivieren"
                            title="Nur Admin kann archivieren"
                          >
                            Archivieren
                          </button>
                        )}
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => markAsPurchased(item.id)}
                              className="p-1 rounded-lg transition-all"
                              style={{color: '#69503c'}}
                              aria-label="Als gekauft markieren"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeShoppingItem(item.id)}
                              className="text-red-600 hover:text-red-800 p-1 rounded-lg hover:bg-red-100 transition-all"
                              aria-label="Bestellung löschen"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-xs mt-1" style={{color: '#735945'}}>
                      {item.createdBy} - {new Date(item.createdAt).toLocaleDateString('de-DE')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {completedItems.length > 0 && (
            <div className="backdrop-blur-sm rounded-lg shadow-xl p-6 border" style={{backgroundColor: '#ab9680', borderColor: '#907761'}}>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{color: '#553d2a'}}>
                <div className="w-2 h-6 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
                Erledigte Bestellungen ({completedItems.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {completedItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border backdrop-blur-sm shadow-sm"
                    style={{backgroundColor: '#fff9e1', borderColor: '#c7b69f', opacity: 0.8}}
                  >
                    <div className="font-medium line-through" style={{color: '#735945'}}>{item.product}</div>
                    {item.reference && (
                      <div className="text-xs" style={{color: '#69503c'}}>{item.reference}</div>
                    )}
                    <div className="text-sm" style={{color: '#5f4633'}}>
                      {item.quantity} {item.unit}
                    </div>
                    <div className="text-xs mt-1" style={{color: '#735945'}}>
                      <div>Bestellt von: {item.createdBy} - {new Date(item.createdAt).toLocaleDateString('de-DE')}</div>
                      <div>Erledigt von: {item.purchasedBy} - {new Date(item.purchasedAt).toLocaleDateString('de-DE')}</div>
                    </div>
                    
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => archiveFromCompleted(item.id)}
                        className="mt-2 text-xs px-2 py-1 rounded bg-zinc-900 text-white hover:brightness-95"
                        title="Ins Archiv verschieben"
                      >
                        Archivieren
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingItems.length + completedItems.length === 0 && (
            <div className="backdrop-blur-sm rounded-lg shadow-xl p-8 text-center border" style={{backgroundColor: '#c7b69f', borderColor: '#ab9680'}}>
              <h2 className="text-xl font-bold mb-2" style={{color: '#553d2a'}}>Keine Bestellungen</h2>
              <p className="text-sm" style={{color: '#735945'}}>
                Klicken Sie auf "Neue Bestellung" um die erste Bestellung hinzuzufügen.
              </p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'archiv' && (
        <div className="space-y-6">
          {orderBatches.length > 0 ? (
            <div className="backdrop-blur-sm rounded-lg shadow-xl p-6 border" style={{backgroundColor: '#ab9680', borderColor: '#907761'}}>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2" style={{color: '#553d2a'}}>
                <div className="w-2 h-6 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
                Bestellungsarchiv ({orderBatches.length})
              </h2>
              <div className="space-y-4">
                {orderBatches.map(batch => (
                  <div key={batch.id} className="border rounded-lg p-4" style={{backgroundColor: '#fff9e1', borderColor: '#c7b69f'}}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm font-semibold" style={{color: '#553d2a'}}>
                        {new Date(batch.date + 'T00:00:00').toLocaleDateString('de-DE')} · {batch.items.length} Artikel
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs" style={{color: '#735945'}}>
                          Von {batch.createdBy}
                        </span>
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => deleteBatch(batch.id)}
                            className="text-xs px-2 py-1 rounded bg-red-600 text-white hover:bg-red-700 transition-colors"
                            title="Nur von Rezeption 1 löschbar"
                          >
                            Löschen
                          </button>
                        )}
                      </div>
                    </div>
                    <ul className="text-xs space-y-1 max-h-64 overflow-y-auto" style={{color: '#5f4633'}}>
                      {batch.items.map(item => (
                        <li key={item.id} className="flex items-center justify-between py-1">
                          <span className={item.isPurchased ? 'line-through' : ''}>
                            {item.product} · {item.quantity} {item.unit}
                            {item.isUrgent && <span className="text-red-600 ml-2 font-bold">DRINGEND</span>}
                          </span>
                          <span className="text-zinc-500">{item.reference}</span>
                        </li>
                      ))}
                    </ul>
                    {batch.note && (
                      <p className="text-xs mt-2 p-2 rounded" style={{color: '#553d2a', backgroundColor: '#e3d7bf'}}>
                        {batch.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="backdrop-blur-sm rounded-lg shadow-xl p-8 text-center border" style={{backgroundColor: '#c7b69f', borderColor: '#ab9680'}}>
              <h2 className="text-xl font-bold mb-2" style={{color: '#553d2a'}}>Kein Archiv vorhanden</h2>
              <p className="text-sm" style={{color: '#735945'}}>
                Archivierte Bestellungen erscheinen hier nach dem Abschließen.
              </p>
            </div>
          )}
        </div>
      )}

      {showRepairModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{backgroundColor: 'rgba(0,0,0,0.6)'}}>
          <div className="w-full max-w-2xl max-h-[80vh] rounded-xl shadow-2xl flex flex-col" style={{backgroundColor: '#e3d7bf', border: '1px solid #c7b69f'}}>
            <div className="px-5 py-3 border-b flex items-center justify-between" style={{borderColor: '#c7b69f'}}>
              <h3 className="text-lg font-bold flex items-center gap-2" style={{color: '#553d2a'}}>
                <div className="w-2 h-6 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
                Reparaturen – {selectedRoom}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowRepairModal(false);
                  setSelectedRoom(null);
                  setNewRepair({ description: '', isUrgent: false });
                }}
                className="text-xs px-3 py-1.5 rounded-lg transition-all hover:shadow-md"
                style={{backgroundColor: '#ab9680', color: '#553d2a'}}
              >
                Schließen
              </button>
            </div>

            <div className="px-5 py-4 flex-1 min-h-0 overflow-y-auto space-y-3">
              {getRoomRepairs(selectedRoom).map((repair) => (
                <div
                  key={repair.id}
                  className="p-3 rounded-lg border backdrop-blur-sm shadow-sm"
                  style={{
                    backgroundColor: repair.isCompleted
                      ? '#fff9e1'
                      : repair.isUrgent
                      ? '#fef2f2'
                      : '#ffffff',
                    borderColor: repair.isCompleted
                      ? '#c7b69f'
                      : repair.isUrgent
                      ? '#fecaca'
                      : '#c7b69f'
                  }}
                >
                  <div className="flex justify-between items-start">
                    <span 
                      className={repair.isCompleted ? 'line-through' : ''}
                      style={{color: repair.isCompleted ? '#6b7280' : '#553d2a'}}
                    >
                      {repair.description}
                    </span>
                    {!repair.isCompleted && users[currentUser].isAdmin && (
                      <button
                        type="button"
                        onClick={() => completeRepair(repair.id)}
                        className="ml-2 p-1 rounded-lg transition-all"
                        style={{color: '#69503c'}}
                        aria-label="Reparatur als erledigt markieren"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-1 text-sm" style={{color: '#735945'}}>
                    {repair.createdBy} - {new Date(repair.createdAt).toLocaleDateString('de-DE')}
                    {repair.isUrgent && (
                      <span className="text-red-600 font-bold ml-2">DRINGEND</span>
                    )}
                  </div>
                </div>
              ))}

              <div className="border-t pt-4 space-y-4" style={{borderColor: '#c7b69f'}}>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{color: '#553d2a'}}>
                    Neue Reparatur hinzufügen
                  </label>
                  <textarea
                    value={newRepair.description}
                    onChange={(e) => setNewRepair(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full rounded-lg px-3 py-2 h-24 resize-none transition-all bg-white shadow-sm border"
                    style={{borderColor: '#ab9680'}}
                    placeholder="Beschreiben Sie, was repariert werden muss..."
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="urgentModal"
                    checked={newRepair.isUrgent}
                    onChange={(e) => setNewRepair(prev => ({ ...prev, isUrgent: e.target.checked }))}
                    className="mr-2 w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                  />
                  <label htmlFor="urgentModal" className="text-sm" style={{color: '#553d2a'}}>
                    Als dringend markieren
                  </label>
                </div>

                <button
                  type="button"
                  onClick={addRepair}
                  className="w-full text-white py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg"
                  style={{backgroundColor: '#69503c'}}
                >
                  Reparatur hinzufügen
                </button>
              </div>

              <div ref={repairsEndRef} />
            </div>
          </div>
        </div>
      )}

      {showShoppingModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div 
            className="backdrop-blur-md rounded-xl p-6 w-full max-w-md shadow-2xl border"
            style={{backgroundColor: '#c7b69f', borderColor: '#ab9680'}}
          >
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2" style={{color: '#553d2a'}}>
              <div className="w-2 h-6 rounded shadow-sm" style={{backgroundColor: '#69503c'}}></div>
              Produkt zur Bestellliste hinzufügen
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{color: '#553d2a'}}>
                  Produkt
                </label>
                <select
                  value={newShoppingItem.product}
                  onChange={(e) => {
                    const selectedProduct = predefinedProducts.find(p => p.name === e.target.value);
                    setNewShoppingItem(prev => ({ 
                      ...prev, 
                      product: e.target.value,
                      selectedReference: selectedProduct?.reference || '',
                      suggestedUnits: selectedProduct?.units || ''
                    }));
                  }}
                  className="w-full rounded-lg px-3 py-2 transition-all bg-white shadow-sm border"
                  style={{borderColor: '#907761'}}
                >
                  <option value="">Wählen Sie ein Produkt...</option>
                  {predefinedProducts.map((product) => (
                    <option key={product.name} value={product.name}>
                      {product.name}
                    </option>
                  ))}
                </select>
                
                {newShoppingItem.selectedReference && (
                  <div 
                    className="text-xs mt-1 p-2 rounded-lg border shadow-sm"
                    style={{color: '#5f4633', backgroundColor: '#e3d7bf', borderColor: '#c7b69f'}}
                  >
                    <strong>Referenz:</strong> {newShoppingItem.selectedReference}
                  </div>
                )}
                
                {newShoppingItem.suggestedUnits && newShoppingItem.product !== 'Sonstiges' && (
                  <div 
                    className="text-xs mt-1 p-2 rounded-lg border shadow-sm"
                    style={{color: '#553d2a', backgroundColor: '#fff9e1', borderColor: '#c7b69f'}}
                  >
                    <strong>Verfügbare Einheiten:</strong> {newShoppingItem.suggestedUnits}
                  </div>
                )}

                {newShoppingItem.product === 'Sonstiges' && (
                  <input
                    type="text"
                    placeholder="Geben Sie das Produkt an..."
                    value={newShoppingItem.customProduct || ''}
                    onChange={(e) => setNewShoppingItem(prev => ({ 
                      ...prev, 
                      customProduct: e.target.value 
                    }))}
                    className="w-full rounded-lg px-3 py-2 mt-2 transition-all bg-white shadow-sm border"
                    style={{borderColor: '#907761'}}
                  />
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2" style={{color: '#553d2a'}}>
                  Menge/Einheit
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    value={newShoppingItem.quantity}
                    onChange={(e) => setNewShoppingItem(prev => ({ ...prev, quantity: e.target.value }))}
                    className="w-20 rounded-lg px-3 py-2 transition-all bg-white shadow-sm border"
                    style={{borderColor: '#907761'}}
                    placeholder="1"
                  />
                  <select
                    value={newShoppingItem.unit}
                    onChange={(e) => setNewShoppingItem(prev => ({ ...prev, unit: e.target.value }))}
                    className="flex-1 rounded-lg px-3 py-2 transition-all bg-white shadow-sm border"
                    style={{borderColor: '#907761'}}
                  >
                    <option value="">Einheit wählen...</option>
                    <option value="Karton">Karton</option>
                    <option value="Einheit">Einheit</option>
                    <option value="Kanister">Kanister</option>
                    <option value="Flasche">Flasche</option>
                    <option value="Packung">Packung</option>
                    <option value="Rolle">Rolle</option>
                    <option value="Liter">Liter</option>
                    <option value="Kilogramm">Kilogramm</option>
                    <option value="Stück">Stück</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="urgentShopping"
                  checked={newShoppingItem.isUrgent}
                  onChange={(e) => setNewShoppingItem(prev => ({ ...prev, isUrgent: e.target.checked }))}
                  className="mr-2 w-4 h-4 text-red-600 focus:ring-red-500 rounded"
                />
                <label htmlFor="urgentShopping" className="text-sm" style={{color: '#553d2a'}}>
                  Als dringend markieren
                </label>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                type="button"
                onClick={addShoppingItem}
                className="flex-1 text-white py-2 px-4 rounded-lg transition-all shadow-md hover:shadow-lg"
                style={{backgroundColor: '#69503c'}}
              >
                Hinzufügen
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowShoppingModal(false);
                  setNewShoppingItem({
                    product: '',
                    quantity: '',
                    unit: '',
                    isUrgent: false,
                    selectedReference: '',
                    suggestedUnits: '',
                    customProduct: ''
                  });
                }}
                className="flex-1 py-2 px-4 rounded-lg transition-all shadow-sm hover:shadow-md"
                style={{backgroundColor: '#ab9680', color: '#553d2a'}}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Finding, ActionPlan, ActionHistory } from '../types';
import { CITIES, OPERATIONS, RESPONSIBLES } from '../constants';
import { getFindings, getActionPlans, saveActionPlan } from '../services/sheetService';
import { Search, Plus, Edit2, CheckCircle, ExternalLink } from 'lucide-react';

export const ActionPlanManager: React.FC = () => {
  // Search State
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedOp, setSelectedOp] = useState('');
  const [searchId, setSearchId] = useState('');
  const [foundFinding, setFoundFinding] = useState<Finding | null>(null);
  const [linkedPlans, setLinkedPlans] = useState<ActionPlan[]>([]);
  
  // Editing State
  const [isEditing, setIsEditing] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<Partial<ActionPlan>>({});

  // UI State
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);

  const filteredOperations = OPERATIONS.filter(op => op.parentId === selectedCity);

  const handleSearch = async () => {
    if (!searchId) return;
    setLoadingSearch(true);
    setFoundFinding(null);
    setIsEditing(false);

    try {
      const allFindings = await getFindings();
      // Filter logic: Match ID. If City/Op selected, must match those too.
      const match = allFindings.find(f => {
        const idMatch = f.id === parseInt(searchId);
        const cityMatch = selectedCity ? f.city === selectedCity : true;
        const opMatch = selectedOp ? f.operation === selectedOp : true;
        return idMatch && cityMatch && opMatch;
      });

      if (match) {
        setFoundFinding(match);
        const allPlans = await getActionPlans();
        setLinkedPlans(allPlans.filter(p => p.findingId === match.id));
      } else {
        alert('No se encontró el hallazgo con los criterios seleccionados.');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingSearch(false);
    }
  };

  const startNewPlan = () => {
    if (linkedPlans.length >= 10) {
      alert('Máximo 10 planes permitidos por hallazgo.');
      return;
    }
    const today = new Date();
    // Max 30 days
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30);

    setCurrentPlan({
      findingId: foundFinding!.id,
      id: `PLAN-${foundFinding!.id}-${linkedPlans.length + 1}-${Math.floor(Math.random()*1000)}`, // Mock ID gen
      status: 'Sin Iniciar',
      creationDate: today.toISOString().split('T')[0],
      deadline: maxDate.toISOString().split('T')[0],
      history: []
    });
    setIsEditing(true);
  };

  const startEditPlan = (plan: ActionPlan) => {
    setCurrentPlan({ ...plan });
    setIsEditing(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingSave(true);

    try {
      // Date validation
      if (!currentPlan.id) return; // Should not happen
      
      const isNew = !linkedPlans.find(p => p.id === currentPlan.id);
      
      if (isNew) {
         const createDate = new Date(currentPlan.creationDate!);
         const deadLine = new Date(currentPlan.deadline!);
         const diffTime = Math.abs(deadLine.getTime() - createDate.getTime());
         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
         
         if (diffDays > 30) {
            alert('La fecha de cierre no puede superar los 30 días desde la creación.');
            setLoadingSave(false);
            return;
         }
      }

      // Add History Entry
      const historyEntry: ActionHistory = {
        date: new Date().toISOString(),
        user: 'Usuario Actual', // Mock user
        change: isNew ? 'Creación de plan' : `Actualización de estado a: ${currentPlan.status}`
      };

      const planToSave: ActionPlan = {
        ...currentPlan as ActionPlan,
        history: [...(currentPlan.history || []), historyEntry]
      };

      await saveActionPlan(planToSave, !isNew);
      
      // Refresh local list
      const allPlans = await getActionPlans();
      setLinkedPlans(allPlans.filter(p => p.findingId === foundFinding!.id));
      setIsEditing(false);
      alert(isNew ? 'Plan creado exitosamente' : 'Plan actualizado exitosamente');

    } catch (e) {
      alert('Error al guardar el plan');
    } finally {
      setLoadingSave(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Search Section */}
      <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
        <h2 className="text-xl font-bold mb-4 text-gray-800 flex items-center">
            <Search className="w-5 h-5 mr-2"/> Buscar Hallazgo
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">Ciudad</label>
            <select className="w-full border p-2 rounded" value={selectedCity} onChange={e => {setSelectedCity(e.target.value); setSelectedOp('')}}>
              <option value="">Todas</option>
              {CITIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">Operación</label>
            <select className="w-full border p-2 rounded" value={selectedOp} onChange={e => setSelectedOp(e.target.value)} disabled={!selectedCity}>
              <option value="">Todas</option>
              {filteredOperations.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase">ID Hallazgo</label>
            <input type="number" className="w-full border p-2 rounded" placeholder="Ej: 1001" value={searchId} onChange={e => setSearchId(e.target.value)} />
          </div>
          <button 
            onClick={handleSearch}
            disabled={!searchId || loadingSearch}
            className="bg-gray-800 text-white p-2 rounded hover:bg-gray-900 disabled:opacity-50"
          >
            {loadingSearch ? 'Buscando...' : 'Buscar'}
          </button>
        </div>
      </div>

      {foundFinding && !isEditing && (
        <div className="space-y-6 animate-fade-in">
          {/* Finding Summary */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
             <h3 className="font-bold text-lg text-blue-800 mb-2">Hallazgo #{foundFinding.id} - {foundFinding.type}</h3>
             <p className="text-gray-700 mb-1"><strong>Descripción:</strong> {foundFinding.description}</p>
             <p className="text-sm text-gray-600"><strong>Área:</strong> {foundFinding.area} | <strong>Reportado por:</strong> {foundFinding.reportedBy}</p>
          </div>

          {/* Plans List */}
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-700">Planes de Acción ({linkedPlans.length}/10)</h3>
              <button onClick={startNewPlan} className="bg-green-600 text-white px-4 py-2 rounded flex items-center text-sm hover:bg-green-700">
                <Plus className="w-4 h-4 mr-2"/> Crear Nuevo Plan
              </button>
            </div>

            {linkedPlans.length === 0 ? (
              <p className="text-gray-500 italic text-center py-4">No hay planes creados para este hallazgo.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acción</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Responsable</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {linkedPlans.map(plan => (
                      <tr key={plan.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{plan.id}</td>
                        <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">{plan.action}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{plan.responsible}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${plan.status === 'Cerrado' ? 'bg-green-100 text-green-800' : 
                              plan.status === 'En Gestión' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                            {plan.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <button onClick={() => startEditPlan(plan)} className="text-blue-600 hover:text-blue-900">
                            <Edit2 className="w-4 h-4"/>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create/Edit Form */}
      {isEditing && currentPlan && (
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-blue-500 animate-fade-in">
          <h3 className="text-xl font-bold mb-6 text-gray-800">
             {linkedPlans.find(p => p.id === currentPlan.id) ? 'Actualizar Plan' : 'Nuevo Plan de Acción'}
          </h3>
          
          <form onSubmit={handleSavePlan} className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-gray-700">Acción a ejecutar</label>
               <textarea required className="mt-1 block w-full border-gray-300 rounded-md border p-2" rows={3}
                 value={currentPlan.action || ''}
                 onChange={e => setCurrentPlan({...currentPlan, action: e.target.value})}
               />
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700">Responsable</label>
                 <select required className="mt-1 block w-full border-gray-300 rounded-md border p-2"
                    value={currentPlan.responsible || ''}
                    onChange={e => setCurrentPlan({...currentPlan, responsible: e.target.value})}
                 >
                   <option value="">Seleccione...</option>
                   {RESPONSIBLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                 </select>
               </div>
               <div>
                 <label className="block text-sm font-medium text-gray-700">Fecha Cierre</label>
                 <input required type="date" className="mt-1 block w-full border-gray-300 rounded-md border p-2"
                    value={currentPlan.deadline || ''}
                    onChange={e => setCurrentPlan({...currentPlan, deadline: e.target.value})}
                 />
                 <p className="text-xs text-gray-500 mt-1">Máximo 30 días desde creación ({currentPlan.creationDate})</p>
               </div>
             </div>
             
             {/* Fields only for Update */}
             {linkedPlans.find(p => p.id === currentPlan.id) && (
               <div className="bg-gray-50 p-4 rounded mt-4 border">
                  <h4 className="text-sm font-bold text-gray-700 mb-3">Actualización de Estado</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Estado</label>
                      <select required className="mt-1 block w-full border-gray-300 rounded-md border p-2"
                        value={currentPlan.status || ''}
                        onChange={e => setCurrentPlan({...currentPlan, status: e.target.value as any})}
                      >
                        <option value="Sin Iniciar">Sin Iniciar</option>
                        <option value="En Gestión">En Gestión</option>
                        <option value="Cerrado">Cerrado</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Link Evidencia</label>
                      <input type="text" className="mt-1 block w-full border-gray-300 rounded-md border p-2"
                        placeholder="https://drive.google.com/..."
                        value={currentPlan.evidence || ''}
                        onChange={e => setCurrentPlan({...currentPlan, evidence: e.target.value})}
                      />
                      <p className="text-xs text-gray-500 mt-1">Adjunte link y justificación para cerrar.</p>
                    </div>
                  </div>
               </div>
             )}

             <div className="flex justify-end space-x-3 pt-4">
               <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">
                 Cancelar
               </button>
               <button type="submit" disabled={loadingSave} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                 {loadingSave ? 'Guardando...' : 'Guardar Plan'}
               </button>
             </div>
          </form>
        </div>
      )}
    </div>
  );
};

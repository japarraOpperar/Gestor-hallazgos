import React, { useState } from 'react';
import { FindingType, Finding } from '../types';
import { CITIES, OPERATIONS, AREAS, CATEGORIES_6M, PROCESSES, QUESTIONS, FINDING_TYPES } from '../constants';
import { saveFinding } from '../services/sheetService';
import { AlertCircle, Save } from 'lucide-react';

export const FindingForm: React.FC<{ onSuccess: () => void }> = ({ onSuccess }) => {
  const [type, setType] = useState<FindingType>(FindingType.TOUR_TERRENO);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Finding>>({
    date: new Date().toISOString().split('T')[0],
    has6M: false
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Reset cascading dropdown
    if (name === 'city') {
      setFormData(prev => ({ ...prev, city: value, operation: '' }));
    }
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.checked }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const finalData = { ...formData, type } as Omit<Finding, 'id'>;
      await saveFinding(finalData);
      alert('Hallazgo creado exitosamente y notificación enviada.');
      onSuccess();
    } catch (error) {
      alert('Error al guardar el hallazgo');
    } finally {
      setLoading(false);
    }
  };

  const filteredOperations = OPERATIONS.filter(op => op.parentId === formData.city);

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-gray-800 flex items-center">
        <span className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">1</span>
        Registrar Nuevo Hallazgo
      </h2>

      {/* Type Selector */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Hallazgo</label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {FINDING_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`py-2 px-4 text-sm rounded-md border ${
                type === t
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Common Fields (mostly) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha del hallazgo/auditoría</label>
            <input
              required
              type="date"
              name="date"
              value={formData.date || ''}
              onChange={handleInputChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700">Área</label>
            <select
              required
              name="area"
              value={formData.area || ''}
              onChange={handleInputChange}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
            >
              <option value="">Seleccione...</option>
              {AREAS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
        </div>

        {/* Specific Fields based on Type */}
        
        {(type === FindingType.TOUR_TERRENO || type === FindingType.FIVE_S || type === FindingType.ANALISIS_PROBLEMA) && (
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700">Ciudad</label>
               <select
                 required
                 name="city"
                 value={formData.city || ''}
                 onChange={handleInputChange}
                 className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2"
               >
                 <option value="">Seleccione...</option>
                 {CITIES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700">Operación</label>
               <select
                 required
                 name="operation"
                 value={formData.operation || ''}
                 onChange={handleInputChange}
                 disabled={!formData.city}
                 className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 border p-2 disabled:bg-gray-100"
               >
                 <option value="">Seleccione...</option>
                 {filteredOperations.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
               </select>
             </div>
           </div>
        )}

        {/* Fields specific to Tour Terreno */}
        {type === FindingType.TOUR_TERRENO && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div>
               <label className="block text-sm font-medium text-gray-700">Proceso</label>
               <select required name="process" value={formData.process || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2">
                 <option value="">Seleccione...</option>
                 {PROCESSES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
               </select>
             </div>
             <div>
               <label className="block text-sm font-medium text-gray-700">Pregunta</label>
               <select required name="question" value={formData.question || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2">
                 <option value="">Seleccione...</option>
                 {QUESTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
               </select>
             </div>
             <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700">Zona del Hallazgo</label>
                <input required type="text" name="zone" value={formData.zone || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
             </div>
          </div>
        )}

        {/* Fields for Audit */}
        {type === FindingType.AUDITORIA && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700">Nombre de la Auditoría</label>
              <input required type="text" name="auditName" value={formData.auditName || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700">Requisito de la Auditoría</label>
              <input required type="text" name="auditRequirement" value={formData.auditRequirement || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
            </div>
          </div>
        )}

        {/* Fields for Problem Analysis */}
        {type === FindingType.ANALISIS_PROBLEMA && (
          <div className="grid grid-cols-1 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nombre del Problema</label>
              <input required type="text" name="problemName" value={formData.problemName || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Zona del Hallazgo</label>
                <input required type="text" name="zone" value={formData.zone || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
             </div>
          </div>
        )}
        
        {/* Description & Reporter */}
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Descripción del Hallazgo</label>
            <textarea required rows={3} name="description" value={formData.description || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2"></textarea>
          </div>
        </div>

        {/* 6M Section (Audit & Analysis) */}
        {(type === FindingType.AUDITORIA || type === FindingType.ANALISIS_PROBLEMA) && (
          <div className="bg-blue-50 p-4 rounded-md border border-blue-100">
            <div className="flex items-center mb-2">
              <input
                type="checkbox"
                id="has6M"
                name="has6M"
                checked={formData.has6M || false}
                onChange={handleCheckboxChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="has6M" className="ml-2 block text-sm text-gray-900 font-medium">
                Lleva 6M (Metodología de causa raíz)
              </label>
            </div>
            {formData.has6M && (
              <div className="mt-4 space-y-4 pl-6 border-l-2 border-blue-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Categoría 6M</label>
                  <select required name="causeAnalysis6M" value={formData.causeAnalysis6M || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2 bg-white">
                    <option value="">Seleccione...</option>
                    {CATEGORIES_6M.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Justificación de la causa</label>
                  <textarea required name="causeJustification" value={formData.causeJustification || ''} onChange={handleInputChange} rows={2} className="mt-1 block w-full rounded-md border-gray-300 border p-2 bg-white"></textarea>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <div>
             <label className="block text-sm font-medium text-gray-700">Quien reporta</label>
             <input required type="text" name="reportedBy" value={formData.reportedBy || ''} onChange={handleInputChange} className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
           </div>
           <div>
             <label className="block text-sm font-medium text-gray-700">Correos de notificación (separados por coma)</label>
             <input required type="text" name="emails" value={formData.emails || ''} onChange={handleInputChange} placeholder="juan@mail.com, ana@mail.com" className="mt-1 block w-full rounded-md border-gray-300 border p-2" />
           </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {loading ? 'Guardando...' : <><Save className="w-5 h-5 mr-2"/> Guardar y Enviar</>}
          </button>
        </div>
      </form>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { getFindings, getActionPlans } from '../services/sheetService';
import { Finding, ActionPlan } from '../types';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

export const Dashboard: React.FC = () => {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [plans, setPlans] = useState<ActionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getFindings(), getActionPlans()]).then(([fData, pData]) => {
      setFindings(fData);
      setPlans(pData);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-10 text-center text-gray-500">Cargando indicadores...</div>;

  // Process Data for Charts
  
  // Chart 1: Plans by City (Actually, plans don't have city directly, they link to finding. Need to join)
  const plansWithCity = plans.map(plan => {
    const finding = findings.find(f => f.id === plan.findingId);
    return { ...plan, city: finding?.city || 'Desconocido' };
  });

  const plansByCityMap = plansWithCity.reduce((acc, curr) => {
    acc[curr.city] = (acc[curr.city] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dataPlansByCity = Object.keys(plansByCityMap).map(city => ({
    name: city,
    value: plansByCityMap[city]
  }));

  // Chart 2: Findings by Area
  const findingsByAreaMap = findings.reduce((acc, curr) => {
    acc[curr.area] = (acc[curr.area] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const dataFindingsByArea = Object.keys(findingsByAreaMap).map(area => ({
    name: area,
    value: findingsByAreaMap[area]
  }));

  // Status Breakdown Stats
  const statusCounts = plans.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Total Hallazgos</h3>
          <p className="text-3xl font-bold text-gray-800">{findings.length}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
          <h3 className="text-gray-500 text-sm font-medium">Planes Cerrados</h3>
          <p className="text-3xl font-bold text-gray-800">{statusCounts['Cerrado'] || 0}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-yellow-500">
          <h3 className="text-gray-500 text-sm font-medium">Planes Abiertos/Gestión</h3>
          <p className="text-3xl font-bold text-gray-800">{(statusCounts['Sin Iniciar'] || 0) + (statusCounts['En Gestión'] || 0)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1 */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">Planes de Acción por Ciudad</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataPlansByCity}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {dataPlansByCity.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2 */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">Hallazgos por Área</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataFindingsByArea} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="value" fill="#82ca9d" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

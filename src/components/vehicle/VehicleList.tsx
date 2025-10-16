"use client";

import { api } from '@/api-service/api';
import { LIST_VEHICLES_API } from '@/constants/api-constants/vehicle';
import React, {useState, useEffect} from 'react'

const VehicleList = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
     // Fetch Vehicles
        useEffect(() => {
            const fetchVehicles = async () => {
                const res = await api({ endpoint: LIST_VEHICLES_API });
                const data = res.data;
                if (data.ok) {
                    setVehicles(data.data || []);
                }
            };
            fetchVehicles();
        }, []);
    return (
        <div className="overflow-x-auto rounded-lg shadow">
            <table className="min-w-full border-collapse bg-white">
                <thead>
                    <tr className="bg-gray-100 text-left text-gray-900 text-sm uppercase tracking-wider">
                        <th className="px-4 py-2">#</th>
                        <th className="px-4 py-2">Make</th>
                        <th className="px-4 py-2">Model</th>
                        <th className="px-4 py-2">Year</th>
                        <th className="px-4 py-2">Plate</th>
                        <th className="px-4 py-2">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {vehicles.map((v, idx) => (
                        <>
                            <tr key={idx} className="border-t hover:bg-gray-50 transition text-gray-900">
                                <td className="px-4 py-2 font-medium">{idx + 1}</td>
                                <td className="px-4 py-2">{v.make}</td>
                                <td className="px-4 py-2">{v.model}</td>
                                <td className="px-4 py-2">{v.year}</td>
                                <td className="px-4 py-2">{v.plate}</td>
                                <td className="px-4 py-2">
                                    <button
                                        onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
                                        className="text-indigo-700 hover:text-indigo-900 text-sm font-semibold"
                                    >
                                        {expandedIndex === idx ? "Hide" : "Details"}
                                    </button>
                                </td>
                            </tr>

                            {expandedIndex === idx && (
                                <tr className="bg-gray-50 text-gray-800">
                                    <td colSpan={6} className="px-4 py-4">
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                                            <p><span className="font-semibold text-gray-900">Trim:</span> {v.trim}</p>
                                            <p><span className="font-semibold text-gray-900">VIN:</span> {v.vin}</p>
                                            <p><span className="font-semibold text-gray-900">Region:</span> {v.region}</p>
                                            <p><span className="font-semibold text-gray-900">Odometer:</span> {v.odometer_km?.toLocaleString()} km</p>
                                            <p><span className="font-semibold text-gray-900">Fuel:</span> {v.fuel_type}</p>
                                            <p><span className="font-semibold text-gray-900">Transmission:</span> {v.transmission}</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default VehicleList
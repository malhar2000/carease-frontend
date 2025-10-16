"use client";

import { api } from '@/api-service/api';
import { LIST_SHOPS_API } from '@/constants/api-constants/shop';
import React, { useState, useEffect } from 'react'

const ShopList = () => {
    const [shops, setShops] = useState<any[]>([]);

    // Fetch shops
    useEffect(() => {
        const fetchShops = async () => {
            try {
                const res = await api({ endpoint: LIST_SHOPS_API });
                if (res.data.ok) {
                    setShops(res.data.data || []);
                }
            } catch (err) {
                console.error("Failed to fetch shops", err);
            }
        };
        fetchShops();
    }, []);
    return (
        <div className="overflow-x-auto rounded-lg shadow">
            <table className="min-w-full border-collapse bg-white">
                <thead>
                    <tr className="bg-gray-100 text-left text-gray-900 text-sm uppercase tracking-wider">
                        <th className="px-4 py-2">#</th>
                        <th className="px-4 py-2">Name</th>
                        <th className="px-4 py-2">City</th>
                        <th className="px-4 py-2">Region</th>
                        <th className="px-4 py-2">Postal</th>
                        <th className="px-4 py-2">Country</th>
                    </tr>
                </thead>
                <tbody>
                    {shops.map((s, idx) => (
                        <tr key={idx} className="border-t hover:bg-gray-50 transition text-gray-900">
                            <td className="px-4 py-2 font-medium">{idx + 1}</td>
                            <td className="px-4 py-2">{s.name}</td>
                            <td className="px-4 py-2">{s.city}</td>
                            <td className="px-4 py-2">{s.region}</td>
                            <td className="px-4 py-2">{s.postal_code}</td>
                            <td className="px-4 py-2">{s.country_code}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}

export default ShopList
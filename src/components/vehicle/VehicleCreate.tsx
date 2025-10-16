"use client";
import { api } from "@/api-service/api";
import { CREATE_VEHICLE_API } from "@/constants/api-constants/vehicle";
import { useForm } from "react-hook-form";

export default function VehicleCreate() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<Vehicle>();

    // Create Vehicle
    const onSubmit = async (data: Vehicle) => {
        try {
            const res = await api({
                endpoint: CREATE_VEHICLE_API,
                payloadData: data,
            });
            console.log("Vehicle created:", res.data);

            reset();
        } catch (err) {
            console.error("Failed to create vehicle", err);
        }
    };

    return (
        <div className="p-6 space-y-8">
            <h2 className="text-2xl font-bold mb-4 text-gray-900">My Vehicles</h2>

            {/* Create Vehicle Form */}
            <div className="bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New Vehicle</h3>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                    <input {...register("make", { required: true })} placeholder="Make" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("model", { required: true })} placeholder="Model" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("year", { required: true, valueAsNumber: true })} type="number" placeholder="Year" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("trim")} placeholder="Trim" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("vin", { required: true })} placeholder="VIN" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("plate", { required: true })} placeholder="Plate" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("region")} placeholder="Region" className="border rounded-lg p-2 text-gray-900" />
                    <input {...register("odometer_km", { valueAsNumber: true })} type="number" placeholder="Odometer (km)" className="border rounded-lg p-2 text-gray-900" />

                    {/* New Dropdowns */}
                    <select {...register("fuel_type", { required: true })} className="border rounded-lg p-2 text-gray-900">
                        <option value="">Select Fuel Type</option>
                        <option value="gas">Gas</option>
                        <option value="diesel">Diesel</option>
                        <option value="hybrid">Hybrid</option>
                        <option value="ev">EV</option>
                    </select>

                    <select {...register("transmission", { required: true })} className="border rounded-lg p-2 text-gray-900">
                        <option value="">Select Transmission</option>
                        <option value="auto">Automatic</option>
                        <option value="manual">Manual</option>
                        <option value="cvt">CVT</option>
                    </select>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="col-span-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg disabled:opacity-50"
                    >
                        {isSubmitting ? "Saving..." : "Create Vehicle"}
                    </button>
                </form>

            </div>
        </div>
    );
}
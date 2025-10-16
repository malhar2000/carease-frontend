type Vehicle = {
    make: string;
    model: string;
    year: number;
    trim: string;
    vin: string;
    plate: string;
    region: string;
    odometer_km: number;
    fuel_type: string;
    transmission: string;
    metadata?: Record<string, any>;
};

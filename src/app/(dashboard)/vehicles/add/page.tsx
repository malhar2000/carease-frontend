'use client'

// React Imports
import { useState } from 'react'

// Next Imports
import { useRouter } from 'next/navigation'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import MenuItem from '@mui/material/MenuItem'
import Alert from '@mui/material/Alert'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { vehicleAPI } from '@/utils/api'
import type { CreateVehicleData } from '@/types/api.types'

const AddVehicle = () => {
  const router = useRouter()
  
  const [formData, setFormData] = useState<CreateVehicleData>({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    trim: '',
    vin: '',
    plate: '',
    region: '',
    odometer_km: 0,
    fuel_type: 'gas',
    transmission: 'auto'
  })
  
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (field: keyof CreateVehicleData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      console.log('Creating vehicle with data:', formData)
      const response = await vehicleAPI.create(formData)
      
      console.log('Vehicle create response:', response)
      
      if (response.error) {
        setError(response.message || 'Failed to create vehicle')
      } else {
        router.push('/vehicles')
      }
    } catch (err) {
      console.error('Vehicle creation error:', err)
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className='mb-6'>
        <Typography variant='h4'>Add Vehicle</Typography>
        <Typography variant='body2' color='text.secondary'>
          Add a new vehicle to your garage
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={4}>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Make'
                  placeholder='e.g., Toyota, Honda, Ford'
                  value={formData.make}
                  onChange={e => handleChange('make', e.target.value)}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Model'
                  placeholder='e.g., Corolla, Civic, Mustang'
                  value={formData.model}
                  onChange={e => handleChange('model', e.target.value)}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Year'
                  type='number'
                  value={formData.year}
                  onChange={e => handleChange('year', parseInt(e.target.value))}
                  required
                  slotProps={{
                    htmlInput: {
                      min: 1900,
                      max: new Date().getFullYear() + 1
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Trim'
                  placeholder='e.g., SE, XLE, Sport (optional)'
                  value={formData.trim}
                  onChange={e => handleChange('trim', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='VIN'
                  placeholder='Vehicle Identification Number'
                  value={formData.vin}
                  onChange={e => handleChange('vin', e.target.value.toUpperCase())}
                  required
                  slotProps={{
                    htmlInput: {
                      maxLength: 17
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='License Plate'
                  placeholder='e.g., ABC123'
                  value={formData.plate}
                  onChange={e => handleChange('plate', e.target.value.toUpperCase())}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Region/State'
                  placeholder='e.g., CA, ON, TX'
                  value={formData.region}
                  onChange={e => handleChange('region', e.target.value.toUpperCase())}
                  required
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Odometer (km)'
                  type='number'
                  value={formData.odometer_km}
                  onChange={e => handleChange('odometer_km', parseInt(e.target.value) || 0)}
                  required
                  slotProps={{
                    htmlInput: {
                      min: 0
                    }
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  fullWidth
                  label='Fuel Type'
                  value={formData.fuel_type}
                  onChange={e => handleChange('fuel_type', e.target.value)}
                  required
                >
                  <MenuItem value='gas'>Gasoline</MenuItem>
                  <MenuItem value='diesel'>Diesel</MenuItem>
                  <MenuItem value='hybrid'>Hybrid</MenuItem>
                  <MenuItem value='electric'>Electric</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12} sm={6}>
                <CustomTextField
                  select
                  fullWidth
                  label='Transmission'
                  value={formData.transmission}
                  onChange={e => handleChange('transmission', e.target.value)}
                  required
                >
                  <MenuItem value='auto'>Automatic</MenuItem>
                  <MenuItem value='manual'>Manual</MenuItem>
                </CustomTextField>
              </Grid>

              <Grid item xs={12}>
                <div className='flex gap-4 justify-end'>
                  <Button
                    variant='outlined'
                    onClick={() => router.push('/vehicles')}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type='submit'
                    variant='contained'
                    disabled={loading}
                  >
                    {loading ? 'Adding...' : 'Add Vehicle'}
                  </Button>
                </div>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default AddVehicle

'use client'

// React Imports
import { useState, useEffect } from 'react'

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
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import CircularProgress from '@mui/material/CircularProgress'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { userServiceRequestAPI, vehicleAPI, serviceAPI } from '@/utils/api'
import type { Vehicle, Service } from '@/types/api.types'

interface ServiceItem {
  service_id: string
  detail: string
  quantity: number
}

const NewServiceRequest = () => {
  const router = useRouter()
  
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  
  const [vehicleId, setVehicleId] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [region, setRegion] = useState('')
  const [postalCode, setPostalCode] = useState('')
  const [notes, setNotes] = useState('')
  const [budgetCents, setBudgetCents] = useState<number>(0)
  const [preferredStart, setPreferredStart] = useState('')
  const [preferredEnd, setPreferredEnd] = useState('')
  
  const [serviceItems, setServiceItems] = useState<ServiceItem[]>([{
    service_id: '',
    detail: '',
    quantity: 1
  }])

  useEffect(() => {
    loadInitialData()
  }, [])

  const loadInitialData = async () => {
    setLoading(true)
    
    const [vehiclesRes, servicesRes] = await Promise.all([
      vehicleAPI.list(),
      serviceAPI.list()
    ])
    
    // Extract nested data arrays
    const vehiclesData = Array.isArray(vehiclesRes.data) ? vehiclesRes.data : (vehiclesRes.data as any)?.data || []
    const servicesData = Array.isArray(servicesRes.data) ? servicesRes.data : (servicesRes.data as any)?.data || []
    
    if (vehiclesData) setVehicles(vehiclesData)
    if (servicesData) setServices(servicesData)
    
    setLoading(false)
  }

  const addServiceItem = () => {
    setServiceItems([...serviceItems, { service_id: '', detail: '', quantity: 1 }])
  }

  const removeServiceItem = (index: number) => {
    if (serviceItems.length > 1) {
      setServiceItems(serviceItems.filter((_, i) => i !== index))
    }
  }

  const updateServiceItem = (index: number, field: keyof ServiceItem, value: string | number) => {
    const updated = [...serviceItems]
    updated[index] = { ...updated[index], [field]: value }
    setServiceItems(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!vehicleId) {
      setError('Please select a vehicle')
      return
    }
    
    const hasEmptyServices = serviceItems.some(item => !item.service_id)
    if (hasEmptyServices) {
      setError('Please select a service for all items')
      return
    }
    
    setSubmitting(true)

    try {
      const requestData = {
        request: {
          vehicle_id: vehicleId,
          status: 'open',
          address,
          city,
          region,
          postal_code: postalCode,
          country_code: 'US',
          preferred_start: preferredStart || undefined,
          preferred_end: preferredEnd || undefined,
          notes,
          budget_cents: budgetCents > 0 ? budgetCents : undefined,
          currency: 'USD'
        },
        items: serviceItems
      }
      
      const response = await userServiceRequestAPI.createWithItems(requestData)
      
      if (response.error) {
        setError(response.message || 'Failed to create service request')
      } else {
        router.push('/service-requests')
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className='flex justify-center items-center min-h-[400px]'>
        <CircularProgress />
      </div>
    )
  }

  return (
    <div>
      <div className='mb-6'>
        <Typography variant='h4'>New Service Request</Typography>
        <Typography variant='body2' color='text.secondary'>
          Request service for your vehicle
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={4}>
          {/* Vehicle Selection */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-4'>Vehicle Information</Typography>
                <CustomTextField
                  select
                  fullWidth
                  label='Select Vehicle'
                  value={vehicleId}
                  onChange={e => setVehicleId(e.target.value)}
                  required
                >
                  {!vehicles || vehicles.length === 0 ? (
                    <MenuItem disabled>No vehicles available</MenuItem>
                  ) : (
                    vehicles?.map(vehicle => (
                      <MenuItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.make} {vehicle.model} {vehicle.year} - {vehicle.plate}
                      </MenuItem>
                    ))
                  )}
                </CustomTextField>
              </CardContent>
            </Card>
          </Grid>

          {/* Service Items */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <div className='flex justify-between items-center mb-4'>
                  <Typography variant='h6'>Services Needed</Typography>
                  <Button
                    variant='outlined'
                    size='small'
                    startIcon={<i className='tabler-plus' />}
                    onClick={addServiceItem}
                  >
                    Add Service
                  </Button>
                </div>

                <div className='space-y-4'>
                  {serviceItems.map((item, index) => (
                    <div key={index}>
                      {index > 0 && <Divider className='my-4' />}
                      <Grid container spacing={3}>
                        <Grid item xs={12} sm={5}>
                          <CustomTextField
                            select
                            fullWidth
                            label='Service'
                            value={item.service_id}
                            onChange={e => updateServiceItem(index, 'service_id', e.target.value)}
                            required
                          >
                            {services.map(service => (
                              <MenuItem key={service.id} value={service.id}>
                                {service.name}
                              </MenuItem>
                            ))}
                          </CustomTextField>
                        </Grid>
                        <Grid item xs={12} sm={4}>
                          <CustomTextField
                            fullWidth
                            label='Details'
                            placeholder='Additional details'
                            value={item.detail}
                            onChange={e => updateServiceItem(index, 'detail', e.target.value)}
                          />
                        </Grid>
                        <Grid item xs={12} sm={2}>
                          <CustomTextField
                            fullWidth
                            label='Quantity'
                            type='number'
                            value={item.quantity}
                            onChange={e => updateServiceItem(index, 'quantity', parseInt(e.target.value) || 1)}
                            slotProps={{
                              htmlInput: { min: 1 }
                            }}
                          />
                        </Grid>
                        <Grid item xs={12} sm={1} className='flex items-center'>
                          {serviceItems.length > 1 && (
                            <IconButton
                              color='error'
                              onClick={() => removeServiceItem(index)}
                            >
                              <i className='tabler-trash' />
                            </IconButton>
                          )}
                        </Grid>
                      </Grid>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </Grid>

          {/* Location Details */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-4'>Location</Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Address'
                      placeholder='Street address'
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <CustomTextField
                      fullWidth
                      label='City'
                      placeholder='City'
                      value={city}
                      onChange={e => setCity(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <CustomTextField
                      fullWidth
                      label='State/Region'
                      placeholder='State'
                      value={region}
                      onChange={e => setRegion(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <CustomTextField
                      fullWidth
                      label='Postal Code'
                      placeholder='ZIP/Postal Code'
                      value={postalCode}
                      onChange={e => setPostalCode(e.target.value)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Preferences */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-4'>Preferences</Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={6}>
                    <CustomTextField
                      fullWidth
                      label='Preferred Start Date'
                      type='datetime-local'
                      value={preferredStart}
                      onChange={e => setPreferredStart(e.target.value)}
                      slotProps={{
                        inputLabel: { shrink: true }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomTextField
                      fullWidth
                      label='Preferred End Date'
                      type='datetime-local'
                      value={preferredEnd}
                      onChange={e => setPreferredEnd(e.target.value)}
                      slotProps={{
                        inputLabel: { shrink: true }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <CustomTextField
                      fullWidth
                      label='Budget (cents)'
                      type='number'
                      placeholder='Optional budget in cents'
                      value={budgetCents || ''}
                      onChange={e => setBudgetCents(parseInt(e.target.value) || 0)}
                      slotProps={{
                        htmlInput: { min: 0 }
                      }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Additional Notes'
                      placeholder='Any special requirements or notes'
                      multiline
                      rows={4}
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Actions */}
          <Grid item xs={12}>
            <div className='flex gap-4 justify-end'>
              <Button
                variant='outlined'
                onClick={() => router.push('/service-requests')}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                variant='contained'
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Request'}
              </Button>
            </div>
          </Grid>
        </Grid>
      </form>
    </div>
  )
}

export default NewServiceRequest

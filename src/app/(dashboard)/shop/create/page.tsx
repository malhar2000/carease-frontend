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
import Alert from '@mui/material/Alert'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import MenuItem from '@mui/material/MenuItem'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { shopAPI, serviceAPI, shopServiceAPI } from '@/utils/api'
import type { Service } from '@/types/api.types'

interface ShopData {
  name: string
  address_line_1: string
  address_line_2: string
  city: string
  region: string
  postal_code: string
  country_code: string
  latitude?: number
  longitude?: number
}

interface ShopServiceData {
  service_id: string
  base_price_cents: number
  currency: string
  estimated_minutes: number
  notes: string
}

const CreateShop = () => {
  const router = useRouter()
  const [activeStep, setActiveStep] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [createdShopId, setCreatedShopId] = useState<string | null>(null)

  // Shop Details
  const [shopData, setShopData] = useState<ShopData>({
    name: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    region: '',
    postal_code: '',
    country_code: 'US',
    latitude: undefined,
    longitude: undefined
  })

  // Shop Services
  const [shopServices, setShopServices] = useState<ShopServiceData[]>([{
    service_id: '',
    base_price_cents: 0,
    currency: 'USD',
    estimated_minutes: 30,
    notes: ''
  }])

  const steps = ['Shop Information', 'Services & Pricing', 'Review']

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    const response = await serviceAPI.list()
    if (response.data) {
      const servicesData = Array.isArray(response.data) ? response.data : (response.data as any)?.data || []
      setServices(servicesData)
    }
  }

  const handleShopChange = (field: keyof ShopData, value: string | number) => {
    setShopData(prev => ({ ...prev, [field]: value }))
  }

  const addService = () => {
    setShopServices([...shopServices, {
      service_id: '',
      base_price_cents: 0,
      currency: 'USD',
      estimated_minutes: 30,
      notes: ''
    }])
  }

  const removeService = (index: number) => {
    if (shopServices.length > 1) {
      setShopServices(shopServices.filter((_, i) => i !== index))
    }
  }

  const updateService = (index: number, field: keyof ShopServiceData, value: string | number) => {
    const updated = [...shopServices]
    updated[index] = { ...updated[index], [field]: value }
    setShopServices(updated)
  }

  const handleNext = async () => {
    setError('')

    if (activeStep === 0) {
      // Validate shop information
      if (!shopData.name || !shopData.address_line_1 || !shopData.city || !shopData.region || !shopData.postal_code) {
        setError('Please fill in all required shop information')
        return
      }
    }

    if (activeStep === 1) {
      // Validate services
      const hasEmptyServices = shopServices.some(s => !s.service_id || s.base_price_cents <= 0)
      if (hasEmptyServices) {
        setError('Please complete all service information')
        return
      }
    }

    if (activeStep === 2) {
      // Create shop
      await createShop()
      return
    }

    setActiveStep(prev => prev + 1)
  }

  const handleBack = () => {
    setActiveStep(prev => prev - 1)
  }

  const createShop = async () => {
    setLoading(true)
    setError('')

    try {
      // Create shop with services
      const shopRequestData = {
        ...shopData,
        services: shopServices
      }

      const response = await shopAPI.create(shopRequestData)

      if (response.error) {
        setError(response.message || 'Failed to create shop')
      } else if (response.data?.id) {
        setCreatedShopId(response.data.id)
        // Success - redirect after a moment
        setTimeout(() => {
          router.push('/my-shop')
        }, 2000)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getServiceName = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId)
    return service?.name || 'Unknown Service'
  }

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  return (
    <div>
      <div className='mb-6'>
        <Typography variant='h4'>Create Your Shop</Typography>
        <Typography variant='body2' color='text.secondary'>
          Set up your auto repair shop profile
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {createdShopId && (
        <Alert severity='success' className='mb-4'>
          Shop created successfully! Redirecting...
        </Alert>
      )}

      <Card>
        <CardContent>
          <Stepper activeStep={activeStep} className='mb-6'>
            {steps.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step 1: Shop Information */}
          {activeStep === 0 && (
            <Grid container spacing={4}>
              <Grid item xs={12}>
                <Typography variant='h6' className='mb-4'>
                  Shop Information
                </Typography>
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  label='Shop Name'
                  placeholder='e.g., Super Auto Shop'
                  value={shopData.name}
                  onChange={e => handleShopChange('name', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  label='Address Line 1'
                  placeholder='Street address'
                  value={shopData.address_line_1}
                  onChange={e => handleShopChange('address_line_1', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12}>
                <CustomTextField
                  fullWidth
                  label='Address Line 2'
                  placeholder='Apartment, suite, unit, building, floor, etc. (optional)'
                  value={shopData.address_line_2}
                  onChange={e => handleShopChange('address_line_2', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='City'
                  placeholder='City'
                  value={shopData.city}
                  onChange={e => handleShopChange('city', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  fullWidth
                  label='State/Region'
                  placeholder='State'
                  value={shopData.region}
                  onChange={e => handleShopChange('region', e.target.value.toUpperCase())}
                  required
                  slotProps={{
                    htmlInput: { maxLength: 2 }
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <CustomTextField
                  fullWidth
                  label='Postal Code'
                  placeholder='ZIP Code'
                  value={shopData.postal_code}
                  onChange={e => handleShopChange('postal_code', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Latitude (optional)'
                  type='number'
                  placeholder='e.g., 37.7749'
                  value={shopData.latitude || ''}
                  onChange={e => handleShopChange('latitude', parseFloat(e.target.value) || undefined)}
                  slotProps={{
                    htmlInput: { step: 'any' }
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <CustomTextField
                  fullWidth
                  label='Longitude (optional)'
                  type='number'
                  placeholder='e.g., -122.4194'
                  value={shopData.longitude || ''}
                  onChange={e => handleShopChange('longitude', parseFloat(e.target.value) || undefined)}
                  slotProps={{
                    htmlInput: { step: 'any' }
                  }}
                />
              </Grid>
            </Grid>
          )}

          {/* Step 2: Services & Pricing */}
          {activeStep === 1 && (
            <div>
              <div className='flex justify-between items-center mb-4'>
                <Typography variant='h6'>Services & Pricing</Typography>
                <Button
                  variant='outlined'
                  size='small'
                  startIcon={<i className='tabler-plus' />}
                  onClick={addService}
                >
                  Add Service
                </Button>
              </div>

              <div className='space-y-4'>
                {shopServices.map((service, index) => (
                  <div key={index}>
                    {index > 0 && <Divider className='my-4' />}
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <CustomTextField
                          select
                          fullWidth
                          label='Service'
                          value={service.service_id}
                          onChange={e => updateService(index, 'service_id', e.target.value)}
                          required
                        >
                          {services.map(s => (
                            <MenuItem key={s.id} value={s.id}>
                              {s.name}
                            </MenuItem>
                          ))}
                        </CustomTextField>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <CustomTextField
                          fullWidth
                          label='Price (cents)'
                          type='number'
                          placeholder='e.g., 5000 for $50.00'
                          value={service.base_price_cents || ''}
                          onChange={e => updateService(index, 'base_price_cents', parseInt(e.target.value) || 0)}
                          required
                          slotProps={{
                            htmlInput: { min: 0 }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={2}>
                        <CustomTextField
                          fullWidth
                          label='Time (min)'
                          type='number'
                          value={service.estimated_minutes}
                          onChange={e => updateService(index, 'estimated_minutes', parseInt(e.target.value) || 30)}
                          slotProps={{
                            htmlInput: { min: 1 }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={1} className='flex items-center'>
                        {shopServices.length > 1 && (
                          <IconButton color='error' onClick={() => removeService(index)}>
                            <i className='tabler-trash' />
                          </IconButton>
                        )}
                      </Grid>
                      <Grid item xs={12}>
                        <CustomTextField
                          fullWidth
                          label='Notes'
                          placeholder='Service details or special notes'
                          value={service.notes}
                          onChange={e => updateService(index, 'notes', e.target.value)}
                          multiline
                          rows={2}
                        />
                      </Grid>
                    </Grid>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {activeStep === 2 && (
            <div>
              <Typography variant='h6' className='mb-4'>
                Review Your Shop Details
              </Typography>

              <div className='space-y-4'>
                <Card variant='outlined'>
                  <CardContent>
                    <Typography variant='subtitle1' className='font-semibold mb-3'>
                      Shop Information
                    </Typography>
                    <div className='space-y-2'>
                      <div>
                        <Typography variant='caption' color='text.secondary'>
                          Shop Name
                        </Typography>
                        <Typography variant='body1'>{shopData.name}</Typography>
                      </div>
                      <div>
                        <Typography variant='caption' color='text.secondary'>
                          Address
                        </Typography>
                        <Typography variant='body1'>
                          {shopData.address_line_1}
                          {shopData.address_line_2 && `, ${shopData.address_line_2}`}
                        </Typography>
                        <Typography variant='body1'>
                          {shopData.city}, {shopData.region} {shopData.postal_code}
                        </Typography>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card variant='outlined'>
                  <CardContent>
                    <Typography variant='subtitle1' className='font-semibold mb-3'>
                      Services Offered ({shopServices.length})
                    </Typography>
                    <div className='space-y-3'>
                      {shopServices.map((service, index) => (
                        <div key={index} className='p-3 bg-gray-50 rounded'>
                          <div className='flex justify-between items-start mb-2'>
                            <Typography variant='body1' className='font-semibold'>
                              {getServiceName(service.service_id)}
                            </Typography>
                            <Chip 
                              label={formatPrice(service.base_price_cents)} 
                              size='small' 
                              color='primary'
                            />
                          </div>
                          <div className='flex gap-4 text-sm text-gray-600'>
                            <span>⏱️ {service.estimated_minutes} min</span>
                            <span>💵 {service.currency}</span>
                          </div>
                          {service.notes && (
                            <Typography variant='body2' color='text.secondary' className='mt-2'>
                              {service.notes}
                            </Typography>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className='flex justify-between mt-6'>
            <Button
              onClick={handleBack}
              disabled={activeStep === 0 || loading}
              variant='outlined'
            >
              Back
            </Button>
            <Button
              onClick={handleNext}
              variant='contained'
              disabled={loading || !!createdShopId}
            >
              {loading ? 'Processing...' : activeStep === 2 ? 'Create Shop' : 'Next'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default CreateShop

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
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { shopAPI, serviceAPI } from '@/utils/api'
import type { Service, ShopServiceDto } from '@/types/api.types'

interface ShopFormData {
  name: string
  address_line_1: string
  address_line_2: string
  city: string
  region: string
  postal_code: string
  country_code: string
  latitude: string
  longitude: string
  business_type: string
  place_id: string
  phone_number: string
  email: string
  description: string
}

interface ServiceFormData extends ShopServiceDto {
  tempId: string
  serviceName?: string
}

const CreateShop = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [loadingServices, setLoadingServices] = useState(true)
  const [error, setError] = useState('')
  const [availableServices, setAvailableServices] = useState<Service[]>([])
  const [selectedServices, setSelectedServices] = useState<ServiceFormData[]>([])
  
  const [formData, setFormData] = useState<ShopFormData>({
    name: '',
    address_line_1: '',
    address_line_2: '',
    city: '',
    region: '',
    postal_code: '',
    country_code: 'CA',
    latitude: '',
    longitude: '',
    business_type: 'general',
    place_id: '',
    phone_number: '',
    email: '',
    description: ''
  })

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    setLoadingServices(true)
    try {
      const response = await serviceAPI.list()
      if (response.data) {
        setAvailableServices(response.data)
      } else if (response.error) {
        setError('Failed to load services')
      }
    } catch (err) {
      console.error('Error loading services:', err)
      setError('Failed to load services')
    } finally {
      setLoadingServices(false)
    }
  }

  const handleChange = (field: keyof ShopFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleServiceToggle = (service: Service) => {
    const exists = selectedServices.find(s => s.service_id === service.id)
    
    if (exists) {
      setSelectedServices(prev => prev.filter(s => s.service_id !== service.id))
    } else {
      setSelectedServices(prev => [
        ...prev,
        {
          tempId: `temp-${Date.now()}`,
          service_id: service.id,
          serviceName: service.name,
          base_price_cents: 0,
          currency: 'CAD',
          estimated_minutes: 60,
          notes: ''
        }
      ])
    }
  }

  const handleServiceUpdate = (tempId: string, field: keyof ServiceFormData, value: any) => {
    setSelectedServices(prev =>
      prev.map(service =>
        service.tempId === tempId ? { ...service, [field]: value } : service
      )
    )
  }

  const handleRemoveService = (tempId: string) => {
    setSelectedServices(prev => prev.filter(s => s.tempId !== tempId))
  }

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      setError('Shop name is required')
      return false
    }
    if (!formData.address_line_1.trim()) {
      setError('Address is required')
      return false
    }
    if (!formData.city.trim()) {
      setError('City is required')
      return false
    }
    if (!formData.region.trim()) {
      setError('Region/Province is required')
      return false
    }
    if (!formData.postal_code.trim()) {
      setError('Postal code is required')
      return false
    }
    if (!formData.country_code.trim()) {
      setError('Country is required')
      return false
    }
    if (!formData.phone_number.trim()) {
      setError('Phone number is required')
      return false
    }
    if (!formData.email.trim()) {
      setError('Email is required')
      return false
    }
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address')
      return false
    }

    // Validate selected services
    for (const service of selectedServices) {
      if (service.base_price_cents < 0) {
        setError(`Price for ${service.serviceName} cannot be negative`)
        return false
      }
      if (service.estimated_minutes <= 0) {
        setError(`Estimated time for ${service.serviceName} must be greater than 0`)
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      // Prepare shop data according to CreateShopDto
      const shopData: any = {
        name: formData.name.trim(),
        address_line_1: formData.address_line_1.trim(),
        city: formData.city.trim(),
        region: formData.region.trim(),
        postal_code: formData.postal_code.trim(),
        country_code: formData.country_code.trim(),
      }

      // Add optional fields
      if (formData.address_line_2.trim()) {
        shopData.address_line_2 = formData.address_line_2.trim()
      }
      if (formData.latitude && !isNaN(parseFloat(formData.latitude))) {
        shopData.latitude = parseFloat(formData.latitude)
      }
      if (formData.longitude && !isNaN(parseFloat(formData.longitude))) {
        shopData.longitude = parseFloat(formData.longitude)
      }
      if (formData.business_type) {
        shopData.business_type = formData.business_type
      }
      if (formData.place_id.trim()) {
        shopData.place_id = formData.place_id.trim()
      }

      // Add metadata with additional info
      shopData.metadata = {
        phone_number: formData.phone_number.trim(),
        email: formData.email.trim(),
      }
      if (formData.description.trim()) {
        shopData.metadata.description = formData.description.trim()
      }

      // Add services
      if (selectedServices.length > 0) {
        shopData.services = selectedServices.map(service => ({
          service_id: service.service_id,
          base_price_cents: service.base_price_cents,
          currency: service.currency,
          estimated_minutes: service.estimated_minutes,
          notes: service.notes || ''
        }))
      }

      const response = await shopAPI.create(shopData)

      if (response.error) {
        setError(response.message || 'Failed to create shop')
      } else if (response.data) {
        // Update user data with shop_id
        const userStr = localStorage.getItem('user')
        if (userStr) {
          const user = JSON.parse(userStr)
          user.shop_id = response.data.id
          localStorage.setItem('user', JSON.stringify(user))
        }

        // Redirect to shop dashboard
        router.push('/my-shop')
      }
    } catch (err) {
      setError('An unexpected error occurred while creating the shop')
      console.error('Error creating shop:', err)
    } finally {
      setLoading(false)
    }
  }

  const canadianProvinces = [
    { value: 'AB', label: 'Alberta' },
    { value: 'BC', label: 'British Columbia' },
    { value: 'MB', label: 'Manitoba' },
    { value: 'NB', label: 'New Brunswick' },
    { value: 'NL', label: 'Newfoundland and Labrador' },
    { value: 'NS', label: 'Nova Scotia' },
    { value: 'NT', label: 'Northwest Territories' },
    { value: 'NU', label: 'Nunavut' },
    { value: 'ON', label: 'Ontario' },
    { value: 'PE', label: 'Prince Edward Island' },
    { value: 'QC', label: 'Quebec' },
    { value: 'SK', label: 'Saskatchewan' },
    { value: 'YT', label: 'Yukon' },
  ]

  const businessTypes = [
    { value: 'general', label: 'General Auto Repair' },
    { value: 'tires', label: 'Tire Shop' },
    { value: 'oil_change', label: 'Oil Change & Maintenance' },
    { value: 'body_shop', label: 'Body Shop' },
    { value: 'specialty', label: 'Specialty Shop' },
  ]

  return (
    <div>
      <div className='mb-6'>
        <Typography variant='h4'>Create Your Shop</Typography>
        <Typography variant='body2' color='text.secondary'>
          Set up your auto repair shop profile to start receiving service requests
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit}>
        <Grid container spacing={6}>
          {/* Basic Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-4'>
                  Basic Information
                </Typography>
                <Grid container spacing={4}>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Shop Name'
                      placeholder='Joe&apos;s Auto Repair'
                      value={formData.name}
                      onChange={e => handleChange('name', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      select
                      fullWidth
                      label='Business Type'
                      value={formData.business_type}
                      onChange={e => handleChange('business_type', e.target.value)}
                    >
                      {businessTypes.map(type => (
                        <MenuItem key={type.value} value={type.value}>
                          {type.label}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Phone Number'
                      placeholder='+1 (555) 123-4567'
                      value={formData.phone_number}
                      onChange={e => handleChange('phone_number', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Email'
                      type='email'
                      placeholder='shop@example.com'
                      value={formData.email}
                      onChange={e => handleChange('email', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Google Place ID (Optional)'
                      placeholder='ChIJpTvG15DL1IkRd8S0KlBVNTI'
                      value={formData.place_id}
                      onChange={e => handleChange('place_id', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Description'
                      placeholder='Tell customers about your shop...'
                      value={formData.description}
                      onChange={e => handleChange('description', e.target.value)}
                      multiline
                      rows={3}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Location Information */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-4'>
                  Location Information
                </Typography>
                <Grid container spacing={4}>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Address Line 1'
                      placeholder='123 Main Street'
                      value={formData.address_line_1}
                      onChange={e => handleChange('address_line_1', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <CustomTextField
                      fullWidth
                      label='Address Line 2'
                      placeholder='Unit 5, Suite 200 (Optional)'
                      value={formData.address_line_2}
                      onChange={e => handleChange('address_line_2', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='City'
                      placeholder='Toronto'
                      value={formData.city}
                      onChange={e => handleChange('city', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      select
                      fullWidth
                      label='Province'
                      value={formData.region}
                      onChange={e => handleChange('region', e.target.value)}
                      required
                    >
                      <MenuItem value=''>Select Province</MenuItem>
                      {canadianProvinces.map(province => (
                        <MenuItem key={province.value} value={province.value}>
                          {province.label}
                        </MenuItem>
                      ))}
                    </CustomTextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Postal Code'
                      placeholder='M5V 3A8'
                      value={formData.postal_code}
                      onChange={e => handleChange('postal_code', e.target.value)}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      select
                      fullWidth
                      label='Country'
                      value={formData.country_code}
                      onChange={e => handleChange('country_code', e.target.value)}
                      required
                    >
                      <MenuItem value='CA'>Canada</MenuItem>
                      <MenuItem value='US'>United States</MenuItem>
                    </CustomTextField>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Latitude (Optional)'
                      placeholder='43.6532'
                      type='number'
                      value={formData.latitude}
                      onChange={e => handleChange('latitude', e.target.value)}
                      inputProps={{ step: 'any' }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <CustomTextField
                      fullWidth
                      label='Longitude (Optional)'
                      placeholder='-79.3832'
                      type='number'
                      value={formData.longitude}
                      onChange={e => handleChange('longitude', e.target.value)}
                      inputProps={{ step: 'any' }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Services Selection */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant='h6' className='mb-2'>
                  Services Offered
                </Typography>
                <Typography variant='body2' color='text.secondary' className='mb-4'>
                  Select the services your shop provides and set pricing
                </Typography>

                {loadingServices ? (
                  <div className='flex justify-center py-8'>
                    <CircularProgress />
                  </div>
                ) : (
                  <>
                    <Typography variant='subtitle2' className='mb-3'>
                      Available Services
                    </Typography>
                    <Box className='mb-4'>
                      <Grid container spacing={2}>
                        {availableServices.map(service => (
                          <Grid item xs={12} sm={6} md={4} key={service.id}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={selectedServices.some(s => s.service_id === service.id)}
                                  onChange={() => handleServiceToggle(service)}
                                />
                              }
                              label={service.name}
                            />
                          </Grid>
                        ))}
                      </Grid>
                    </Box>

                    {selectedServices.length > 0 && (
                      <>
                        <Divider className='my-4' />
                        <Typography variant='subtitle2' className='mb-3'>
                          Configure Selected Services ({selectedServices.length})
                        </Typography>
                        <Grid container spacing={4}>
                          {selectedServices.map(service => (
                            <Grid item xs={12} key={service.tempId}>
                              <Card variant='outlined'>
                                <CardContent>
                                  <div className='flex justify-between items-start mb-3'>
                                    <Typography variant='h6' className='flex items-center gap-2'>
                                      <i className='tabler-tool' />
                                      {service.serviceName}
                                    </Typography>
                                    <IconButton
                                      size='small'
                                      color='error'
                                      onClick={() => handleRemoveService(service.tempId)}
                                    >
                                      <i className='tabler-x' />
                                    </IconButton>
                                  </div>
                                  <Grid container spacing={3}>
                                    <Grid item xs={12} md={4}>
                                      <CustomTextField
                                        fullWidth
                                        label='Base Price (CAD)'
                                        type='number'
                                        placeholder='50.00'
                                        value={service.base_price_cents / 100}
                                        onChange={e =>
                                          handleServiceUpdate(
                                            service.tempId,
                                            'base_price_cents',
                                            Math.round(parseFloat(e.target.value || '0') * 100)
                                          )
                                        }
                                        inputProps={{ step: '0.01', min: '0' }}
                                        required
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                      <CustomTextField
                                        fullWidth
                                        label='Estimated Time (minutes)'
                                        type='number'
                                        placeholder='60'
                                        value={service.estimated_minutes}
                                        onChange={e =>
                                          handleServiceUpdate(
                                            service.tempId,
                                            'estimated_minutes',
                                            parseInt(e.target.value || '0')
                                          )
                                        }
                                        inputProps={{ min: '1' }}
                                        required
                                      />
                                    </Grid>
                                    <Grid item xs={12} md={4}>
                                      <CustomTextField
                                        select
                                        fullWidth
                                        label='Currency'
                                        value={service.currency}
                                        onChange={e =>
                                          handleServiceUpdate(service.tempId, 'currency', e.target.value)
                                        }
                                      >
                                        <MenuItem value='CAD'>CAD</MenuItem>
                                        <MenuItem value='USD'>USD</MenuItem>
                                      </CustomTextField>
                                    </Grid>
                                    <Grid item xs={12}>
                                      <CustomTextField
                                        fullWidth
                                        label='Notes (Optional)'
                                        placeholder='Includes oil filter replacement'
                                        value={service.notes}
                                        onChange={e =>
                                          handleServiceUpdate(service.tempId, 'notes', e.target.value)
                                        }
                                        multiline
                                        rows={2}
                                      />
                                    </Grid>
                                  </Grid>
                                </CardContent>
                              </Card>
                            </Grid>
                          ))}
                        </Grid>
                      </>
                    )}

                    {selectedServices.length === 0 && (
                      <Alert severity='info'>
                        Select at least one service to get started. You can always add more services later.
                      </Alert>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Action Buttons */}
          <Grid item xs={12}>
            <div className='flex gap-4 justify-end'>
              <Button
                variant='outlined'
                onClick={() => router.back()}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                type='submit'
                variant='contained'
                disabled={loading || loadingServices}
                startIcon={loading ? <CircularProgress size={20} /> : <i className='tabler-check' />}
              >
                {loading ? 'Creating Shop...' : 'Create Shop'}
              </Button>
            </div>
          </Grid>
        </Grid>
      </form>
    </div>
  )
}

export default CreateShop

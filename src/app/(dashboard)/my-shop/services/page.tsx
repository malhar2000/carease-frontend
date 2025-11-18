'use client'

// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Chip from '@mui/material/Chip'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { shopServiceAPI, serviceAPI } from '@/utils/api'
import type { Service } from '@/types/api.types'

interface ServiceFormData {
  service_id: string
  base_price_cents: number
  currency: string
  estimated_minutes: number
  notes: string
}

const ManageServices = () => {
  const [openDialog, setOpenDialog] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [shopId, setShopId] = useState<string | null>(null)
  const [availableServices, setAvailableServices] = useState<Service[]>([])
  const [shopServices, setShopServices] = useState<ServiceFormData[]>([{
    service_id: '',
    base_price_cents: 0,
    currency: 'USD',
    estimated_minutes: 30,
    notes: ''
  }])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    // Get shop ID from user info
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      if (user.shop_id) {
        setShopId(user.shop_id)
      }
    }

    // Load available services
    const response = await serviceAPI.list()
    if (response.data) {
      const servicesData = Array.isArray(response.data) ? response.data : (response.data as any)?.data || []
      setAvailableServices(servicesData)
    }
  }

  const handleOpenDialog = () => {
    setOpenDialog(true)
    setError('')
    setSuccess('')
    setShopServices([{
      service_id: '',
      base_price_cents: 0,
      currency: 'USD',
      estimated_minutes: 30,
      notes: ''
    }])
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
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

  const updateService = (index: number, field: keyof ServiceFormData, value: string | number) => {
    const updated = [...shopServices]
    updated[index] = { ...updated[index], [field]: value }
    setShopServices(updated)
  }

  const handleAddServices = async () => {
    setError('')
    setSuccess('')

    // Validation
    const hasEmptyServices = shopServices.some(s => !s.service_id || s.base_price_cents <= 0)
    if (hasEmptyServices) {
      setError('Please complete all service information')
      return
    }

    if (!shopId) {
      setError('Shop ID not found. Please ensure you have created a shop.')
      return
    }

    setLoading(true)

    try {
      const response = await shopServiceAPI.addServices({
        shop_id: shopId,
        services: shopServices
      })

      if (response.error) {
        setError(response.message || 'Failed to add services')
      } else {
        setSuccess('Services added successfully!')
        setTimeout(() => {
          handleCloseDialog()
          setSuccess('')
        }, 2000)
      }
    } catch (err) {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  const getServiceName = (serviceId: string) => {
    const service = availableServices.find(s => s.id === serviceId)
    return service?.name || 'Unknown Service'
  }

  const formatPrice = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`
  }

  return (
    <div>
      <div className='flex justify-between items-center mb-6'>
        <div>
          <Typography variant='h4'>Manage Services</Typography>
          <Typography variant='body2' color='text.secondary'>
            Add and manage services offered by your shop
          </Typography>
        </div>
        <Button
          variant='contained'
          startIcon={<i className='tabler-plus' />}
          onClick={handleOpenDialog}
        >
          Add Services
        </Button>
      </div>

      {error && !openDialog && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {success && !openDialog && (
        <Alert severity='success' onClose={() => setSuccess('')} className='mb-4'>
          {success}
        </Alert>
      )}

      <Card>
        <CardContent>
          <div className='text-center py-12'>
            <i className='tabler-tools text-6xl text-gray-400 mb-4' />
            <Typography variant='h6' className='mb-2'>
              Service Management
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Add services your shop can provide. Service listing feature coming soon.
            </Typography>
            <Button
              variant='outlined'
              startIcon={<i className='tabler-plus' />}
              onClick={handleOpenDialog}
            >
              Add Your First Service
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Add Services Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth='md' fullWidth>
        <DialogTitle>Add Shop Services</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity='error' onClose={() => setError('')} className='mb-4'>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity='success' className='mb-4'>
              {success}
            </Alert>
          )}

          <div className='mt-4'>
            <div className='flex justify-between items-center mb-4'>
              <Typography variant='body2' color='text.secondary'>
                Add multiple services at once
              </Typography>
              <Button
                variant='outlined'
                size='small'
                startIcon={<i className='tabler-plus' />}
                onClick={addService}
              >
                Add Another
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
                        {availableServices.map(s => (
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
                    {service.service_id && service.base_price_cents > 0 && (
                      <Grid item xs={12}>
                        <Alert severity='info' icon={false}>
                          <div className='flex justify-between items-center'>
                            <span>
                              <strong>{getServiceName(service.service_id)}</strong> - {service.estimated_minutes} minutes
                            </span>
                            <Chip 
                              label={formatPrice(service.base_price_cents)} 
                              size='small' 
                              color='primary'
                            />
                          </div>
                        </Alert>
                      </Grid>
                    )}
                  </Grid>
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
        <DialogActions className='p-4'>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button 
            variant='contained' 
            onClick={handleAddServices}
            disabled={loading || !!success}
          >
            {loading ? 'Adding...' : `Add ${shopServices.length} Service${shopServices.length > 1 ? 's' : ''}`}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default ManageServices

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
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { userServiceRequestAPI } from '@/utils/api'
import type { UserServiceRequest } from '@/types/api.types'

const ServiceRequests = () => {
  const [requests, setRequests] = useState<UserServiceRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const router = useRouter()

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    setLoading(true)
    const response = await userServiceRequestAPI.getByUser()
    
    if (response.error) {
      setError(response.message || 'Failed to load service requests')
    } else if (response.data) {
      const requestsData = Array.isArray(response.data) ? response.data : (response.data as any).data || []
      setRequests(requestsData)
    }
    
    setLoading(false)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'info'
      case 'in_progress':
        return 'warning'
      case 'closed':
        return 'success'
      default:
        return 'default'
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const formatCurrency = (cents?: number) => {
    if (!cents) return 'N/A'
    return `$${(cents / 100).toFixed(2)}`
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
      <div className='flex justify-between items-center mb-6'>
        <div>
          <Typography variant='h4'>Service Requests</Typography>
          <Typography variant='body2' color='text.secondary'>
            View and manage your service requests
          </Typography>
        </div>
        <Button
          variant='contained'
          startIcon={<i className='tabler-plus' />}
          onClick={() => router.push('/service-requests/new')}
        >
          New Request
        </Button>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {requests.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <i className='tabler-file-search text-6xl mb-4 text-textSecondary' />
            <Typography variant='h6' className='mb-2'>
              No service requests yet
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Create your first service request to get quotes from shops
            </Typography>
            <Button variant='contained' onClick={() => router.push('/service-requests/new')}>
              New Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {requests?.map(request => (
            <Grid item xs={12} key={request.id}>
              <Card>
                <CardContent>
                  <div className='flex justify-between items-start mb-4'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Typography variant='h6'>
                          Request #{request.id.substring(0, 8)}
                        </Typography>
                        <Chip 
                          label={request.status.replace('_', ' ').toUpperCase()} 
                          size='small' 
                          color={getStatusColor(request.status)}
                        />
                      </div>
                      <Typography variant='body2' color='text.secondary'>
                        Created: {formatDate(request.created_at)}
                      </Typography>
                    </div>
                    <Button
                      variant='outlined'
                      size='small'
                      onClick={() => router.push(`/service-requests/${request.id}`)}
                    >
                      View Details
                    </Button>
                  </div>

                  {request.vehicle && (
                    <div className='mb-3 p-3 bg-gray-50 rounded'>
                      <Typography variant='body2' className='font-semibold mb-1'>
                        Vehicle
                      </Typography>
                      <Typography variant='body2'>
                        {request.vehicle.make} {request.vehicle.model} {request.vehicle.year} - {request.vehicle.plate}
                      </Typography>
                    </div>
                  )}

                  {request.items && request.items.length > 0 && (
                    <div className='mb-3'>
                      <Typography variant='body2' className='font-semibold mb-2'>
                        Services Requested ({request.items.length})
                      </Typography>
                      <div className='flex flex-wrap gap-2'>
                        {request.items.map((item, idx) => (
                          <Chip
                            key={idx}
                            label={`${item.service?.name || 'Service'} (${item.quantity})`}
                            size='small'
                            variant='outlined'
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <Grid container spacing={2}>
                    {request.address && (
                      <Grid item xs={12} sm={6}>
                        <div className='flex items-start gap-2'>
                          <i className='tabler-map-pin text-textSecondary mt-1' />
                          <div>
                            <Typography variant='body2' className='font-semibold'>Location</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {request.address}
                              {request.city && `, ${request.city}`}
                              {request.region && `, ${request.region}`}
                            </Typography>
                          </div>
                        </div>
                      </Grid>
                    )}

                    {request.budget_cents && (
                      <Grid item xs={12} sm={6}>
                        <div className='flex items-start gap-2'>
                          <i className='tabler-currency-dollar text-textSecondary mt-1' />
                          <div>
                            <Typography variant='body2' className='font-semibold'>Budget</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {formatCurrency(request.budget_cents)}
                            </Typography>
                          </div>
                        </div>
                      </Grid>
                    )}

                    {request.preferred_start && (
                      <Grid item xs={12} sm={6}>
                        <div className='flex items-start gap-2'>
                          <i className='tabler-calendar text-textSecondary mt-1' />
                          <div>
                            <Typography variant='body2' className='font-semibold'>Preferred Time</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {formatDate(request.preferred_start)} - {formatDate(request.preferred_end)}
                            </Typography>
                          </div>
                        </div>
                      </Grid>
                    )}

                    {request.notes && (
                      <Grid item xs={12}>
                        <div className='flex items-start gap-2'>
                          <i className='tabler-note text-textSecondary mt-1' />
                          <div>
                            <Typography variant='body2' className='font-semibold'>Notes</Typography>
                            <Typography variant='body2' color='text.secondary'>
                              {request.notes}
                            </Typography>
                          </div>
                        </div>
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </div>
  )
}

export default ServiceRequests

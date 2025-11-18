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
import Divider from '@mui/material/Divider'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// API Imports
import { shopQuotationAPI } from '@/utils/api'
import type { Quotation } from '@/types/api.types'

const Quotations = () => {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [acceptDialogOpen, setAcceptDialogOpen] = useState(false)
  const [quotationToAccept, setQuotationToAccept] = useState<string | null>(null)

  const router = useRouter()

  useEffect(() => {
    // Note: You'll need to get the user ID from your auth context
    // For now, this is a placeholder
    loadQuotations()
  }, [])

  const loadQuotations = async () => {
    setLoading(true)
    // Note: This endpoint needs user_id - you'll need to get it from auth
    // const response = await shopQuotationAPI.getForUser(userId)
    // For now, just set empty array
    setQuotations([])
    setLoading(false)
  }

  const handleAcceptQuotation = async () => {
    if (!quotationToAccept) return

    const response = await shopQuotationAPI.accept(quotationToAccept)
    
    if (response.error) {
      setError(response.message || 'Failed to accept quotation')
    } else {
      setSuccessMessage('Quotation accepted successfully!')
      setAcceptDialogOpen(false)
      setQuotationToAccept(null)
      loadQuotations()
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return 'info'
      case 'accepted':
        return 'success'
      case 'rejected':
        return 'error'
      case 'expired':
        return 'default'
      default:
        return 'default'
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatCurrency = (cents: number, currency: string = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(cents / 100)
  }

  const formatDuration = (minutes?: number) => {
    if (!minutes) return 'N/A'
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`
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
        <Typography variant='h4'>Quotations</Typography>
        <Typography variant='body2' color='text.secondary'>
          View and manage quotations from shops
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {successMessage && (
        <Alert severity='success' onClose={() => setSuccessMessage('')} className='mb-4'>
          {successMessage}
        </Alert>
      )}

      {quotations.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <i className='tabler-file-invoice text-6xl mb-4 text-textSecondary' />
            <Typography variant='h6' className='mb-2'>
              No quotations yet
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Submit service requests to receive quotations from shops
            </Typography>
            <Button variant='contained' onClick={() => router.push('/service-requests/new')}>
              New Service Request
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {quotations?.map(quotation => (
            <Grid item xs={12} key={quotation.id}>
              <Card>
                <CardContent>
                  <div className='flex justify-between items-start mb-4'>
                    <div className='flex-1'>
                      <div className='flex items-center gap-2 mb-2'>
                        <Typography variant='h6'>
                          Quotation #{quotation.id.substring(0, 8)}
                        </Typography>
                        <Chip 
                          label={quotation.status.toUpperCase()} 
                          size='small' 
                          color={getStatusColor(quotation.status)}
                        />
                        {quotation.revised && (
                          <Chip label='REVISED' size='small' color='warning' variant='outlined' />
                        )}
                      </div>
                      {quotation.shop && (
                        <Typography variant='body2' color='text.secondary'>
                          From: {quotation.shop.name}
                        </Typography>
                      )}
                    </div>
                    {quotation.status === 'sent' && (
                      <Button
                        variant='contained'
                        color='success'
                        size='small'
                        onClick={() => {
                          setQuotationToAccept(quotation.id)
                          setAcceptDialogOpen(true)
                        }}
                      >
                        Accept
                      </Button>
                    )}
                  </div>

                  <Grid container spacing={3} className='mb-4'>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant='body2' className='font-semibold'>Subtotal</Typography>
                      <Typography variant='h6' color='primary'>
                        {formatCurrency(quotation.subtotal_cents, quotation.currency)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant='body2' className='font-semibold'>Tax</Typography>
                      <Typography variant='h6'>
                        {formatCurrency(quotation.tax_cents, quotation.currency)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant='body2' className='font-semibold'>Total</Typography>
                      <Typography variant='h6' color='success.main'>
                        {formatCurrency(quotation.total_cents, quotation.currency)}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Typography variant='body2' className='font-semibold'>Est. Time</Typography>
                      <Typography variant='h6'>
                        {formatDuration(quotation.estimated_minutes)}
                      </Typography>
                    </Grid>
                  </Grid>

                  {quotation.items && quotation.items.length > 0 && (
                    <>
                      <Divider className='my-4' />
                      <Typography variant='body2' className='font-semibold mb-3'>
                        Items ({quotation.items.length})
                      </Typography>
                      <div className='space-y-2'>
                        {quotation.items.map((item, idx) => (
                          <div key={idx} className='flex justify-between items-start p-2 bg-gray-50 rounded'>
                            <div className='flex-1'>
                              <div className='flex items-center gap-2'>
                                <Typography variant='body2' className='font-semibold'>
                                  {item.service?.name || 'Service'}
                                </Typography>
                                {item.is_suggested && (
                                  <Chip label='Suggested' size='small' color='info' variant='outlined' />
                                )}
                                {item.revised && (
                                  <Chip label='Revised' size='small' color='warning' variant='outlined' />
                                )}
                              </div>
                              {item.description && (
                                <Typography variant='body2' color='text.secondary'>
                                  {item.description}
                                </Typography>
                              )}
                              <Typography variant='caption' color='text.secondary'>
                                Quantity: {item.quantity}
                              </Typography>
                            </div>
                            <Typography variant='body2' className='font-semibold'>
                              {formatCurrency(item.unit_price_cents * item.quantity, quotation.currency)}
                            </Typography>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {quotation.message_to_customer && (
                    <>
                      <Divider className='my-4' />
                      <div>
                        <Typography variant='body2' className='font-semibold mb-1'>
                          Message from Shop
                        </Typography>
                        <Typography variant='body2' color='text.secondary'>
                          {quotation.message_to_customer}
                        </Typography>
                      </div>
                    </>
                  )}

                  {quotation.valid_until && (
                    <div className='mt-4 flex items-center gap-2 text-warning'>
                      <i className='tabler-clock' />
                      <Typography variant='caption'>
                        Valid until: {formatDate(quotation.valid_until)}
                      </Typography>
                    </div>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={acceptDialogOpen} onClose={() => setAcceptDialogOpen(false)}>
        <DialogTitle>Accept Quotation</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to accept this quotation? This will confirm your booking with the shop.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAcceptDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAcceptQuotation} color='success' variant='contained'>
            Accept
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default Quotations

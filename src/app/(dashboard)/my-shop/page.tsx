'use client'

// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import Link from 'next/link'

// MUI Imports
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { shopAPI, shopServiceAPI } from '@/utils/api'
import type { Shop, ShopService } from '@/types/api.types'

const MyShop = () => {
  const [shop, setShop] = useState<Shop | null>(null)
  const [shopServices, setShopServices] = useState<ShopService[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    loadShopData()
  }, [])

  const loadShopData = async () => {
    setLoading(true)
    setError('')

    try {
      // Try to load user's shop (assuming the token contains shop owner info)
      // You may need to adjust this based on your actual API structure
      const userStr = localStorage.getItem('user')
      if (userStr) {
        const user = JSON.parse(userStr)
        if (user.shop_id) {
          const shopResponse = await shopAPI.getById(user.shop_id)
          if (shopResponse.data) {
            setShop(shopResponse.data)
            
            // Load shop services
            const servicesResponse = await shopServiceAPI.getShopServices(user.shop_id)
            if (servicesResponse.data) {
              setShopServices(servicesResponse.data)
            }
          } else if (shopResponse.error) {
            setError(shopResponse.message || 'Failed to load shop')
          }
        }
      }
    } catch (err) {
      setError('Failed to load shop information')
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (cents: number | undefined) => {
    if (!cents) return 'N/A'
    return `$${(cents / 100).toFixed(2)}`
  }

  const formatAddress = (shop: Shop) => {
    const parts = [
      shop.address_line_1,
      shop.address_line_2,
      shop.city,
      shop.region,
      shop.postal_code
    ].filter(Boolean)
    return parts.join(', ')
  }

  if (loading) {
    return (
      <div className='flex justify-center items-center min-h-[400px]'>
        <CircularProgress />
      </div>
    )
  }

  if (!shop) {
    return (
      <div>
        <div className='mb-6'>
          <Typography variant='h4'>My Shop</Typography>
          <Typography variant='body2' color='text.secondary'>
            Manage your auto repair shop
          </Typography>
        </div>

        {error && (
          <Alert severity='error' className='mb-4'>
            {error}
          </Alert>
        )}

        <Card>
          <CardContent className='text-center py-12'>
            <div className='mb-4'>
              <i className='tabler-building-store text-6xl text-gray-400' />
            </div>
            <Typography variant='h6' className='mb-2'>
              No Shop Found
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              You haven't created a shop yet. Set up your shop to start receiving service requests.
            </Typography>
            <Button
              component={Link}
              href='/shops/create'
              variant='contained'
              startIcon={<i className='tabler-plus' />}
            >
              Create Shop
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div>
      <div className='flex justify-between items-center mb-6'>
        <div>
          <Typography variant='h4'>My Shop</Typography>
          <Typography variant='body2' color='text.secondary'>
            Manage your auto repair shop
          </Typography>
        </div>
        <Button
          variant='outlined'
          startIcon={<i className='tabler-settings' />}
        >
          Edit Shop
        </Button>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      <Grid container spacing={6}>
        {/* Shop Information */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant='h6' className='mb-4'>
                Shop Information
              </Typography>
              <div className='space-y-4'>
                <div>
                  <Typography variant='caption' color='text.secondary'>
                    Shop Name
                  </Typography>
                  <Typography variant='body1' className='font-semibold'>
                    {shop.name}
                  </Typography>
                </div>
                <div>
                  <Typography variant='caption' color='text.secondary'>
                    Address
                  </Typography>
                  <Typography variant='body1'>
                    {formatAddress(shop)}
                  </Typography>
                </div>
                {(shop.latitude || shop.longitude) && (
                  <div>
                    <Typography variant='caption' color='text.secondary'>
                      Coordinates
                    </Typography>
                    <Typography variant='body2'>
                      {shop.latitude}, {shop.longitude}
                    </Typography>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <Card>
                <CardContent className='text-center'>
                  <i className='tabler-tools text-4xl text-primary mb-2' />
                  <Typography variant='h4' className='mb-1'>
                    {shopServices.length}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    Services Offered
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12}>
              <Card>
                <CardContent className='text-center'>
                  <i className='tabler-users text-4xl text-success mb-2' />
                  <Typography variant='h4' className='mb-1'>
                    0
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    Employees
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Services */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <div className='flex justify-between items-center mb-4'>
                <Typography variant='h6'>Services Offered</Typography>
                <Button
                  component={Link}
                  href='/my-shop/services'
                  variant='outlined'
                  size='small'
                  startIcon={<i className='tabler-plus' />}
                >
                  Add Service
                </Button>
              </div>

              {shopServices.length === 0 ? (
                <div className='text-center py-8'>
                  <i className='tabler-clipboard-off text-5xl text-gray-400 mb-2' />
                  <Typography variant='body2' color='text.secondary'>
                    No services added yet
                  </Typography>
                </div>
              ) : (
                <Grid container spacing={3}>
                  {shopServices.map((service) => (
                    <Grid item xs={12} sm={6} md={4} key={service.id}>
                      <Card variant='outlined'>
                        <CardContent>
                          <Typography variant='h6' className='mb-2'>
                            {service.service?.name || 'Unknown Service'}
                          </Typography>
                          <div className='flex justify-between items-center mb-2'>
                            <Chip 
                              label={formatPrice(service.base_price_cents)} 
                              size='small' 
                              color='primary'
                            />
                            <Typography variant='body2' color='text.secondary'>
                              {service.estimated_minutes} min
                            </Typography>
                          </div>
                          {service.notes && (
                            <Typography variant='body2' color='text.secondary' className='mt-2'>
                              {service.notes}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' className='mb-4'>
                Quick Actions
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    href='/my-shop/services'
                    variant='outlined'
                    fullWidth
                    startIcon={<i className='tabler-tools' />}
                  >
                    Manage Services
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    href='/my-shop/employees'
                    variant='outlined'
                    fullWidth
                    startIcon={<i className='tabler-users' />}
                  >
                    Manage Employees
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    href='/shop-requests'
                    variant='outlined'
                    fullWidth
                    startIcon={<i className='tabler-clipboard-list' />}
                  >
                    View Requests
                  </Button>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Button
                    component={Link}
                    href='/my-quotations'
                    variant='outlined'
                    fullWidth
                    startIcon={<i className='tabler-file-invoice' />}
                  >
                    My Quotations
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </div>
  )
}

export default MyShop

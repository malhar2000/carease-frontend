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
import Rating from '@mui/material/Rating'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'

// API Imports
import { shopAPI } from '@/utils/api'
import type { Shop } from '@/types/api.types'

const Shops = () => {
  const [shops, setShops] = useState<Shop[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const router = useRouter()

  useEffect(() => {
    loadShops()
  }, [])

  const loadShops = async () => {
    setLoading(true)
    // Note: There's no list endpoint in the API, so this is a placeholder
    // You'd need to implement a search or list endpoint
    setShops([])
    setLoading(false)
  }

  const formatAddress = (shop: Shop) => {
    const parts = [shop.city, shop.region, shop.postal_code].filter(Boolean)
    return parts.join(', ')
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
        <Typography variant='h4'>Find Shops</Typography>
        <Typography variant='body2' color='text.secondary'>
          Browse auto repair shops near you
        </Typography>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {shops.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <i className='tabler-building-store text-6xl mb-4 text-textSecondary' />
            <Typography variant='h6' className='mb-2'>
              No shops found
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Try adjusting your search criteria or location
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {shops?.map(shop => (
            <Grid item xs={12} sm={6} md={4} key={shop.id}>
              <Card className='h-full hover:shadow-lg transition-shadow cursor-pointer'>
                <CardContent onClick={() => router.push(`/shops/${shop.id}`)}>
                  <Typography variant='h6' className='mb-2'>
                    {shop.name}
                  </Typography>

                  <div className='flex items-center gap-2 mb-3'>
                    <Rating value={4.5} precision={0.5} size='small' readOnly />
                    <Typography variant='body2' color='text.secondary'>
                      (4.5)
                    </Typography>
                  </div>

                  <div className='space-y-2 mb-4'>
                    <div className='flex items-start gap-2'>
                      <i className='tabler-map-pin text-textSecondary mt-1' />
                      <div>
                        <Typography variant='body2'>{shop.address_line_1}</Typography>
                        {shop.address_line_2 && (
                          <Typography variant='body2'>{shop.address_line_2}</Typography>
                        )}
                        <Typography variant='body2' color='text.secondary'>
                          {formatAddress(shop)}
                        </Typography>
                      </div>
                    </div>

                    {shop.services && shop.services.length > 0 && (
                      <div className='flex items-start gap-2'>
                        <i className='tabler-tool text-textSecondary mt-1' />
                        <Typography variant='body2'>
                          {shop.services.length} services available
                        </Typography>
                      </div>
                    )}
                  </div>

                  <Button
                    variant='outlined'
                    size='small'
                    fullWidth
                    onClick={() => router.push(`/shops/${shop.id}`)}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </div>
  )
}

export default Shops

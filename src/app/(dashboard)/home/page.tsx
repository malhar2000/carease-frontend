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

// API Imports
import { vehicleAPI, userServiceRequestAPI } from '@/utils/api'

export default function HomePage() {
  const router = useRouter()
  const [stats, setStats] = useState({
    vehicles: 0,
    activeRequests: 0,
    pendingQuotations: 0
  })

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    const [vehiclesRes, requestsRes] = await Promise.all([
      vehicleAPI.list(),
      userServiceRequestAPI.getByUser()
    ])

    // Extract nested data arrays
    const vehiclesData = Array.isArray(vehiclesRes.data) ? vehiclesRes.data : (vehiclesRes.data as any)?.data || []
    const requestsData = Array.isArray(requestsRes.data) ? requestsRes.data : (requestsRes.data as any)?.data || []

    setStats({
      vehicles: vehiclesData.length || 0,
      activeRequests: requestsData.filter((r: any) => r.status === 'open').length || 0,
      pendingQuotations: 0 // Would need to fetch quotations
    })
  }

  const quickActions = [
    {
      title: 'Add Vehicle',
      description: 'Register a new vehicle',
      icon: 'tabler-car-plus',
      color: 'primary' as const,
      href: '/vehicles/add'
    },
    {
      title: 'New Service Request',
      description: 'Request service for your vehicle',
      icon: 'tabler-tool',
      color: 'success' as const,
      href: '/service-requests/new'
    },
    {
      title: 'Browse Shops',
      description: 'Find shops near you',
      icon: 'tabler-building-store',
      color: 'info' as const,
      href: '/shops'
    },
    {
      title: 'View Quotations',
      description: 'Check your quotes',
      icon: 'tabler-file-invoice',
      color: 'warning' as const,
      href: '/quotations'
    }
  ]

  return (
    <div>
      <div className='mb-6'>
        <Typography variant='h4'>Welcome to Carease! 👋</Typography>
        <Typography variant='body2' color='text.secondary'>
          Manage your vehicles and service requests
        </Typography>
      </div>

      {/* Stats Grid */}
      <Grid container spacing={4} className='mb-6'>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <div className='flex items-center justify-between mb-2'>
                <div>
                  <Typography variant='body2' color='text.secondary'>
                    My Vehicles
                  </Typography>
                  <Typography variant='h4'>{stats.vehicles}</Typography>
                </div>
                <div className='w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center'>
                  <i className='tabler-car text-2xl text-primary' />
                </div>
              </div>
              <Button
                size='small'
                onClick={() => router.push('/vehicles')}
                className='mt-2'
              >
                View All
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <div className='flex items-center justify-between mb-2'>
                <div>
                  <Typography variant='body2' color='text.secondary'>
                    Active Requests
                  </Typography>
                  <Typography variant='h4'>{stats.activeRequests}</Typography>
                </div>
                <div className='w-12 h-12 rounded-full bg-success-100 flex items-center justify-center'>
                  <i className='tabler-tool text-2xl text-success' />
                </div>
              </div>
              <Button
                size='small'
                onClick={() => router.push('/service-requests')}
                className='mt-2'
              >
                View All
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <div className='flex items-center justify-between mb-2'>
                <div>
                  <Typography variant='body2' color='text.secondary'>
                    Pending Quotes
                  </Typography>
                  <Typography variant='h4'>{stats.pendingQuotations}</Typography>
                </div>
                <div className='w-12 h-12 rounded-full bg-warning-100 flex items-center justify-center'>
                  <i className='tabler-file-invoice text-2xl text-warning' />
                </div>
              </div>
              <Button
                size='small'
                onClick={() => router.push('/quotations')}
                className='mt-2'
              >
                View All
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant='h5' className='mb-4'>
        Quick Actions
      </Typography>
      <Grid container spacing={4}>
        {quickActions.map((action, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              className='h-full hover:shadow-lg transition-shadow cursor-pointer'
              onClick={() => router.push(action.href)}
            >
              <CardContent className='flex flex-col items-center text-center'>
                <div className={`w-16 h-16 rounded-full bg-${action.color}-100 flex items-center justify-center mb-3`}>
                  <i className={`${action.icon} text-3xl text-${action.color}`} />
                </div>
                <Typography variant='h6' className='mb-1'>
                  {action.title}
                </Typography>
                <Typography variant='body2' color='text.secondary'>
                  {action.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Getting Started */}
      <Card className='mt-6'>
        <CardContent>
          <div className='flex items-start gap-4'>
            <div className='w-12 h-12 rounded-full bg-info-100 flex items-center justify-center flex-shrink-0'>
              <i className='tabler-info-circle text-2xl text-info' />
            </div>
            <div className='flex-1'>
              <Typography variant='h6' className='mb-2'>
                Getting Started with Carease
              </Typography>
              <Typography variant='body2' color='text.secondary' className='mb-3'>
                Follow these steps to make the most of your experience:
              </Typography>
              <ol className='list-decimal list-inside space-y-2 text-sm text-textSecondary'>
                <li>Add your vehicles to get started</li>
                <li>Create a service request when you need maintenance</li>
                <li>Browse shops and compare quotations</li>
                <li>Accept a quote and schedule your service</li>
              </ol>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

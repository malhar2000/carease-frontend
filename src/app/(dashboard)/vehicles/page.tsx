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
import IconButton from '@mui/material/IconButton'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

// API Imports
import { vehicleAPI } from '@/utils/api'
import type { Vehicle } from '@/types/api.types'

const VehicleList = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<string | null>(null)

  const router = useRouter()

  useEffect(() => {
    loadVehicles()
  }, [])

  const loadVehicles = async () => {
    setLoading(true)
    const response = await vehicleAPI.list()
    
    if (response.error) {
      setError(response.message || 'Failed to load vehicles')
    } else if (response.data) {
      // Backend returns { data: [...vehicles], meta: {...} }
      const vehiclesData = Array.isArray(response.data) ? response.data : (response.data as any).data || []
      setVehicles(vehiclesData)
    }
    
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!vehicleToDelete) return

    const response = await vehicleAPI.delete(vehicleToDelete)
    
    if (response.error) {
      setError(response.message || 'Failed to delete vehicle')
    } else {
      setVehicles(vehicles.filter(v => v.id !== vehicleToDelete))
      setDeleteDialogOpen(false)
      setVehicleToDelete(null)
    }
  }

  const getFuelTypeColor = (fuelType: string) => {
    switch (fuelType) {
      case 'electric':
        return 'success'
      case 'hybrid':
        return 'info'
      case 'diesel':
        return 'warning'
      default:
        return 'default'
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
      <div className='flex justify-between items-center mb-6'>
        <div>
          <Typography variant='h4'>My Vehicles</Typography>
          <Typography variant='body2' color='text.secondary'>
            Manage your vehicles
          </Typography>
        </div>
        <Button
          variant='contained'
          startIcon={<i className='tabler-plus' />}
          onClick={() => router.push('/vehicles/add')}
        >
          Add Vehicle
        </Button>
      </div>

      {error && (
        <Alert severity='error' onClose={() => setError('')} className='mb-4'>
          {error}
        </Alert>
      )}

      {vehicles.length === 0 ? (
        <Card>
          <CardContent className='flex flex-col items-center justify-center py-12'>
            <i className='tabler-car text-6xl mb-4 text-textSecondary' />
            <Typography variant='h6' className='mb-2'>
              No vehicles yet
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Add your first vehicle to get started
            </Typography>
            <Button variant='contained' onClick={() => router.push('/vehicles/add')}>
              Add Vehicle
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={4}>
          {vehicles?.map(vehicle => (
            <Grid item xs={12} sm={6} md={4} key={vehicle.id}>
              <Card className='h-full'>
                <CardContent>
                  <div className='flex justify-between items-start mb-4'>
                    <div>
                      <Typography variant='h6' className='mb-1'>
                        {vehicle.make} {vehicle.model}
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        {vehicle.year} {vehicle.trim && `• ${vehicle.trim}`}
                      </Typography>
                    </div>
                    <Chip 
                      label={vehicle.fuel_type} 
                      size='small' 
                      color={getFuelTypeColor(vehicle.fuel_type)}
                    />
                  </div>

                  <div className='space-y-2 mb-4'>
                    <div className='flex items-center gap-2'>
                      <i className='tabler-file-text text-textSecondary' />
                      <Typography variant='body2'>VIN: {vehicle.vin}</Typography>
                    </div>
                    <div className='flex items-center gap-2'>
                      <i className='tabler-license text-textSecondary' />
                      <Typography variant='body2'>Plate: {vehicle.plate} ({vehicle.region})</Typography>
                    </div>
                    <div className='flex items-center gap-2'>
                      <i className='tabler-gauge text-textSecondary' />
                      <Typography variant='body2'>
                        {vehicle.odometer_km.toLocaleString()} km
                      </Typography>
                    </div>
                    <div className='flex items-center gap-2'>
                      <i className='tabler-manual-gearbox text-textSecondary' />
                      <Typography variant='body2'>
                        {vehicle.transmission === 'auto' ? 'Automatic' : 'Manual'}
                      </Typography>
                    </div>
                  </div>

                  <div className='flex gap-2'>
                    <Button
                      variant='outlined'
                      size='small'
                      fullWidth
                      onClick={() => router.push(`/vehicles/${vehicle.id}`)}
                    >
                      View
                    </Button>
                    <Button
                      variant='outlined'
                      size='small'
                      fullWidth
                      onClick={() => router.push(`/vehicles/${vehicle.id}/edit`)}
                    >
                      Edit
                    </Button>
                    <IconButton
                      size='small'
                      color='error'
                      onClick={() => {
                        setVehicleToDelete(vehicle.id)
                        setDeleteDialogOpen(true)
                      }}
                    >
                      <i className='tabler-trash' />
                    </IconButton>
                  </div>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Vehicle</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this vehicle? This action cannot be undone.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDelete} color='error' variant='contained'>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default VehicleList

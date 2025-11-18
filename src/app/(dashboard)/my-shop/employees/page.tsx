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

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { shopUserAPI, authAPI } from '@/utils/api'

interface NewEmployeeData {
  email: string
  password: string
  first_name: string
  last_name: string
  phone_number: string
  role: 'shop_employee'
  role_id: string // This will be the shop_id
}

const ManageEmployees = () => {
  const [openDialog, setOpenDialog] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [shopId, setShopId] = useState<string | null>(null)

  const [employeeData, setEmployeeData] = useState<NewEmployeeData>({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    role: 'shop_employee',
    role_id: ''
  })

  useEffect(() => {
    // Get shop ID from user info
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      if (user.shop_id) {
        setShopId(user.shop_id)
        setEmployeeData(prev => ({ ...prev, role_id: user.shop_id }))
      }
    }
  }, [])

  const handleChange = (field: keyof NewEmployeeData, value: string) => {
    setEmployeeData(prev => ({ ...prev, [field]: value }))
  }

  const handleOpenDialog = () => {
    setOpenDialog(true)
    setError('')
    setSuccess('')
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEmployeeData({
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      phone_number: '',
      role: 'shop_employee',
      role_id: shopId || ''
    })
  }

  const handleAddEmployee = async () => {
    setError('')
    setSuccess('')

    // Validation
    if (!employeeData.email || !employeeData.password || !employeeData.first_name || 
        !employeeData.last_name || !employeeData.phone_number) {
      setError('Please fill in all required fields')
      return
    }

    if (employeeData.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    if (!shopId) {
      setError('Shop ID not found. Please ensure you have created a shop.')
      return
    }

    setLoading(true)

    try {
      // First register the user
      const registerResponse = await authAPI.register({
        email: employeeData.email,
        password: employeeData.password,
        first_name: employeeData.first_name,
        last_name: employeeData.last_name,
        phone_number: employeeData.phone_number,
        role: 'shop_owner' // They need to be registered as shop_owner to have access
      })

      if (registerResponse.error) {
        setError(registerResponse.message || 'Failed to register employee')
        setLoading(false)
        return
      }

      if (!registerResponse.data?.user?.id) {
        setError('Failed to create user account')
        setLoading(false)
        return
      }

      // Then create shop user relationship
      const shopUserResponse = await shopUserAPI.create({
        shop_id: shopId,
        user_id: registerResponse.data.user.id,
        role_id: shopId // Using shop_id as role_id
      })

      if (shopUserResponse.error) {
        setError(`User created but failed to link to shop: ${shopUserResponse.error}`)
      } else {
        setSuccess('Employee added successfully!')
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

  return (
    <div>
      <div className='flex justify-between items-center mb-6'>
        <div>
          <Typography variant='h4'>Manage Employees</Typography>
          <Typography variant='body2' color='text.secondary'>
            Add and manage your shop employees
          </Typography>
        </div>
        <Button
          variant='contained'
          startIcon={<i className='tabler-user-plus' />}
          onClick={handleOpenDialog}
        >
          Add Employee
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
            <i className='tabler-users text-6xl text-gray-400 mb-4' />
            <Typography variant='h6' className='mb-2'>
              Employee Management
            </Typography>
            <Typography variant='body2' color='text.secondary' className='mb-4'>
              Employee listing feature coming soon. You can add new employees using the button above.
            </Typography>
          </div>
        </CardContent>
      </Card>

      {/* Add Employee Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth='sm' fullWidth>
        <DialogTitle>Add New Employee</DialogTitle>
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

          <Grid container spacing={3} className='mt-1'>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label='First Name'
                placeholder='John'
                value={employeeData.first_name}
                onChange={e => handleChange('first_name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <CustomTextField
                fullWidth
                label='Last Name'
                placeholder='Doe'
                value={employeeData.last_name}
                onChange={e => handleChange('last_name', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                label='Email'
                type='email'
                placeholder='john.doe@example.com'
                value={employeeData.email}
                onChange={e => handleChange('email', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                label='Phone Number'
                placeholder='+1 (555) 123-4567'
                value={employeeData.phone_number}
                onChange={e => handleChange('phone_number', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <CustomTextField
                fullWidth
                label='Password'
                type='password'
                placeholder='Minimum 6 characters'
                value={employeeData.password}
                onChange={e => handleChange('password', e.target.value)}
                required
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions className='p-4'>
          <Button onClick={handleCloseDialog} disabled={loading}>
            Cancel
          </Button>
          <Button 
            variant='contained' 
            onClick={handleAddEmployee}
            disabled={loading || !!success}
          >
            {loading ? 'Adding...' : 'Add Employee'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default ManageEmployees

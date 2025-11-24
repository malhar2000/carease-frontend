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
import CircularProgress from '@mui/material/CircularProgress'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'

// Component Imports
import CustomTextField from '@core/components/mui/TextField'

// API Imports
import { shopUserAPI } from '@/utils/api'
import type { ShopUser } from '@/types/api.types'

interface NewEmployeeData {
  email: string
  password: string
  first_name: string
  last_name: string
}

const ManageEmployees = () => {
  const [openDialog, setOpenDialog] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [shopId, setShopId] = useState<string | null>(null)
  const [employees, setEmployees] = useState<ShopUser[]>([])

  const [employeeData, setEmployeeData] = useState<NewEmployeeData>({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
  })

  useEffect(() => {
    const userStr = localStorage.getItem('user')
    if (userStr) {
      const user = JSON.parse(userStr)
      if (user.shop_id) {
        setShopId(user.shop_id)
        loadEmployees(user.shop_id)
      } else {
        setLoadingEmployees(false)
      }
    } else {
      setLoadingEmployees(false)
    }
  }, [])

  const loadEmployees = async (shopIdToLoad: string) => {
    setLoadingEmployees(true)
    try {
      const response = await shopUserAPI.getByShop(shopIdToLoad)
      if (response.data) {
        setEmployees(response.data)
      } else if (response.error) {
        console.error('Error loading employees:', response.message)
      }
    } catch (err) {
      console.error('Error loading employees:', err)
    } finally {
      setLoadingEmployees(false)
    }
  }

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
    })
  }

  const handleAddEmployee = async () => {
    setError('')
    setSuccess('')

    if (!employeeData.email || !employeeData.password || !employeeData.first_name || !employeeData.last_name) {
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
      const shopUserResponse = await shopUserAPI.create({
        shop_id: shopId,
        role_id: shopId,
        user: {
          email: employeeData.email,
          password: employeeData.password,
          first_name: employeeData.first_name,
          last_name: employeeData.last_name,
        }
      })

      if (shopUserResponse.error) {
        setError(shopUserResponse.message || 'Failed to add employee')
      } else {
        setSuccess('Employee added successfully!')
        if (shopId) {
          loadEmployees(shopId)
        }
        setTimeout(() => {
          handleCloseDialog()
          setSuccess('')
        }, 1500)
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error('Error adding employee:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteEmployee = async (employeeId: string) => {
    if (!confirm('Are you sure you want to remove this employee?')) {
      return
    }

    try {
      const response = await shopUserAPI.delete(employeeId)
      if (response.error) {
        setError(response.message || 'Failed to delete employee')
      } else {
        setSuccess('Employee removed successfully')
        if (shopId) {
          loadEmployees(shopId)
        }
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError('An unexpected error occurred')
      console.error('Error deleting employee:', err)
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
          disabled={!shopId}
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

      {!shopId && (
        <Alert severity='warning' className='mb-4'>
          Please create a shop first before adding employees.
        </Alert>
      )}

      <Card>
        <CardContent>
          {loadingEmployees ? (
            <div className='flex justify-center items-center py-12'>
              <CircularProgress />
            </div>
          ) : employees.length === 0 ? (
            <div className='text-center py-12'>
              <i className='tabler-users text-6xl text-gray-400 mb-4' />
              <Typography variant='h6' className='mb-2'>
                No Employees Yet
              </Typography>
              <Typography variant='body2' color='text.secondary' className='mb-4'>
                Add employees to help manage your shop and service requests.
              </Typography>
              <Button
                variant='contained'
                startIcon={<i className='tabler-user-plus' />}
                onClick={handleOpenDialog}
                disabled={!shopId}
              >
                Add Your First Employee
              </Button>
            </div>
          ) : (
            <>
              <div className='flex justify-between items-center mb-4'>
                <Typography variant='h6'>
                  Employees ({employees.length})
                </Typography>
              </div>
              <TableContainer component={Paper} variant='outlined'>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Added On</TableCell>
                      <TableCell align='right'>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {employees.map((employee) => (
                      <TableRow key={employee.id}>
                        <TableCell>
                          <div className='flex items-center gap-2'>
                            <div className='w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center'>
                              <Typography variant='body2' className='font-semibold text-primary'>
                                {employee.user?.first_name?.[0] || 'U'}
                                {employee.user?.last_name?.[0] || ''}
                              </Typography>
                            </div>
                            <Typography variant='body2'>
                              {employee.user?.first_name} {employee.user?.last_name}
                            </Typography>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Typography variant='body2'>
                            {employee.user?.email || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={employee.user?.role || 'Employee'} 
                            size='small' 
                            color='primary'
                            variant='outlined'
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant='body2' color='text.secondary'>
                            {employee.created_at 
                              ? new Date(employee.created_at).toLocaleDateString()
                              : 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell align='right'>
                          <Tooltip title='Remove Employee'>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => handleDeleteEmployee(employee.id)}
                            >
                              <i className='tabler-trash' />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </>
          )}
        </CardContent>
      </Card>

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
            startIcon={loading ? <CircularProgress size={20} /> : undefined}
          >
            {loading ? 'Adding...' : 'Add Employee'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  )
}

export default ManageEmployees

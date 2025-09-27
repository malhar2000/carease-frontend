'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Box, Button, Typography, Card, useTheme, useMediaQuery } from '@mui/material';
import { styled } from '@mui/material/styles';
import { FormInput, FormPhoneInput, FormCheckbox } from '@/components/common/form-components';
import { useAuth } from '@/contexts/AuthContext';
import { LoginCredentials, SignupCredentials } from '@/types/authTypes';
import Show from '@/components/common/Show';

// Styled Components
const AuthContainer = styled(Box)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(2)
  // backgroundColor: '#f5f5f5'
}));

const AuthCard = styled(Card)(({ theme }) => ({
  width: '900px',
  height: '600px',
  maxWidth: '95vw',
  borderRadius: '20px',
  overflow: 'hidden',
  position: 'relative',
  display: 'flex',
  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
  [theme.breakpoints.down('md')]: {
    flexDirection: 'column',
    height: 'auto',
    minHeight: '70vh',
    width: '100%',
    maxWidth: '400px',
    borderRadius: '16px',
    margin: theme.spacing(1),
    justifyContent: 'center'
  }
}));

// Sliding Image Overlay
const SliderOverlay = styled(Box, {
  shouldForwardProp: prop => prop !== 'isLogin'
})<{ isLogin: boolean }>(({ theme, isLogin }) => ({
  position: 'absolute',
  top: 0,
  left: isLogin ? '50%' : '0%',
  width: '50%',
  height: '100%',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  backgroundImage: 'url("/images/avatars/mech.png")',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundRepeat: 'no-repeat',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  alignItems: 'center',
  padding: theme.spacing(4),
  transition: 'left 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
  zIndex: 3,
  // Add gradient overlay for better text readability - intense at bottom, light at top
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background:
      'linear-gradient(to bottom, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.2) 30%, rgba(0, 0, 0, 0.6) 100%)',
    zIndex: -1
  },
  [theme.breakpoints.down('md')]: {
    display: 'none'
  }
}));

// Left Form Section (Login when isSignUp is false)
const LeftFormSection = styled(Box, {
  shouldForwardProp: prop => prop !== 'isLogin'
})<{ isLogin: boolean }>(({ theme, isLogin }) => ({
  width: '50%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(4),
  // backgroundColor: theme.palette.background.paper,
  position: 'relative',
  zIndex: !isLogin ? 1 : 2,
  // opacity: isSignUp ? 0.3 : 1,
  // pointerEvents: isSignUp ? 'none' : 'all',
  transition: 'opacity 0.3s ease',
  [theme.breakpoints.down('md')]: {
    width: '100%',
    padding: theme.spacing(3),
    display: !isLogin ? 'none' : 'flex',
    justifyContent: 'center'
  }
}));

// Right Form Section (Signup when isSignUp is true)
const RightFormSection = styled(Box, {
  shouldForwardProp: prop => prop !== 'isLogin'
})<{ isLogin: boolean }>(({ theme, isLogin }) => ({
  width: '50%',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: theme.spacing(4),
  // backgroundColor: theme.palette.background.paper,
  position: 'relative',
  zIndex: !isLogin ? 2 : 1,
  // opacity: isSignUp ? 1 : 0.3,
  // pointerEvents: isSignUp ? 'all' : 'none',
  transition: 'opacity 0.5s ease',
  [theme.breakpoints.down('md')]: {
    width: '100%',
    minHeight: '70vh',
    padding: theme.spacing(3),
    opacity: !isLogin ? 1 : 0,
    display: !isLogin ? 'flex' : 'none',
    justifyContent: 'center'
  }
}));

// Form Data Types - using types from authTypes
type LoginFormData = LoginCredentials;
type SignupFormData = SignupCredentials;

// Validation Schemas
const loginSchema = yup.object({
  username: yup.string().required('Username is required'),
  password: yup
    .string()
    .min(6, 'Password must be at least 6 characters')
    .required('Password is required')
});

const signupSchema = yup.object({
  firstName: yup
    .string()
    .min(2, 'First name must be at least 2 characters')
    .required('First name is required'),
  lastName: yup
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .required('Last name is required'),
  email: yup.string().email('Please enter a valid email address').required('Email is required'),
  phone: yup
    .string()
    .test('phone-validation', 'Please enter a valid phone number', function (value) {
      if (!value) return false;
      // Remove any non-digit characters for validation
      const digitsOnly = value.replace(/\D/g, '');
      return digitsOnly.length >= 10;
    })
    .required('Phone number is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
      'Password must contain at least one uppercase letter, one lowercase letter, and one number'
    )
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
  rememberMe: yup
    .array()
    .min(1, 'You must agree to the terms and conditions')
    .required('You must agree to the terms and conditions')
});

const LoginPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const router = useRouter();
  const { login, signup, isLoading } = useAuth();

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<LoginFormData | SignupFormData>({
    resolver: yupResolver(!isLogin ? signupSchema : loginSchema),
    defaultValues: !isLogin
      ? {
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          password: '',
          confirmPassword: '',
          rememberMe: []
        }
      : {
          username: '',
          password: ''
        }
  });

  const handleToggle = () => {
    console.log('toggle');
    setIsLogin(!isLogin);
    reset();
  };

  const onSubmit = async (data: LoginFormData | SignupFormData) => {
    try {
      let result;

      if (!isLogin) {
        // Signup
        result = await signup(data as SignupFormData);
        if (result.success) {
          router.push('/home');
        }
      } else {
        // Login
        result = await login(data as LoginFormData);
        if (result.success) {
          router.push('/home');
        }
      }
    } catch (error) {
      console.error('Auth error:', error);
    }
  };

  return (
    <AuthContainer>
      <AuthCard>
        {/* Sliding Image Overlay */}
        <Show when={!isMobile}>
          <SliderOverlay isLogin={isLogin}>
            <Box sx={{ textAlign: 'center', color: 'white', zIndex: 1 }}>
              <Typography
                variant='h4'
                color='white'
                sx={{
                  fontWeight: 'bold',
                  mb: 2,
                  textShadow: '2px 2px 4px rgba(0, 0, 0, 0.7)'
                }}
              >
                {!isLogin ? 'Join Our Team!' : 'Welcome Back!'}
              </Typography>
              <Typography
                variant='body1'
                sx={{
                  textShadow: '1px 1px 2px rgba(0, 0, 0, 0.7)',
                  lineHeight: 1.6,
                  maxWidth: '280px',
                  color: 'white'
                }}
              >
                {!isLogin
                  ? 'Ready to start your automotive journey? Join our community today.'
                  : 'Access your AUTOBUDD account and manage your automotive services with ease.'}
              </Typography>
            </Box>
          </SliderOverlay>
        </Show>

        {/* Left Form Section - Login */}
        <LeftFormSection isLogin={isLogin}>
          <Show when={isLogin}>
            <Box sx={{ width: '100%', padding: isMobile ? '0 16px' : '16px' }}>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Box sx={{ mb: 4 }}>
                  <FormInput
                    control={control}
                    errors={errors}
                    name='username'
                    label='Email'
                    placeholder='Enter your email'
                    // type=''
                    isRequired
                    inputProps={{
                      startAdornment: <i className='tabler-user' style={{ fontSize: '1.2rem' }} />
                    }}
                  />
                </Box>

                <Box sx={{ mb: 4 }}>
                  <FormInput
                    control={control}
                    errors={errors}
                    name='password'
                    label='Password'
                    placeholder='Password'
                    type={showPassword ? 'text' : 'password'}
                    isRequired
                    inputProps={{
                      startAdornment: <i className='tabler-lock' style={{ fontSize: '1.2rem' }} />,
                      endAdornment: (
                        <i
                          className={showPassword ? 'tabler-eye-off' : 'tabler-eye'}
                          style={{ cursor: 'pointer', fontSize: '1.2rem' }}
                          onClick={() => setShowPassword(!showPassword)}
                        />
                      )
                    }}
                  />
                </Box>

                <Button
                  fullWidth
                  variant='contained'
                  type='submit'
                  disabled={isLoading}
                  sx={{ mb: 2 }}
                >
                  {isLoading ? 'LOGGING IN...' : 'LOGIN'}
                </Button>

                <Typography
                  variant='body2'
                  sx={{
                    textAlign: 'center',
                    color: 'text.secondary',
                    cursor: 'pointer',
                    mb: 2,
                    '&:hover': { textDecoration: 'underline' }
                  }}
                >
                  Forgot Password?
                </Typography>

                {/* Desktop toggle */}
                {!isMobile && (
                  <Box sx={{ textAlign: 'center', mt: 3 }}>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      Don't have an account?{' '}
                      <span
                        onClick={handleToggle}
                        style={{
                          color: '#4ecdc4',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Sign up
                      </span>
                    </Typography>
                  </Box>
                )}
                {isMobile && (
                  <Box sx={{ textAlign: 'center', mb: 3 }}>
                    <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                      Don't have an account?{' '}
                      <span
                        onClick={handleToggle}
                        style={{
                          color: '#4ecdc4',
                          textDecoration: 'underline',
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        Sign up
                      </span>
                    </Typography>
                  </Box>
                )}
              </form>
            </Box>
          </Show>
        </LeftFormSection>

        {/* Right Form Section - Signup */}
        <RightFormSection isLogin={isLogin}>
          <Show when={!isLogin}>
            <Box sx={{ width: '100%', padding: isMobile ? '0 16px' : '16px' }}>
              <form onSubmit={handleSubmit(onSubmit)} className='sm:px-4'>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 2,
                    mb: 2,
                    flexDirection: { xs: 'column', sm: 'row' }
                  }}
                >
                  <FormInput
                    control={control}
                    errors={errors}
                    name='firstName'
                    label='First Name'
                    placeholder='First Name'
                    isRequired
                  />
                  <FormInput
                    control={control}
                    errors={errors}
                    name='lastName'
                    label='Last Name'
                    placeholder='Last Name'
                    isRequired
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <FormInput
                    control={control}
                    errors={errors}
                    name='email'
                    label='Email'
                    placeholder='Email'
                    type='email'
                    isRequired
                    inputProps={{
                      startAdornment: <i className='tabler-mail' style={{ fontSize: '1.2rem' }} />
                    }}
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <FormPhoneInput
                    control={control}
                    errors={errors}
                    name='phone'
                    label='Phone Number'
                    placeholder='Enter phone number'
                    isRequired
                  />
                </Box>

                <Box sx={{ mb: 2 }}>
                  <FormInput
                    control={control}
                    errors={errors}
                    name='password'
                    label='Password'
                    placeholder='Password'
                    type={showPassword ? 'text' : 'password'}
                    isRequired
                    inputProps={{
                      startAdornment: <i className='tabler-lock' style={{ fontSize: '1.2rem' }} />,
                      endAdornment: (
                        <i
                          className={showPassword ? 'tabler-eye-off' : 'tabler-eye'}
                          style={{ cursor: 'pointer', fontSize: '1.2rem' }}
                          onClick={() => setShowPassword(!showPassword)}
                        />
                      )
                    }}
                  />
                </Box>

                <Box sx={{ mb: 3 }}>
                  <FormInput
                    control={control}
                    errors={errors}
                    name='confirmPassword'
                    label='Confirm Password'
                    placeholder='Confirm Password'
                    type={showConfirmPassword ? 'text' : 'password'}
                    isRequired
                    inputProps={{
                      startAdornment: <i className='tabler-lock' style={{ fontSize: '1.2rem' }} />,
                      endAdornment: (
                        <i
                          className={showConfirmPassword ? 'tabler-eye-off' : 'tabler-eye'}
                          style={{ cursor: 'pointer', fontSize: '1.2rem' }}
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        />
                      )
                    }}
                  />
                </Box>

                <Button
                  variant='contained'
                  fullWidth
                  type='submit'
                  disabled={isLoading}
                  sx={{ mb: 2 }}
                >
                  {isLoading ? 'CREATING ACCOUNT...' : 'SIGN UP'}
                </Button>

                <Box sx={{ mb: 2 }}>
                  <FormCheckbox
                    control={control}
                    errors={errors}
                    name='rememberMe'
                    label=''
                    options={[
                      {
                        value: 'agree',
                        label: 'I agree with terms and conditions'
                      }
                    ]}
                  />
                </Box>

                <Box sx={{ textAlign: 'center', mt: 3 }}>
                  <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                    Already have an account?{' '}
                    <span
                      onClick={handleToggle}
                      style={{
                        color: '#ff6b6b',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        fontWeight: 'bold'
                      }}
                    >
                      Sign in
                    </span>
                  </Typography>
                </Box>
              </form>
            </Box>
          </Show>
        </RightFormSection>
      </AuthCard>
    </AuthContainer>
  );
};

export default LoginPage;

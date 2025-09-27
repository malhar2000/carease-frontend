import { Box, InputAdornment, Typography } from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import PhoneInput from 'react-phone-input-2';
import { parsePhoneNumber } from 'awesome-phonenumber';
import 'react-phone-input-2/lib/style.css';
import { FormPhoneInputProps } from './types';

function FormPhoneInput({
  control,
  errors,
  label,
  name,
  error = false,
  errorMsg = '',
  disabled = false,
  isRequired = false,
  onCallback,
  defaultValue = '',
  errorContainerProps,
  size = 'small',
  country = 'us',
  preferredCountries = ['us', 'gb', 'ca', 'au'],
  enableSearch = true,
  disableCountryCode = false,
  disableDropdown = false,
  placeholder = 'Enter phone number',
  autoComplete = 'tel'
}: FormPhoneInputProps) {
  const validatePhoneNumber = (value: string) => {
    if (!value || value.length < 10) {
      return 'Phone number is required';
    }

    try {
      const phoneNumber = parsePhoneNumber(value);
      if (!phoneNumber.isValid()) {
        return 'Please enter a valid phone number';
      }
      return true;
    } catch (error) {
      return 'Please enter a valid phone number';
    }
  };

  return (
    <>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        rules={{
          validate: validatePhoneNumber
        }}
        render={({ field }) => (
          <Box>
            <PhoneInput
              {...field}
              country={country}
              preferredCountries={preferredCountries}
              enableSearch={enableSearch}
              disableCountryCode={disableCountryCode}
              disableDropdown={disableDropdown}
              disabled={disabled}
              placeholder={placeholder}
              autoComplete={autoComplete}
              inputStyle={{
                width: '100%',
                height: size === 'small' ? '40px' : '56px',
                fontSize: '14px',
                border: errors?.[name] || error ? '1px solid #d32f2f' : '1px solid #c4c4c4',
                borderRadius: '4px',
                paddingLeft: '48px'
              }}
              buttonStyle={{
                border: errors?.[name] || error ? '1px solid #d32f2f' : '1px solid #c4c4c4',
                borderRadius: '4px 0 0 4px',
                backgroundColor: disabled ? '#f5f5f5' : '#fff'
              }}
              containerStyle={{
                width: '100%'
              }}
              onChange={(value, countryData) => {
                field.onChange(value);
                onCallback &&
                  onCallback({
                    target: {
                      value,
                      countryData,
                      isValid: parsePhoneNumber(value).isValid()
                    }
                  });
              }}
            />
            {(errors?.[name]?.message || errorMsg) && (
              <Box sx={{ ...errorContainerProps, mt: 1 }}>
                <Typography fontSize={12} color='error' variant='caption'>
                  {errorMsg || (errors?.[name]?.message as string)}
                </Typography>
              </Box>
            )}
          </Box>
        )}
      />
    </>
  );
}

export default FormPhoneInput;

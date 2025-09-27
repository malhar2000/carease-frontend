import CustomTextField from '@/@core/components/mui/TextField';
import { Box, InputAdornment, Typography } from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FormDatePickerProps } from './types';

function FormDatePicker({
  control,
  errors,
  label,
  placeholder,
  name,
  error = false,
  errorMsg = '',
  disabled = false,
  isRequired = false,
  onCallback,
  defaultValue = null,
  errorContainerProps,
  size = 'small',
  showTimeSelect = false,
  showTimeSelectOnly = false,
  timeFormat = 'HH:mm',
  dateFormat = 'MM/dd/yyyy',
  minDate,
  maxDate,
  selectsRange = false,
  startDate,
  endDate,
  isClearable = true,
  placeholderText,
  autoComplete = 'off'
}: FormDatePickerProps) {
  return (
    <>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field }) => (
          <Box>
            <DatePicker
              selected={field.value}
              onChange={date => {
                field.onChange(date);
                onCallback && onCallback({ target: { value: date } });
              }}
              onSelect={date => {
                field.onChange(date);
                onCallback && onCallback({ target: { value: date } });
              }}
              showTimeSelect={showTimeSelect}
              showTimeSelectOnly={showTimeSelectOnly}
              timeFormat={timeFormat}
              dateFormat={dateFormat}
              minDate={minDate}
              maxDate={maxDate}
              selectsRange={selectsRange}
              startDate={selectsRange ? startDate : undefined}
              endDate={selectsRange ? endDate : undefined}
              isClearable={isClearable}
              disabled={disabled}
              placeholderText={placeholderText || placeholder}
              autoComplete={autoComplete}
              customInput={
                <CustomTextField
                  size={size}
                  fullWidth
                  label={
                    isRequired ? (
                      <span>
                        {label} <span style={{ color: 'red' }}>*</span>
                      </span>
                    ) : (
                      label
                    )
                  }
                  placeholder={placeholder}
                  disabled={disabled}
                  InputProps={{
                    endAdornment:
                      errors?.[name] || error ? (
                        <InputAdornment position='end' className='text-red-500'>
                          <i className={'tabler-exclamation-circle'} />
                        </InputAdornment>
                      ) : (
                        <InputAdornment position='end'>
                          <i className={'tabler-calendar'} />
                        </InputAdornment>
                      )
                  }}
                  error={!!(errors?.[name] || error)}
                />
              }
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

export default FormDatePicker;

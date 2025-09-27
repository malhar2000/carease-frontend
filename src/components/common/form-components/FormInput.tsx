import CustomTextField from '@/@core/components/mui/TextField';
import { Box, InputAdornment, Typography } from '@mui/material';
import React from 'react';
import { Controller, Control, FieldErrors } from 'react-hook-form';

interface FormInputProps {
  control: Control<any>;
  errors?: FieldErrors<any>;
  label: string;
  placeholder?: string;
  name: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url';
  error?: boolean;
  errorMsg?: string;
  inputProps?: any;
  disabled?: boolean;
  multiline?: boolean;
  minRows?: number;
  maxRows?: number;
  isRequired?: boolean;
  onCallback?: (e: any) => void;
  defaultValue?: any;
  errorContainerProps?: any;
  size?: 'small' | 'medium';
}

function FormInput({
  control,
  errors,
  label,
  placeholder,
  name,
  type = 'text',
  error = false,
  errorMsg = '',
  inputProps = {},
  disabled = false,
  multiline = false,
  minRows = 1,
  maxRows = 1,
  isRequired = false,
  onCallback,
  defaultValue,
  errorContainerProps,
  size = 'small'
}: FormInputProps) {
  return (
    <>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field }) => (
          <CustomTextField
            {...field}
            size={size}
            onChange={e => {
              if (type === 'number') {
                const value = e.target.value;
                if (!/^-/.test(value)) {
                  // Prevents negative values
                  field.onChange(e);
                  onCallback && onCallback(e);
                }
              } else {
                field.onChange(e);
                onCallback && onCallback(e);
              }
            }}
            onKeyDown={e => {
              if (
                type === 'number' &&
                (e.key === '-' || e.key === 'ArrowUp' || e.key === 'ArrowDown')
              ) {
                e.preventDefault(); // Blocks minus key and arrow keys
              }
            }}
            fullWidth
            type={type}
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
            multiline={multiline}
            maxRows={maxRows}
            minRows={minRows}
            InputProps={{
              endAdornment:
                errors?.[name] || error ? (
                  <InputAdornment position='end' className='text-red-500'>
                    <i className={'tabler-exclamation-circle'} />
                  </InputAdornment>
                ) : (
                  <></>
                ),
              ...inputProps
            }}
            defaultValue={defaultValue}
            {...((errors?.[name] || errorMsg) && { error: true })}
          />
        )}
      />
      {(errors?.[name]?.message || errorMsg) && (
        <Box sx={{ ...errorContainerProps, mt: 1 }}>
          <Typography fontSize={12} color='error.main' variant='caption'>
            {errorMsg || (errors?.[name]?.message as string)}
          </Typography>
        </Box>
      )}
    </>
  );
}

export default FormInput;

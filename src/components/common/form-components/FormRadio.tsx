import {
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Radio,
  RadioGroup
} from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import { FormRadioProps, Option } from './types';

function FormRadio({
  control,
  errors,
  label,
  name,
  options,
  error = false,
  errorMsg = '',
  disabled = false,
  isRequired = false,
  onCallback,
  defaultValue,
  errorContainerProps,
  row = false,
  size = 'small'
}: FormRadioProps) {
  return (
    <>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field }) => (
          <FormControl
            component='fieldset'
            error={!!(errors?.[name] || error)}
            disabled={disabled}
            size={size}
          >
            <FormLabel component='legend'>
              {isRequired ? (
                <span>
                  {label} <span style={{ color: 'red' }}>*</span>
                </span>
              ) : (
                label
              )}
            </FormLabel>
            <RadioGroup
              {...field}
              row={row}
              onChange={e => {
                field.onChange(e);
                onCallback && onCallback(e);
              }}
            >
              {options.map(option => (
                <FormControlLabel
                  key={option.value}
                  value={option.value}
                  control={<Radio size={size} />}
                  label={option.label}
                  disabled={option.disabled || disabled}
                />
              ))}
            </RadioGroup>
            {(errors?.[name]?.message || errorMsg) && (
              <FormHelperText>{errorMsg || (errors?.[name]?.message as string)}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    </>
  );
}

export default FormRadio;

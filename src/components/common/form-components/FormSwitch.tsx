import { FormControl, FormControlLabel, FormHelperText, Switch } from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import { FormSwitchProps } from './types';

function FormSwitch({
  control,
  errors,
  label,
  name,
  error = false,
  errorMsg = '',
  disabled = false,
  isRequired = false,
  onCallback,
  defaultValue = false,
  errorContainerProps,
  size = 'medium',
  color = 'primary'
}: FormSwitchProps) {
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
            <FormControlLabel
              control={
                <Switch
                  {...field}
                  checked={field.value}
                  onChange={e => {
                    field.onChange(e.target.checked);
                    onCallback && onCallback(e);
                  }}
                  disabled={disabled}
                  size={size}
                  color={color}
                />
              }
              label={
                isRequired ? (
                  <span>
                    {label} <span style={{ color: 'red' }}>*</span>
                  </span>
                ) : (
                  label
                )
              }
            />
            {(errors?.[name]?.message || errorMsg) && (
              <FormHelperText>{errorMsg || (errors?.[name]?.message as string)}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    </>
  );
}

export default FormSwitch;

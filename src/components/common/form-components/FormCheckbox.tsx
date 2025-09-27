import {
  Checkbox,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  FormLabel
} from '@mui/material';
import React from 'react';
import { Controller } from 'react-hook-form';
import { FormCheckboxProps, Option } from './types';

function FormCheckbox({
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
  defaultValue = [],
  errorContainerProps,
  row = false,
  size = 'small'
}: FormCheckboxProps) {
  return (
    <>
      <Controller
        name={name}
        control={control}
        defaultValue={defaultValue}
        render={({ field }) => {
          const handleChange = (optionValue: string | number, checked: boolean) => {
            const currentValue = field.value || [];
            let newValue;

            if (checked) {
              newValue = [...currentValue, optionValue];
            } else {
              newValue = currentValue.filter((val: any) => val !== optionValue);
            }

            field.onChange(newValue);
            onCallback && onCallback({ target: { value: newValue } });
          };

          return (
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
              <FormGroup row={row}>
                {options.map(option => (
                  <FormControlLabel
                    key={option.value}
                    control={
                      <Checkbox
                        size={size}
                        checked={(field.value || []).includes(option.value)}
                        onChange={e => handleChange(option.value, e.target.checked)}
                        disabled={option.disabled || disabled}
                      />
                    }
                    label={option.label}
                  />
                ))}
              </FormGroup>
              {(errors?.[name]?.message || errorMsg) && (
                <FormHelperText>{errorMsg || (errors?.[name]?.message as string)}</FormHelperText>
              )}
            </FormControl>
          );
        }}
      />
    </>
  );
}

export default FormCheckbox;

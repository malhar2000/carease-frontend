import { Control, FieldErrors } from 'react-hook-form';

export interface BaseFormFieldProps {
  control: Control<any>;
  errors?: FieldErrors<any>;
  label: string;
  name: string;
  error?: boolean;
  errorMsg?: string;
  disabled?: boolean;
  isRequired?: boolean;
  onCallback?: (e: any) => void;
  defaultValue?: any;
  errorContainerProps?: any;
  size?: 'small' | 'medium';
}

export interface Option {
  value: string | number;
  label: string;
  disabled?: boolean;
}

export interface FormRadioProps extends BaseFormFieldProps {
  options: Option[];
  row?: boolean;
}

export interface FormCheckboxProps extends BaseFormFieldProps {
  options: Option[];
  row?: boolean;
}

export interface FormSwitchProps extends BaseFormFieldProps {
  color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'default';
}

export interface FormDatePickerProps extends BaseFormFieldProps {
  placeholder?: string;
  showTimeSelect?: boolean;
  showTimeSelectOnly?: boolean;
  timeFormat?: string;
  dateFormat?: string;
  minDate?: Date;
  maxDate?: Date;
  selectsRange?: boolean;
  startDate?: Date | null;
  endDate?: Date | null;
  isClearable?: boolean;
  placeholderText?: string;
  autoComplete?: string;
}

export interface FormPhoneInputProps extends BaseFormFieldProps {
  country?: string;
  preferredCountries?: string[];
  enableSearch?: boolean;
  disableCountryCode?: boolean;
  disableDropdown?: boolean;
  placeholder?: string;
  autoComplete?: string;
}

import React, { useRef } from 'react';
import { Box, TextField } from '@mui/material';

const OTPInput = ({ length = 6, value = '', onChange }) => {
  const inputsRef = useRef([]);

  const handleChange = (idx, e) => {
    const v = e.target.value.replace(/\D/g, '').slice(-1);
    const chars = value.split('');
    chars[idx] = v;
    const next = chars.join('').slice(0, length);
    onChange(next);
    if (v && idx < length - 1) inputsRef.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !value[idx] && idx > 0) {
      inputsRef.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, length);
    onChange(pasted);
    const nextIndex = Math.min(pasted.length, length - 1);
    inputsRef.current[nextIndex]?.focus();
  };

  return (
    <Box display="flex" gap={1}>
      {Array.from({ length }).map((_, i) => (
        <TextField
          key={i}
          inputRef={(el) => (inputsRef.current[i] = el)}
          value={value[i] || ''}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          inputProps={{ inputMode: 'numeric', maxLength: 1, style: { textAlign: 'center', width: 40 } }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 5 } }}
        />
      ))}
    </Box>
  );
};

export default OTPInput;



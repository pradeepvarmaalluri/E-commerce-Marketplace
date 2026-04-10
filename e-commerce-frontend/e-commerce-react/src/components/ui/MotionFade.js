import React from 'react';
import { motion } from 'framer-motion';

const MotionFade = ({ children, duration = 0.35, delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
};

export default MotionFade;



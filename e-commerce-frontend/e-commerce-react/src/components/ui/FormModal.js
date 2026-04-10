import React from 'react';
import { Formik, Form } from 'formik';
import Modal from './Modal';
import Button from './Button';

const FormModal = ({
  open,
  onClose,
  title,
  initialValues,
  validationSchema,
  onSubmit,
  children,
  submitting,
  submitLabel = 'Save',
}) => {
  return (
    <Formik initialValues={initialValues} validationSchema={validationSchema} onSubmit={onSubmit}>
      {({ isSubmitting }) => (
        <Form>
          <Modal
            open={open}
            onClose={onClose}
            title={title}
            actions={
              <>
                <Button variant="outlined" onClick={onClose}>Cancel</Button>
                <Button type="submit" disabled={submitting || isSubmitting}>{submitLabel}</Button>
              </>
            }
          >
            {children}
          </Modal>
        </Form>
      )}
    </Formik>
  );
};

export default FormModal;



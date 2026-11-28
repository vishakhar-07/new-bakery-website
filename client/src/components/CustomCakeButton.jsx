import { useState } from 'react';
import { createPortal } from 'react-dom';
import CustomCakeModal from './CustomCakeModal';

function CustomCakeButton({ className, children }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>

      {open &&
        createPortal(
          <CustomCakeModal onClose={() => setOpen(false)} />,
          document.body
        )}
    </>
  );
}

export default CustomCakeButton;
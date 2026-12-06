import { useState } from 'react';
import { DialogTitle } from '@ui-sdk/react/dialog';
import { Download } from 'lucide-react';
import resume from '../../assets/Wonjae Kim Resume.pdf';
import preview from '../assets/resume-preview.webp';
import CaseWindow from './CaseWindow';
import PortfolioButton from './PortfolioButton';
import { buttonOptics, primaryButtonOptics } from './buttonOptics';
import { GlassToaster, createToaster } from './liquid-glass/glass-toast';

const toastOptics = { ...buttonOptics, mirror: 0.12 };
const downloadOptics = { ...buttonOptics, tintColor: primaryButtonOptics.tintColor };

export default function ResumeDialog({ open, onClose, trigger }) {
  const [notify] = useState(() => createToaster({ duration: 3200 }));

  const close = () => {
    notify.dismiss();
    onClose();
  };

  return (
    <CaseWindow
      open={open}
      onClose={close}
      trigger={trigger}
      name="Résumé"
      notice={<GlassToaster toaster={notify} gather={false} tint={0.94} optics={toastOptics} side="bottom" align="center" offset={24} maxVisible={1} />}
      actions={(
        <PortfolioButton asChild primary size="sm" layer={{ backdrop: '.v2-case-bar', optics: downloadOptics }} icon={<Download aria-hidden="true" />}>
          <a
            href={resume}
            download="Wonjae Kim Resume.pdf"
            onClick={() => notify.success('Résumé download started', { id: 'resume-download' })}
          >
            Download PDF
          </a>
        </PortfolioButton>
      )}
    >
      <DialogTitle className="v2-case-title">Résumé</DialogTitle>
      <img className="v2-resume-preview" src={preview} alt="Preview of Wonjae Kim’s résumé. The original PDF is available using Download PDF." width="1376" height="1780" />
    </CaseWindow>
  );
}

import { ChevronRight, X } from 'lucide-react';
import { Dialog, DialogBackdrop, DialogContent } from '@ui-sdk/react/dialog';
import PortfolioButton from './PortfolioButton';

export default function CaseWindow({ open, onClose, trigger, name, group, children, actions, notice }) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogBackdrop className="v2-case-scrim" data-glass-skip="" />
      <DialogContent
        className="v2-case-dialog"
        data-glass-skip=""
        initialFocus="content"
        finalFocus={() => trigger.current}
      >
        <div className="v2-case-shell" data-glass-backdrop="">
          <div className="v2-case-bar">
            {group && (
              <div className="v2-case-trail">
                <button type="button" className="v2-case-back" aria-label={`Back to ${group}`} onClick={onClose}>
                  {group}
                </button>
                <ChevronRight aria-hidden="true" />
                <span className="v2-case-crumb-name">{name}</span>
              </div>
            )}
            {actions}
            <PortfolioButton size="sm" layer={{ backdrop: '.v2-case-bar' }} className="v2-case-close" aria-label="Close details" onClick={onClose}>
              <X aria-hidden="true" />
            </PortfolioButton>
          </div>
          <div className="v2-case-scroll" key={name}>
            <div className="v2-case-content">{children}</div>
          </div>
          {notice}
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { GlassButton } from './liquid-glass/glass-button';
import { buttonOptics, buttonTint, primaryButtonOptics, primaryButtonTint } from './buttonOptics';

export default function PortfolioButton({ primary = false, tint, layer, className = '', ...props }) {
  return (
    <GlassButton
      pull={false}
      tempo="quick"
      tint={tint ?? (primary ? primaryButtonTint : buttonTint)}
      layer={{ optics: primary ? primaryButtonOptics : buttonOptics, ...layer }}
      className={`v2-glass-link ${primary ? 'v2-glass-link-primary' : ''} ${className}`}
      {...props}
    />
  );
}

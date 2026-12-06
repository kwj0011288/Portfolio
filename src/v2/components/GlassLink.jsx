import { ArrowUpRight } from 'lucide-react';
import PortfolioButton from './PortfolioButton';

export default function GlassLink({ children, primary = false, icon = true, className = '', layer, tint, ...props }) {
  return (
    <PortfolioButton
      asChild
      primary={primary}
      layer={layer}
      tint={tint}
      className={className}
      icon={icon ? <ArrowUpRight aria-hidden="true" /> : undefined}
    >
      <a {...props}>{children}</a>
    </PortfolioButton>
  );
}

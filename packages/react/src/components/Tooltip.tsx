import type { ReactNode } from 'react';
import { InfoIcon } from './Icons.js';

export interface TooltipProps {
  content: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
  children: ReactNode;
}

export function Tooltip({
  content,
  placement = 'top',
  children,
}: TooltipProps) {
  return (
    <span className={`mfd-tooltip mfd-tooltip--${placement}`}>
      {children}
      <span className="mfd-tooltip-bubble" role="tooltip">
        {content}
      </span>
    </span>
  );
}

export interface InfoHintProps {
  text: string;
  placement?: 'top' | 'bottom' | 'left' | 'right';
}

export function InfoHint({ text, placement = 'top' }: InfoHintProps) {
  return (
    <Tooltip content={text} placement={placement}>
      <span
        className="mfd-info-trigger"
        tabIndex={0}
        aria-label={text}
        data-testid="miren-info-hint"
      >
        <InfoIcon size={12} />
      </span>
    </Tooltip>
  );
}

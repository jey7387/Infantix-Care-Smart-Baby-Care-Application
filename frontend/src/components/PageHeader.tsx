import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHeader = ({ title, subtitle, children }: PageHeaderProps) => {
  return (
    <div className="mb-6">
      <h1 className="text-xl font-medium text-text-primary mb-1">{title}</h1>
      {subtitle && <p className="text-sm text-text-secondary">{subtitle}</p>}
      {children}
    </div>
  );
};

export default PageHeader;

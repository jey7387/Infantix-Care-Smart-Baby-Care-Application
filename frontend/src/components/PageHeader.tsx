import { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHeader = ({ title, subtitle, children }: PageHeaderProps) => {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-bold text-text-primary mb-2">{title}</h1>
      {subtitle && <p className="text-text-secondary">{subtitle}</p>}
      {children}
    </div>
  );
};

export default PageHeader;


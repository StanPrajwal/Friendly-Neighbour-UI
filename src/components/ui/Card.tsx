import React from "react";

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => {
  return (
    <div
      className={`bg-zinc-900/90 border border-zinc-800 rounded-2xl p-5 shadow-sm backdrop-blur-sm ${className}`}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ title, description, action, className = "" }) => {
  return (
    <div className={`flex items-start justify-between gap-4 pb-4 mb-4 border-b border-zinc-800/80 ${className}`}>
      <div>
        <h3 className="font-semibold text-zinc-100 text-lg">{title}</h3>
        {description && <p className="text-xs text-zinc-400 mt-0.5">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
};
